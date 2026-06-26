import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import twilio from 'twilio';

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Stateful Store for active Twilio Calls
const sessions = {};
// Store captured real leads
const realLeads = [];

// Get list of qualified leads captured from real calls
app.get('/api/leads', (req, res) => {
  res.json(realLeads);
});

// API Health Check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    backend: 'Node.js Express'
  });
});

// Helper to map agent language to Twilio voice attributes
function getVoiceAttributes(agentLanguage) {
  const lang = (agentLanguage || '').toLowerCase();
  if (lang.includes('hindi')) {
    return { language: 'hi-IN', voice: 'Polly.Aditi' };
  } else if (lang.includes('spanish')) {
    return { language: 'es-MX', voice: 'alice' };
  } else {
    return { language: 'en-US', voice: 'alice' };
  }
}

// Telephony Endpoint: Initiate Automated Phone Call
app.post('/api/make-call', async (req, res) => {
  const { toNumber, message, accountSid, authToken, fromNumber, webhookUrl, agent, geminiApiKey } = req.body;

  // Resolve credentials (use request payload, fall back to environment variables)
  const finalSid = accountSid || process.env.TWILIO_ACCOUNT_SID;
  const finalToken = authToken || process.env.TWILIO_AUTH_TOKEN;
  const finalFrom = fromNumber || process.env.TWILIO_PHONE_NUMBER;
  const greetingMsg = message || `Hello, this is ${agent?.name || 'BRAHM AI'}. How can I assist you today?`;

  // Validation
  if (!toNumber) {
    return res.status(400).json({ error: 'Missing parameter: toNumber is required.' });
  }
  if (!finalSid || !finalToken) {
    return res.status(400).json({ error: 'Missing Twilio credentials. Provide Account SID and Auth Token.' });
  }
  if (!finalFrom) {
    return res.status(400).json({ error: 'Missing Twilio phone number (fromNumber).' });
  }
  if (!webhookUrl) {
    return res.status(400).json({ error: 'Missing Webhook Tunnel URL (webhookUrl).' });
  }

  const cleanWebhook = webhookUrl.endsWith('/') ? webhookUrl.slice(0, -1) : webhookUrl;
  const defaultAgent = {
    id: 'agent-1',
    name: 'Sarah',
    industry: 'Healthcare',
    language: 'English',
    voice: 'Female Elegant',
    role: 'Warm dental clinic receptionist',
    faqs: 'Hours: 9AM-6PM. Location: Suite 402. Cleanings cost $80.',
    leadGoals: 'Capture customer name, phone number, and preference.',
    fallback: 'Forward to front desk',
    tone: 'Empathetic & Warm'
  };
  const activeAgent = agent || defaultAgent;
  const { language, voice } = getVoiceAttributes(activeAgent.language);

  try {
    console.log(`[Twilio Call] Initiating interactive call to: ${toNumber} from: ${finalFrom}`);
    const client = twilio(finalSid, finalToken);
    
    // Create interactive call using speech gathering
    const call = await client.calls.create({
      twiml: `<Response>
        <Say voice="${voice}" language="${language}">${greetingMsg}</Say>
        <Gather input="speech" action="${cleanWebhook}/api/respond-call" timeout="3" speechModel="phone_call" />
      </Response>`,
      to: toNumber,
      from: finalFrom,
      statusCallback: `${cleanWebhook}/api/call-status`,
      statusCallbackEvent: ['completed'],
      statusCallbackMethod: 'POST'
    });

    const cleanGeminiKey = (geminiApiKey || '').trim();
    const hasGeminiKey = cleanGeminiKey && cleanGeminiKey !== 'undefined' && cleanGeminiKey !== 'null';
    const finalGeminiKey = hasGeminiKey ? cleanGeminiKey : (process.env.GEMINI_API_KEY || null);

    // Store call session in memory
    sessions[call.sid] = {
      agent: activeAgent,
      history: [{ role: 'agent', text: greetingMsg }],
      webhookUrl: cleanWebhook,
      geminiApiKey: finalGeminiKey,
      clientInfo: { name: '', phone: toNumber, interest: '', sentiment: 'neutral' },
      qualified: false,
      currentNode: 0
    };

    console.log(`[Twilio Call] Interactive call successfully dispatched. SID: ${call.sid}`);
    return res.json({
      success: true,
      message: 'Interactive call successfully triggered!',
      callSid: call.sid,
      status: call.status
    });
  } catch (err) {
    console.error('[Twilio Call Error] Details:', err);
    return res.status(500).json({
      success: false,
      error: 'Twilio API call failed',
      details: err.message
    });
  }
});

// Rule-based Dialogue Tree Generator for Backend fallback
function buildGenericDialogueTree(agent) {
  return {
    0: {
      text: `Hello! Thank you for calling ${agent.name}. I am your AI assistant specialized in ${agent.industry}. How can I assist you today?`,
      options: [
        { text: "service", next: 'generic_services' },
        { text: "hours", next: 'generic_services' },
        { text: "location", next: 'generic_services' },
        { text: "address", next: 'generic_services' },
        { text: "pricing", next: 'generic_services' },
        { text: "cost", next: 'generic_services' },
        { text: "book", next: 'generic_form' },
        { text: "appointment", next: 'generic_form' },
        { text: "enquiry", next: 'generic_form' },
        { text: "cancel", next: 'generic_abort' },
        { text: "bye", next: 'generic_abort' }
      ]
    },
    'generic_services': {
      text: `Our business is based in the ${agent.industry} sector. My role is: ${agent.role}. FAQs: ${agent.faqs}. Would you like to leave your details for a follow-up?`,
      options: [
        { text: "yes", next: 'generic_form' },
        { text: "sure", next: 'generic_form' },
        { text: "book", next: 'generic_form' },
        { text: "no", next: 'generic_abort' },
        { text: "bye", next: 'generic_abort' }
      ]
    },
    'generic_form': {
      text: `Certainly! To log your request, please state your full name and requirement.`,
      options: []
    },
    'generic_success': {
      text: `Thank you. I have captured your details successfully. Our team will follow up on this number shortly. Goodbye!`,
      options: [],
      qualified: true
    },
    'generic_abort': {
      text: `Thank you for calling ${agent.name}. Have a wonderful day, goodbye!`,
      options: [],
      qualified: false
    }
  };
}

// Twilio Speech Gathering Webhook: Processes speech turn and responds
app.post('/api/respond-call', async (req, res) => {
  const { CallSid, SpeechResult } = req.body;
  console.log(`[Twilio Webhook] Received respond-call webhook. CallSid: ${CallSid}, Speech: "${SpeechResult || ''}"`);

  if (!CallSid) {
    res.type('text/xml');
    return res.send('<Response><Say>Invalid request parameters.</Say><Hangup /></Response>');
  }

  const session = sessions[CallSid];
  if (!session) {
    res.type('text/xml');
    return res.send('<Response><Say>Active session context not found. Goodbye.</Say><Hangup /></Response>');
  }

  const { language, voice } = getVoiceAttributes(session.agent.language);
  let replyText = "";
  let hangup = false;

  // Handle silence or empty speech
  if (!SpeechResult || SpeechResult.trim() === "") {
    replyText = "I'm sorry, I didn't catch that. Could you please say that again?";
    res.type('text/xml');
    return res.send(`
      <Response>
        <Say voice="${voice}" language="${language}">${replyText}</Say>
        <Gather input="speech" action="${session.webhookUrl}/api/respond-call" timeout="3" speechModel="phone_call" />
      </Response>
    `);
  }

  // Save user utterance to history
  session.history.push({ role: 'user', text: SpeechResult });

  // Quick check for manual hangup commands
  const lowercaseSpeech = SpeechResult.toLowerCase();
  if (lowercaseSpeech === 'hangup' || lowercaseSpeech === 'hang up' || lowercaseSpeech === 'disconnect') {
    replyText = "Disconnecting the call. Goodbye!";
    res.type('text/xml');
    return res.send(`
      <Response>
        <Say voice="${voice}" language="${language}">${replyText}</Say>
        <Hangup />
      </Response>
    `);
  }

  // Generate response
  const useGemini = session.geminiApiKey && session.geminiApiKey !== 'undefined' && session.geminiApiKey !== 'null';
  if (useGemini) {
    try {
      console.log(`[Gemini Voice Engine] Generating reply via LLM for CallSid: ${CallSid}`);
      
      const systemInstruction = `
You are ${session.agent.name}, an AI assistant for a business in the ${session.agent.industry} industry.
Your role context: ${session.agent.role}
Your knowledge base FAQs: ${session.agent.faqs}
Your lead capture goals: ${session.agent.leadGoals}
Your voice interaction tone: ${session.agent.tone}
Your fallback instruction: ${session.agent.fallback}

Instructions for voice call interaction:
1. Speak in a friendly, conversational manner. Keep your response extremely concise: 1 or 2 sentences max, as it will be read over a phone call.
2. Answer questions accurately using your FAQs. If asked about something outside your scope, use your fallback: "${session.agent.fallback}".
3. Guide the customer towards your lead capture goals.
4. IMPORTANT: If you have successfully captured the user's name and details matching your goals, append "[LEAD_QUALIFIED: Name=Client Name, Interest=Inquiry Details]" on a new line at the very end of your response. Substitute "Client Name" and "Inquiry Details" with the actual info you gathered.
5. If the conversation has ended or the customer wants to hang up, append "[HANGUP]" at the end of your response.
`;

      const contents = session.history.map(item => ({
        role: item.role === 'agent' ? 'model' : 'user',
        parts: [{ text: item.text }]
      }));

      const apiEndpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${session.geminiApiKey}`;
      
      const response = await fetch(apiEndpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          contents,
          systemInstruction: {
            parts: [{ text: systemInstruction }]
          },
          generationConfig: {
            maxOutputTokens: 180,
            temperature: 0.5
          }
        })
      });

      if (!response.ok) {
        throw new Error(`Gemini API returned status code ${response.status}`);
      }

      const responseJson = await response.json();
      let rawReplyText = responseJson?.candidates?.[0]?.content?.parts?.[0]?.text || "";
      
      if (!rawReplyText) {
        throw new Error('Gemini API returned empty text');
      }

      // Parse tags
      if (rawReplyText.includes('[HANGUP]')) {
        hangup = true;
        rawReplyText = rawReplyText.replace('[HANGUP]', '');
      }

      const qualifiedRegex = /\[LEAD_QUALIFIED:\s*Name=([^,\]]+),\s*Interest=([^\]]+)\]/i;
      const match = rawReplyText.match(qualifiedRegex);
      if (match) {
        session.clientInfo.name = match[1].trim();
        session.clientInfo.interest = match[2].trim();
        session.qualified = true;
        rawReplyText = rawReplyText.replace(qualifiedRegex, '');
      }

      replyText = rawReplyText.trim();
      console.log(`[Gemini Voice Engine] Output: "${replyText}" (Qualified: ${session.qualified}, Hangup: ${hangup})`);

    } catch (geminiError) {
      console.error('[Gemini Voice Engine Error] Falling back to rule-based dialogue matching:', geminiError.message);
      // Fallback
    }
  }

  // Fallback to rule-based dialogue matching if Gemini was disabled or failed
  if (!replyText) {
    const tree = buildGenericDialogueTree(session.agent);
    const currentNode = session.currentNode;

    if (currentNode === 'generic_form') {
      // Capture details
      session.clientInfo.name = SpeechResult;
      session.clientInfo.interest = `${session.agent.industry} Service Request`;
      session.qualified = true;
      session.currentNode = 'generic_success';
      replyText = tree['generic_success'].text;
      hangup = true;
    } else {
      const node = tree[currentNode] || tree[0];
      let matchedNext = null;

      // Scan options
      if (node.options && node.options.length > 0) {
        for (const opt of node.options) {
          if (lowercaseSpeech.includes(opt.text)) {
            matchedNext = opt.next;
            break;
          }
        }
      }

      // Global keywords if no direct option matched
      if (!matchedNext) {
        if (lowercaseSpeech.includes('book') || lowercaseSpeech.includes('appointment') || lowercaseSpeech.includes('schedule') || lowercaseSpeech.includes('enquiry')) {
          matchedNext = 'generic_form';
        } else if (lowercaseSpeech.includes('service') || lowercaseSpeech.includes('hour') || lowercaseSpeech.includes('price') || lowercaseSpeech.includes('location')) {
          matchedNext = 'generic_services';
        } else if (lowercaseSpeech.includes('bye') || lowercaseSpeech.includes('cancel') || lowercaseSpeech.includes('goodbye')) {
          matchedNext = 'generic_abort';
        }
      }

      if (matchedNext && tree[matchedNext]) {
        session.currentNode = matchedNext;
        replyText = tree[matchedNext].text;
        
        if (matchedNext === 'generic_success') {
          session.qualified = true;
          hangup = true;
        } else if (matchedNext === 'generic_abort') {
          hangup = true;
        }
      } else {
        // Stay on current node, but play FAQ help
        replyText = `Regarding your query, ${session.agent.faqs}. Would you like to leave your details for a callback?`;
        session.currentNode = 'generic_services';
      }
    }
  }

  // Save response to history
  session.history.push({ role: 'agent', text: replyText });

  // Output TwiML XML
  res.type('text/xml');
  const xmlResponse = hangup ? `
      <Response>
        <Say voice="${voice}" language="${language}">${replyText}</Say>
        <Hangup />
      </Response>
    ` : `
      <Response>
        <Say voice="${voice}" language="${language}">${replyText}</Say>
        <Gather input="speech" action="${session.webhookUrl}/api/respond-call" timeout="3" speechModel="phone_call" />
      </Response>
    `;
  console.log(`[Twilio Webhook Response] Sending TwiML:\n${xmlResponse}`);
  res.send(xmlResponse);
});

// Twilio Call Status Callback: Compiles real leads upon call hangup
app.post('/api/call-status', (req, res) => {
  const { CallSid, CallStatus } = req.body;
  console.log(`[Twilio Status Webhook] CallSid: ${CallSid}, Status: ${CallStatus}`);

  const session = sessions[CallSid];
  if (session) {
    // If the call was qualified, save the lead details
    if (session.qualified) {
      const finalName = session.clientInfo.name || "Real Caller";
      const finalInterest = session.clientInfo.interest || "General Inquiry";
      
      const newLead = {
        id: `real-lead-${Date.now()}`,
        name: finalName,
        phone: session.clientInfo.phone,
        agentId: session.agent.id,
        agentName: session.agent.name,
        industry: session.agent.industry,
        service: finalInterest,
        sentiment: session.clientInfo.sentiment || 'positive',
        status: 'Qualified',
        capturedTime: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) + ' (Live Call)',
        transcript: session.history.map(item => ({
          sender: item.role === 'agent' ? 'agent' : 'user',
          text: item.text
        }))
      };
      
      realLeads.unshift(newLead);
      console.log(`[Twilio Status Webhook] Qualified Real Lead Captured! Name: ${finalName}, Phone: ${session.clientInfo.phone}`);
    } else {
      console.log(`[Twilio Status Webhook] Call concluded but did not qualify. CallSid: ${CallSid}`);
    }

    // Cleanup session from memory
    delete sessions[CallSid];
  }

  res.sendStatus(200);
});

app.listen(PORT, () => {
  console.log(`[Server] Backend listening on http://localhost:${PORT}`);
});
