// BRAHM AI Agents - Core Application Logic

// ==================== INITIAL MOCK DATA ====================
let state = {
  agents: [
    {
      id: 'agent-1',
      name: 'Sarah',
      industry: 'Healthcare',
      language: 'English',
      voice: 'Female Elegant',
      role: 'Warm dental clinic receptionist at DentalCare Clinic. Goal: answer queries, book appointments, and capture phone inquiries.',
      faqs: 'Hours: Mon-Fri 9AM-6PM. Location: Suite 402, Medical Center. Services: Cleanings ($80), Teeth Whitening ($250), Root Canals ($800).',
      leadGoals: 'Collect customer name, phone number, preferred date/time, and specific treatment needed.',
      fallback: 'Transfer to front desk at (555) 019-2834 if customer complains or has medical emergency.',
      tone: 'Empathetic & Warm'
    },
    {
      id: 'agent-2',
      name: 'Rajesh',
      industry: 'Real Estate',
      language: 'Hindi (Indian English)',
      voice: 'Male Professional',
      role: 'Professional property consultant for BRAHM Homes in Delhi NCR. Goal: qualify buyers, share floorplans, and book site visits.',
      faqs: 'Active Projects: SkyHeights Sector 65 (3 BHK start from 2.2Cr), GreenValley Sector 82 (2 BHK start from 1.2Cr). Amenities: Club, Pool, Gym.',
      leadGoals: 'Capture customer budget, location requirement, name, phone, and booking preference.',
      fallback: 'Connect to Sales Director at +91 98765 00112.',
      tone: 'Professional & Direct'
    },
    {
      id: 'agent-3',
      name: 'Mia',
      industry: 'Restaurant',
      language: 'Spanish',
      voice: 'Female Warm',
      role: 'Friendly concierge at La Piazza bistro. Goal: book tables, explain daily specials, and handle catering enquiries.',
      faqs: 'Hours: Daily 11AM-11PM. Specialty: Woodfired Pizzas, Seafood Pasta. Reservation policy: max 10 people online.',
      leadGoals: 'Capture guest size, date/time of booking, name, phone, and food allergies.',
      fallback: 'Forward to restaurant floor manager.',
      tone: 'Energetic & Sales-oriented'
    }
  ],
  leads: [
    {
      id: 'lead-1',
      name: 'David Miller',
      phone: '+1 (555) 902-1143',
      agentId: 'agent-1',
      agentName: 'Sarah',
      industry: 'Healthcare',
      service: 'Teeth Whitening',
      sentiment: 'positive',
      status: 'Qualified',
      capturedTime: '2 hours ago',
      transcript: [
        { sender: 'agent', text: "Hello, thank you for calling DentalCare. This is Sarah, the AI assistant. How can I help you today?" },
        { sender: 'user', text: "Hi, I'd like to schedule a teeth whitening appointment." },
        { sender: 'agent', text: "I can certainly help you book a teeth whitening treatment! Our next open slot is tomorrow at 2:00 PM, or Friday at 10:00 AM. Which one works better for you?" },
        { sender: 'user', text: "Friday at 10:00 AM works perfectly." },
        { sender: 'agent', text: "Great choice! To finalize the appointment, could you please confirm your full name and the best phone number to reach you?" },
        { sender: 'user', text: "David Miller, +1 (555) 902-1143." },
        { sender: 'agent', text: "Thank you, David! Your teeth whitening appointment is scheduled for Friday at 10:00 AM. We look forward to seeing you!" }
      ]
    },
    {
      id: 'lead-2',
      name: 'Priya Sharma',
      phone: '+91 98123 45678',
      agentId: 'agent-2',
      agentName: 'Rajesh',
      industry: 'Real Estate',
      service: '3 BHK - SkyHeights',
      sentiment: 'positive',
      status: 'New',
      capturedTime: '5 hours ago',
      transcript: [
        { sender: 'agent', text: "Namaste, thank you for calling BRAHM Homes. I am Rajesh, your digital property advisor. Are you looking to buy, rent, or list?" },
        { sender: 'user', text: "I'm looking to buy a 3 BHK apartment in Gurgaon." },
        { sender: 'agent', text: "Excellent! We have premium projects in Sector 65 offering luxury 3 BHKs. May I know your approximate budget range?" },
        { sender: 'user', text: "My budget is around 2 to 2.5 Crores." },
        { sender: 'agent', text: "Perfect! Our 'SkyHeights' residency fits exactly in that budget. Would you like to schedule a site visit this Sunday?" },
        { sender: 'user', text: "Yes, Sunday morning. I am Priya Sharma, phone number is +91 98123 45678." },
        { sender: 'agent', text: "Done! Priya, I have scheduled your site visit for Sunday at 11:00 AM. A pass has been sent to +91 98123 45678. Thank you!" }
      ]
    },
    {
      id: 'lead-3',
      name: 'Carlos Estavez',
      phone: '+34 612 345 678',
      agentId: 'agent-3',
      agentName: 'Mia',
      industry: 'Restaurant',
      service: 'Table for 4 - Reservation',
      sentiment: 'neutral',
      status: 'Contacted',
      capturedTime: '1 day ago',
      transcript: [
        { sender: 'agent', text: "Hola, bienvenido a La Piazza. I am Mia. How can I assist you?" },
        { sender: 'user', text: "Hi, do you have a table for 4 tonight?" },
        { sender: 'agent', text: "I can check that for you. For what time tonight?" },
        { sender: 'user', text: "Around 8:30 PM." },
        { sender: 'agent', text: "Yes, we have a table available at 8:30 PM. What is your name and phone number to reserve?" },
        { sender: 'user', text: "Carlos Estavez, +34 612 345 678." },
        { sender: 'agent', text: "Gracias, Carlos. Your reservation for 4 people at 8:30 PM is confirmed. See you tonight!" }
      ]
    }
  ],
  activities: [
    { type: 'lead', desc: 'Lead "David Miller" qualified by AI Agent Sarah', time: '2 hours ago', status: 'completed' },
    { type: 'lead', desc: 'Lead "Priya Sharma" qualified by AI Agent Rajesh', time: '5 hours ago', status: 'completed' },
    { type: 'agent', desc: 'New agent "Mia" (Restaurant) activated in workspace', time: '1 day ago', status: 'completed' },
    { type: 'call', desc: 'Inbound call answered from Spain client (+34 612...)', time: '1 day ago', status: 'completed' }
  ],
  stats: {
    callsHandled: 124,
    leadsCaptured: 42,
    talkTime: 384,
    convRate: '33.8%'
  }
};

// ==================== STATE MANAGEMENT & DOCK CONTROLLER ====================
let currentTab = 'dashboard';
let builderStep = 1;
let activeAgentInSandbox = 'agent-1';

// Simulation Engine Variables
let simCallState = 'idle'; // 'idle', 'ringing', 'active'
let simCallTimer = null;
let simCallTime = 0;
let simDialogueStep = 0;
let simTranscript = [];
let simClientInfo = { name: '', phone: '', interest: '', sentiment: 'neutral' };

// Dialogue Trees
const DIALOGUE_TREES = {
  'agent-1': {
    0: {
      text: "Hello, thank you for calling DentalCare. This is Sarah, the AI assistant. How can I help you today?",
      options: [
        { text: "Hi, I'd like to schedule a teeth whitening appointment.", next: 'whitening_start' },
        { text: "Hello, what are your opening hours and location?", next: 'hours_info' },
        { text: "Can I speak to the doctor directly?", next: 'doctor_callback' }
      ]
    },
    'whitening_start': {
      text: "I can certainly help you book a teeth whitening treatment! Our next open slot is tomorrow at 2:00 PM, or Friday at 10:00 AM. Which one works better for you?",
      options: [
        { text: "Friday at 10:00 AM works perfectly.", next: 'capture_details_whitening' },
        { text: "Do you have any evening slots available?", next: 'evening_slots' }
      ]
    },
    'evening_slots': {
      text: "Yes, we have a slot on Friday at 5:00 PM with Dr. Harris. Shall I secure that for you?",
      options: [
        { text: "Yes, please book Friday at 5:00 PM.", next: 'capture_details_whitening' },
        { text: "No, actually let's cancel for now.", next: 'abort_call' }
      ]
    },
    'capture_details_whitening': {
      text: "Great choice! To finalize the appointment, could you please confirm your full name and the best phone number to reach you?",
      options: [
        { text: "John Doe, number is +1 (555) 304-2091", next: 'success_whitening', clientName: 'John Doe', clientPhone: '+1 (555) 304-2091', interest: 'Teeth Whitening', sentiment: 'positive' }
      ]
    },
    'hours_info': {
      text: "We are located at Suite 402, Medical Center. We are open Monday through Friday from 9:00 AM to 6:00 PM. Would you like to schedule an appointment while you're on the line?",
      options: [
        { text: "Yes, I'd like to book a cleaning.", next: 'whitening_start' },
        { text: "No thanks, that's all I needed.", next: 'abort_call' }
      ]
    },
    'doctor_callback': {
      text: "Dr. Harris is currently in consultation with a patient. However, I can take your name, phone number, and a description of your symptoms, and have him call you back. Would you like that?",
      options: [
        { text: "Yes, please have him call me back. I'm John Doe, +1 (555) 304-2091.", next: 'success_callback', clientName: 'John Doe', clientPhone: '+1 (555) 304-2091', interest: 'Doctor Callback', sentiment: 'neutral' },
        { text: "No, I'll call back later.", next: 'abort_call' }
      ]
    },
    'success_whitening': {
      text: "Thank you, John! Your teeth whitening appointment is scheduled. We have captured your request, and a confirmation text has been sent. Have a wonderful day!",
      options: [],
      qualified: true
    },
    'success_callback': {
      text: "Understood, John. I have recorded your callback request. Dr. Harris will reach out to you as soon as he is free. Have a great day!",
      options: [],
      qualified: true
    },
    'abort_call': {
      text: "No problem at all. If you need anything else, feel free to call us back. Thank you for choosing DentalCare, goodbye!",
      options: [],
      qualified: false
    }
  },
  'agent-2': {
    0: {
      text: "Namaste, thank you for calling BRAHM Homes. I am Rajesh, your digital property advisor. Are you looking to buy, rent, or list a property?",
      options: [
        { text: "I'm looking to buy a 3 BHK apartment in Gurgaon.", next: 'gurgaon_3bhk' },
        { text: "What is the starting price range for your new projects?", next: 'price_range' },
        { text: "Can I schedule a site visit for this weekend?", next: 'site_visit' }
      ]
    },
    'gurgaon_3bhk': {
      text: "Excellent! We have two premium projects in Sector 65, Gurgaon, offering 3 BHKs with luxury amenities. May I know your approximate budget range?",
      options: [
        { text: "My budget is around 2 to 2.5 Crores.", next: 'premium_options' },
        { text: "I'm looking for something under 1.5 Crores.", next: 'budget_options' }
      ]
    },
    'premium_options': {
      text: "Perfect! Our 'SkyHeights' residency fits exactly in that budget. It includes club access and modular kitchens. Would you like to schedule a site visit this Sunday?",
      options: [
        { text: "Yes, Sunday morning works. Name is Aarav Sharma, +91 98765 43210", next: 'success_site_visit', clientName: 'Aarav Sharma', clientPhone: '+91 98765 43210', interest: '3 BHK - SkyHeights', sentiment: 'positive' },
        { text: "Can you WhatsApp me the brochure first?", next: 'brochure_request' }
      ]
    },
    'brochure_request': {
      text: "Sure! Please confirm your phone number so I can send the catalog right away.",
      options: [
        { text: "Aarav Sharma, +91 98765 43210", next: 'success_brochure', clientName: 'Aarav Sharma', clientPhone: '+91 98765 43210', interest: 'WhatsApp Brochure', sentiment: 'positive' }
      ]
    },
    'budget_options': {
      text: "For that range, we have excellent options in Sector 82 with spacious layouts. Let me capture your contact details so our sales manager can share the plans. What is your name and phone number?",
      options: [
        { text: "Aarav Sharma, +91 98765 43210", next: 'success_brochure', clientName: 'Aarav Sharma', clientPhone: '+91 98765 43210', interest: 'Sector 82 2BHK', sentiment: 'neutral' }
      ]
    },
    'price_range': {
      text: "Our modern residential apartments start from 1.2 Crores for 2 BHKs and go up to 3.5 Crores for premium penthouses. Would you like us to schedule a callback to discuss?",
      options: [
        { text: "Yes, please call me. I am Aarav Sharma, +91 98765 43210.", next: 'success_brochure', clientName: 'Aarav Sharma', clientPhone: '+91 98765 43210', interest: 'Consultation Callback', sentiment: 'neutral' },
        { text: "No, I will check online.", next: 'abort_call' }
      ]
    },
    'site_visit': {
      text: "I can arrange a priority site visit for Sector 65 this weekend. Could you confirm your full name and mobile number to generate your pass?",
      options: [
        { text: "Aarav Sharma, +91 98765 43210", next: 'success_site_visit', clientName: 'Aarav Sharma', clientPhone: '+91 98765 43210', interest: 'Site Pass Weekend', sentiment: 'positive' }
      ]
    },
    'success_site_visit': {
      text: "Done! Aarav, I have scheduled your site visit for Sunday at 11:00 AM. Your entry pass has been SMSed. Our onsite manager will welcome you. Have a great day!",
      options: [],
      qualified: true
    },
    'success_brochure': {
      text: "Thank you, Aarav. I have forwarded your request to our consultant. They will connect with you via WhatsApp shortly with the plans. Thank you for calling BRAHM Homes!",
      options: [],
      qualified: true
    },
    'abort_call': {
      text: "Thank you for showing interest in BRAHM Homes. Have a wonderful day, goodbye!",
      options: [],
      qualified: false
    }
  },
  'agent-3': {
    0: {
      text: "Hola, bienvenido a La Piazza. I am Mia, your virtual helper. How can I assist you today?",
      options: [
        { text: "Hi, do you have a table for 4 tonight?", next: 'table_booking' },
        { text: "What are your special items today?", next: 'specials' },
        { text: "End call", next: 'abort_call' }
      ]
    },
    'table_booking': {
      text: "Yes, we have tables available for tonight! Around what time would you like to arrive?",
      options: [
        { text: "At 8:30 PM", next: 'capture_details_table' },
        { text: "At 10:00 PM", next: 'capture_details_table' }
      ]
    },
    'specials': {
      text: "Today, chef recommends Woodfired Truffle Pizza and Grilled Lobster Pasta. Would you like to reserve a table to try them?",
      options: [
        { text: "Yes, I'd like a table for 4 at 8:30 PM.", next: 'capture_details_table' },
        { text: "No, thanks.", next: 'abort_call' }
      ]
    },
    'capture_details_table': {
      text: "Excellent. Can I have your full name and contact number to secure the reservation?",
      options: [
        { text: "Carlos Estavez, +34 612 345 678", next: 'success_booking', clientName: 'Carlos Estavez', clientPhone: '+34 612 345 678', interest: 'Table reservation for 4', sentiment: 'positive' }
      ]
    },
    'success_booking': {
      text: "Perfect, Carlos. Your reservation at La Piazza for 4 people at 8:30 PM tonight is confirmed. A text confirmation was sent to +34 612 345 678. See you tonight!",
      options: [],
      qualified: true
    },
    'abort_call': {
      text: "Thank you for contacting La Piazza. We hope to serve you soon. Adios, goodbye!",
      options: [],
      qualified: false
    }
  }
};

// ==================== NOTIFICATIONS / TOASTS ====================
function showToast(message, type = 'info') {
  const container = document.getElementById('toast-container');
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  
  let icon = 'fa-info-circle';
  if (type === 'success') icon = 'fa-check-circle';
  if (type === 'warning') icon = 'fa-exclamation-circle';
  
  toast.innerHTML = `
    <i class="fa-solid ${icon}"></i>
    <div class="toast-message">${message}</div>
    <button class="toast-close"><i class="fa-solid fa-xmark"></i></button>
  `;
  
  container.appendChild(toast);
  
  // Close handler
  toast.querySelector('.toast-close').addEventListener('click', () => {
    toast.remove();
  });
  
  // Auto remove
  setTimeout(() => {
    toast.remove();
  }, 4000);
}

// ==================== RENDERING UTILITIES ====================
function updateMetrics() {
  document.getElementById('stat-total-calls').textContent = state.stats.callsHandled;
  document.getElementById('stat-total-leads').textContent = state.stats.leadsCaptured;
  document.getElementById('stat-talk-time').textContent = `${state.stats.talkTime}m`;
  document.getElementById('stat-conv-rate').textContent = state.stats.convRate;
  document.getElementById('billing-quota-text').textContent = `${state.stats.callsHandled} / 1,000 Call Minutes`;
  document.getElementById('billing-quota-bar').style.width = `${(state.stats.callsHandled / 1000) * 100}%`;
}

function renderDashboardLeads() {
  const tbody = document.getElementById('dashboard-leads-body');
  tbody.innerHTML = '';
  
  // Show first 3 leads
  state.leads.slice(0, 3).forEach(lead => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>
        <div style="font-weight: 600;">${lead.name}</div>
        <div style="font-size: 0.75rem; color: var(--text-muted);">${lead.phone}</div>
      </td>
      <td>
        <div style="font-weight: 500;">${lead.agentName}</div>
        <div style="font-size: 0.75rem; color: var(--text-dim);">${lead.industry}</div>
      </td>
      <td>${lead.service}</td>
      <td><span class="lead-sentiment sentiment-${lead.sentiment}">${lead.sentiment}</span></td>
      <td>
        <button class="btn-icon btn-view-lead" data-id="${lead.id}" title="View Details">
          <i class="fa-solid fa-eye"></i>
        </button>
      </td>
    `;
    tbody.appendChild(tr);
  });
  
  // Register click handlers
  tbody.querySelectorAll('.btn-view-lead').forEach(btn => {
    btn.addEventListener('click', () => {
      openLeadModal(btn.getAttribute('data-id'));
    });
  });
}

function renderCRMLeads() {
  const tbody = document.getElementById('crm-leads-body');
  tbody.innerHTML = '';
  
  const searchQuery = document.getElementById('crm-search-input').value.toLowerCase();
  const statusFilter = document.getElementById('crm-filter-status').value;
  
  const filtered = state.leads.filter(lead => {
    const matchesSearch = lead.name.toLowerCase().includes(searchQuery) ||
                          lead.phone.includes(searchQuery) ||
                          lead.service.toLowerCase().includes(searchQuery);
                          
    const matchesStatus = statusFilter === 'all' || lead.status === statusFilter;
    
    return matchesSearch && matchesStatus;
  });
  
  if (filtered.length === 0) {
    tbody.innerHTML = `<tr><td colspan="8" style="text-align: center; color: var(--text-muted);">No matching leads found.</td></tr>`;
    return;
  }
  
  filtered.forEach(lead => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td><div style="font-weight: 600;">${lead.name}</div></td>
      <td>${lead.phone}</td>
      <td>
        <div style="font-weight: 500;">${lead.agentName}</div>
        <div style="font-size: 0.75rem; color: var(--text-dim);">${lead.industry}</div>
      </td>
      <td>${lead.service}</td>
      <td><span class="lead-sentiment sentiment-${lead.sentiment}">${lead.sentiment}</span></td>
      <td><span class="lead-status status-${lead.status.toLowerCase()}">${lead.status}</span></td>
      <td><span style="font-size: 0.8rem; color: var(--text-muted);">${lead.capturedTime}</span></td>
      <td>
        <button class="btn-icon btn-view-lead" data-id="${lead.id}" title="View Transcript">
          <i class="fa-solid fa-file-waveform"></i>
        </button>
      </td>
    `;
    tbody.appendChild(tr);
  });
  
  // Register click handlers
  tbody.querySelectorAll('.btn-view-lead').forEach(btn => {
    btn.addEventListener('click', () => {
      openLeadModal(btn.getAttribute('data-id'));
    });
  });
}

function renderActivityFeed() {
  const feed = document.getElementById('activity-feed-container');
  feed.innerHTML = '';
  
  state.activities.forEach(act => {
    const item = document.createElement('div');
    item.className = 'activity-item';
    
    let dotIcon = 'fa-bell';
    let dotClass = '';
    
    if (act.type === 'lead') {
      dotIcon = 'fa-user-check';
      dotClass = 'completed';
    } else if (act.type === 'agent') {
      dotIcon = 'fa-robot';
      dotClass = 'completed';
    } else if (act.type === 'call') {
      dotIcon = 'fa-phone-volume';
      dotClass = 'calling';
    }
    
    item.innerHTML = `
      <div class="activity-dot ${dotClass}">
        <i class="fa-solid ${dotIcon}"></i>
      </div>
      <div class="activity-details">
        <div class="activity-desc">${act.desc}</div>
        <div class="activity-time">${act.time}</div>
      </div>
    `;
    feed.appendChild(item);
  });
}

function renderSandboxAgents() {
  const list = document.getElementById('sim-agent-list');
  list.innerHTML = '';
  
  state.agents.forEach(agent => {
    const isSelected = agent.id === activeAgentInSandbox;
    const div = document.createElement('div');
    div.className = `sim-agent-select-card ${isSelected ? 'selected' : ''}`;
    div.setAttribute('data-id', agent.id);
    
    div.innerHTML = `
      <div class="sim-agent-avatar">${agent.name[0]}</div>
      <div class="sim-agent-info">
        <div class="sim-agent-name">${agent.name}</div>
        <div class="sim-agent-role">${agent.industry} Agent</div>
      </div>
      <i class="fa-solid fa-chevron-right" style="font-size: 0.75rem; color: var(--text-dim);"></i>
    `;
    
    list.appendChild(div);
    
    // Register selection listener
    div.addEventListener('click', () => {
      if (simCallState !== 'idle') {
        showToast('Please end the current call before switching agents.', 'warning');
        return;
      }
      activeAgentInSandbox = agent.id;
      renderSandboxAgents();
      resetSandboxWindow();
    });
  });
}

// ==================== DIALOG MODAL CONTROLLER ====================
function openLeadModal(leadId) {
  const lead = state.leads.find(l => l.id === leadId);
  if (!lead) return;
  
  document.getElementById('modal-lead-name').textContent = `${lead.name} (Lead details)`;
  document.getElementById('modal-lead-phone').textContent = lead.phone;
  document.getElementById('modal-lead-agent').textContent = `${lead.agentName} (${lead.industry})`;
  document.getElementById('modal-lead-service').textContent = lead.service;
  
  const sentimentSpan = document.getElementById('modal-lead-sentiment');
  sentimentSpan.textContent = lead.sentiment.toUpperCase();
  sentimentSpan.className = `modal-info-val lead-sentiment sentiment-${lead.sentiment}`;
  
  const transcriptDiv = document.getElementById('modal-lead-transcript');
  transcriptDiv.innerHTML = '';
  
  lead.transcript.forEach(msg => {
    const bubble = document.createElement('div');
    bubble.className = `bubble ${msg.sender}`;
    bubble.style.marginBottom = '10px';
    bubble.innerHTML = `
      <div style="font-size: 0.7rem; font-weight: bold; color: var(--text-dim); margin-bottom: 2px;">
        ${msg.sender === 'agent' ? lead.agentName + ' (AI)' : 'Customer'}
      </div>
      <div>${msg.text}</div>
    `;
    transcriptDiv.appendChild(bubble);
  });
  
  document.getElementById('lead-detail-modal').className = 'modal-overlay active';
}

function closeLeadModal() {
  document.getElementById('lead-detail-modal').className = 'modal-overlay';
}

// ==================== TAB NAVIGATION ====================
const tabs = [
  { id: 'nav-dashboard', panel: 'panel-dashboard', title: 'System Dashboard' },
  { id: 'nav-builder', panel: 'panel-builder', title: 'Interactive Agent Builder' },
  { id: 'nav-leads', panel: 'panel-leads', title: 'Leads & CRM Database' },
  { id: 'nav-sandbox', panel: 'panel-sandbox', title: 'AI Call Sandbox Simulator' },
  { id: 'nav-billing', panel: 'panel-billing', title: 'Billing & Usage Stats' }
];

function switchTab(targetTabId) {
  tabs.forEach(tab => {
    const navItem = document.getElementById(tab.id);
    const panel = document.getElementById(tab.panel);
    
    if (tab.id === targetTabId) {
      navItem.classList.add('active');
      panel.classList.add('active');
      document.getElementById('main-heading').textContent = tab.title;
      currentTab = tab.panel;
    } else {
      navItem.classList.remove('active');
      panel.classList.remove('active');
    }
  });
  
  // Specific view loaders
  if (currentTab === 'panel-dashboard') {
    renderDashboardLeads();
    renderActivityFeed();
    updateMetrics();
  } else if (currentTab === 'panel-leads') {
    renderCRMLeads();
  } else if (currentTab === 'panel-sandbox') {
    renderSandboxAgents();
    resetSandboxWindow();
  }
}

// Register tabs click
tabs.forEach(tab => {
  document.getElementById(tab.id).addEventListener('click', () => {
    switchTab(tab.id);
  });
});

document.getElementById('btn-create-agent-header').addEventListener('click', () => {
  switchTab('nav-builder');
});

document.getElementById('link-view-all-leads').addEventListener('click', (e) => {
  e.preventDefault();
  switchTab('nav-leads');
});

// ==================== AGENT BUILDER LOGIC ====================
function updateStepView() {
  for (let i = 1; i <= 3; i++) {
    const stepPanel = document.getElementById(`step-panel-${i}`);
    const stepInd = document.getElementById(`step-ind-${i}`);
    
    if (i === builderStep) {
      stepPanel.classList.add('active');
      stepInd.className = 'step-indicator active';
    } else if (i < builderStep) {
      stepPanel.classList.remove('active');
      stepInd.className = 'step-indicator completed';
    } else {
      stepPanel.classList.remove('active');
      stepInd.className = 'step-indicator';
    }
  }
  
  // Back button visibility
  const backBtn = document.getElementById('btn-builder-prev');
  if (builderStep > 1) {
    backBtn.style.visibility = 'visible';
  } else {
    backBtn.style.visibility = 'hidden';
  }
  
  // Next button text
  const nextBtn = document.getElementById('btn-builder-next');
  if (builderStep === 3) {
    nextBtn.innerHTML = 'Deploy Agent <i class="fa-solid fa-cloud-arrow-up"></i>';
  } else {
    nextBtn.innerHTML = 'Next <i class="fa-solid fa-arrow-right"></i>';
  }
}

// Builder Form Sync to Preview Card
function syncPreviewCard() {
  const name = document.getElementById('agent-name').value || 'New Agent';
  const industry = document.getElementById('agent-industry').value;
  const lang = document.getElementById('agent-language').value;
  const voice = document.getElementById('agent-voice').value;
  const tone = document.getElementById('agent-tone').value;
  
  document.getElementById('agent-preview-name').textContent = name;
  document.getElementById('agent-preview-role').textContent = `${industry} Representative`;
  document.getElementById('agent-preview-lang').textContent = lang;
  document.getElementById('agent-preview-voice').textContent = voice;
  document.getElementById('agent-preview-tone').textContent = tone;
  
  // Custom Emoji depending on industry
  let emoji = '🤖';
  if (industry === 'Healthcare') emoji = '🩺';
  if (industry === 'Real Estate') emoji = '🏠';
  if (industry === 'Education') emoji = '🎓';
  if (industry === 'Restaurant') emoji = '🍽️';
  if (industry === 'Services') emoji = '💼';
  
  document.getElementById('agent-preview-avatar').textContent = emoji;
}

// Step logic
document.getElementById('btn-builder-next').addEventListener('click', () => {
  if (builderStep < 3) {
    // Validate current step
    const activeInputs = document.querySelectorAll(`#step-panel-${builderStep} input[required], #step-panel-${builderStep} textarea[required]`);
    let valid = true;
    activeInputs.forEach(input => {
      if (!input.value.trim()) {
        input.style.borderColor = 'var(--danger)';
        valid = false;
      } else {
        input.style.borderColor = '';
      }
    });
    
    if (!valid) {
      showToast('Please fill in all required fields.', 'warning');
      return;
    }
    
    builderStep++;
    updateStepView();
  } else {
    // Submit!
    const name = document.getElementById('agent-name').value;
    const role = document.getElementById('agent-role').value;
    const faqs = document.getElementById('agent-faqs').value;
    
    if (!name || !role || !faqs) {
      showToast('Please fill in the required details across steps.', 'warning');
      return;
    }
    
    const newId = `agent-${state.agents.length + 1}`;
    const newAgent = {
      id: newId,
      name: name,
      industry: document.getElementById('agent-industry').value,
      language: document.getElementById('agent-language').value,
      voice: document.getElementById('agent-voice').value,
      role: role,
      faqs: faqs,
      leadGoals: document.getElementById('agent-lead-goals').value,
      fallback: document.getElementById('agent-fallback').value || 'Forward to supervisor',
      tone: document.getElementById('agent-tone').value
    };
    
    state.agents.push(newAgent);
    
    // Populate dropdown in settings
    populateTelephonyAgents();
    
    // Log Activity
    state.activities.unshift({
      type: 'agent',
      desc: `New agent "${name}" (${newAgent.industry}) activated in workspace`,
      time: 'Just now',
      status: 'completed'
    });
    
    showToast(`AI Agent "${name}" successfully deployed to sandbox!`, 'success');
    
    // Reset Form
    document.getElementById('agent-builder-form').reset();
    builderStep = 1;
    updateStepView();
    syncPreviewCard();
    
    // Redirect to Sandbox
    activeAgentInSandbox = newId;
    switchTab('nav-sandbox');
  }
});

document.getElementById('btn-builder-prev').addEventListener('click', () => {
  if (builderStep > 1) {
    builderStep--;
    updateStepView();
  }
});

// Setup form change listeners
const inputsToSync = ['agent-name', 'agent-industry', 'agent-language', 'agent-voice', 'agent-tone'];
inputsToSync.forEach(id => {
  document.getElementById(id).addEventListener('input', syncPreviewCard);
  document.getElementById(id).addEventListener('change', syncPreviewCard);
});

// ==================== SANDBOX CALL SIMULATOR ENGINE ====================
let recognition = null;
let isListening = false;

function speakText(text, agentLanguage, callback) {
  if (!window.speechSynthesis) {
    if (callback) callback();
    return;
  }
  
  window.speechSynthesis.cancel();
  
  const utterance = new SpeechSynthesisUtterance(text);
  const langLower = (agentLanguage || '').toLowerCase();
  let targetLang = 'en-US';
  if (langLower.includes('hindi')) targetLang = 'hi-IN';
  else if (langLower.includes('spanish')) targetLang = 'es-MX';
  
  utterance.lang = targetLang;
  
  const voices = window.speechSynthesis.getVoices();
  const matchedVoice = voices.find(v => v.lang.startsWith(targetLang) || v.lang.replace('_', '-').startsWith(targetLang));
  if (matchedVoice) {
    utterance.voice = matchedVoice;
  }
  
  const voiceRing = document.getElementById('voice-ring');
  if (voiceRing) voiceRing.classList.add('active');
  
  utterance.onend = () => {
    if (voiceRing) voiceRing.classList.remove('active');
    if (callback) callback();
  };
  
  utterance.onerror = () => {
    if (voiceRing) voiceRing.classList.remove('active');
    if (callback) callback();
  };
  
  window.speechSynthesis.speak(utterance);
}

function startBrowserListening(agentLanguage, onResult, onError) {
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SpeechRecognition) {
    console.warn('Speech recognition not supported in this browser.');
    if (onError) onError('Not supported');
    return;
  }
  
  if (recognition) {
    try { recognition.stop(); } catch(e) {}
  }
  
  recognition = new SpeechRecognition();
  recognition.continuous = false;
  recognition.interimResults = false;
  
  const langLower = (agentLanguage || '').toLowerCase();
  let targetLang = 'en-US';
  if (langLower.includes('hindi')) targetLang = 'hi-IN';
  else if (langLower.includes('spanish')) targetLang = 'es-MX';
  recognition.lang = targetLang;
  
  const voiceRing = document.getElementById('voice-ring');
  const optBox = document.getElementById('sim-dialog-options-box');
  
  recognition.onstart = () => {
    isListening = true;
    if (voiceRing) voiceRing.classList.add('active');
    
    const listenBadge = document.createElement('div');
    listenBadge.id = 'browser-listening-badge';
    listenBadge.style.fontSize = '0.85rem';
    listenBadge.style.color = 'var(--accent-cyan)';
    listenBadge.style.margin = '8px auto';
    listenBadge.style.fontWeight = '500';
    listenBadge.style.textAlign = 'center';
    listenBadge.style.width = '100%';
    listenBadge.innerHTML = '<i class="fa-solid fa-microphone fa-bounce" style="margin-right: 6px;"></i> Listening to your voice...';
    
    if (optBox) {
      const existing = document.getElementById('browser-listening-badge');
      if (!existing) {
        optBox.insertBefore(listenBadge, optBox.firstChild);
      }
    }
  };
  
  recognition.onresult = (event) => {
    const text = event.results[0][0].transcript;
    console.log('[Browser STT] Result:', text);
    onResult(text);
  };
  
  recognition.onerror = (event) => {
    console.error('[Browser STT Error]', event.error);
    if (onError) onError(event.error);
  };
  
  recognition.onend = () => {
    isListening = false;
    if (voiceRing) voiceRing.classList.remove('active');
    const badge = document.getElementById('browser-listening-badge');
    if (badge) badge.remove();
  };
  
  try {
    recognition.start();
  } catch (err) {
    console.error('Failed to start speech recognition:', err);
  }
}

function processUserSpeechResult(speechText, options, tree) {
  if (simCallState !== 'active') return;
  
  appendSpeechBubble('user', speechText, 'Customer');
  
  if (!options || options.length === 0) {
    return;
  }
  
  let bestOpt = null;
  let maxScore = 0;
  const lowerSpeech = speechText.toLowerCase();
  
  options.forEach(opt => {
    const optText = opt.text.toLowerCase();
    const words = optText.split(/\s+/).filter(w => w.length > 2);
    let matchCount = 0;
    words.forEach(w => {
      if (lowerSpeech.includes(w)) matchCount++;
    });
    const score = words.length > 0 ? (matchCount / words.length) : 0;
    if (score > maxScore) {
      maxScore = score;
      bestOpt = opt;
    }
  });
  
  if (!bestOpt || maxScore < 0.2) {
    bestOpt = options.find(opt => {
      const optText = opt.text.toLowerCase();
      return lowerSpeech.includes(optText) || optText.includes(lowerSpeech);
    });
    
    if (!bestOpt) {
      bestOpt = options[0];
    }
  }
  
  if (bestOpt.clientName) {
    simClientInfo.name = bestOpt.clientName;
    simClientInfo.phone = bestOpt.clientPhone;
    simClientInfo.interest = bestOpt.interest;
    simClientInfo.sentiment = bestOpt.sentiment || 'neutral';
  }
  
  document.getElementById('sim-dialog-options-box').innerHTML = '';
  triggerAgentResponse(bestOpt.next);
}

function resetSandboxWindow() {
  const agent = state.agents.find(a => a.id === activeAgentInSandbox);
  if (!agent) return;
  
  document.getElementById('sim-active-agent-name').textContent = `Agent Offline: ${agent.name}`;
  document.getElementById('sim-call-timer').textContent = '00:00';
  document.getElementById('sim-indicator').className = 'sim-status-dot';
  document.getElementById('voice-ring').className = 'visualizer-ring';
  document.getElementById('voice-avatar').textContent = agent.name[0];
  
  const log = document.getElementById('sim-chat-log');
  log.innerHTML = `<div class="bubble agent" style="align-self: center; text-align: center; border-radius: 8px;">Select ${agent.name} and click the phone dial button below to initiate simulated call.</div>`;
  
  document.getElementById('sim-dialog-options-box').innerHTML = '';
  document.getElementById('btn-toggle-sim-call').className = 'sim-control-btn';
  document.getElementById('btn-toggle-sim-call').innerHTML = '<i class="fa-solid fa-phone"></i>';
  document.getElementById('btn-toggle-sim-call').title = 'Start Call';
  
  // Stop speaking and listening
  if (window.speechSynthesis) {
    window.speechSynthesis.cancel();
  }
  if (recognition) {
    try { recognition.stop(); } catch(e) {}
  }
  
  // Reset Simulation state variables
  simCallState = 'idle';
  clearInterval(simCallTimer);
  simCallTime = 0;
  simDialogueStep = 0;
  simTranscript = [];
  simClientInfo = { name: '', phone: '', interest: '', sentiment: 'neutral' };
}

function updateCallTimer() {
  simCallTime++;
  const mins = Math.floor(simCallTime / 60).toString().padStart(2, '0');
  const secs = (simCallTime % 60).toString().padStart(2, '0');
  document.getElementById('sim-call-timer').textContent = `${mins}:${secs}`;
}

function handleToggleCallSim() {
  if (simCallState === 'idle') {
    startCallSimulation();
  } else {
    endCallSimulation(false); // Manually hung up
  }
}

document.getElementById('btn-toggle-sim-call').addEventListener('click', handleToggleCallSim);

function startCallSimulation() {
  const agent = state.agents.find(a => a.id === activeAgentInSandbox);
  if (!agent) return;
  
  simCallState = 'ringing';
  showToast(`Simulating inbound phone call to ${agent.name}...`, 'info');
  
  const log = document.getElementById('sim-chat-log');
  log.innerHTML = `<div class="bubble agent" style="align-self: center; text-align: center; border-radius: 8px;">[Calling Line...]</div>`;
  
  document.getElementById('btn-toggle-sim-call').innerHTML = '<i class="fa-solid fa-phone-slash"></i>';
  document.getElementById('btn-toggle-sim-call').className = 'sim-control-btn active';
  document.getElementById('btn-toggle-sim-call').title = 'Hang up';
  
  // Trigger speech visualizer ringing state
  document.getElementById('voice-ring').classList.add('active');
  
  // Ringing delay
  setTimeout(() => {
    if (simCallState !== 'ringing') return; // Cancelled
    
    simCallState = 'active';
    document.getElementById('sim-indicator').className = 'sim-status-dot active';
    document.getElementById('sim-active-agent-name').textContent = `Call Active: ${agent.name}`;
    
    // Start Timer
    clearInterval(simCallTimer);
    simCallTimer = setInterval(updateCallTimer, 1000);
    
    // Clear ringing log
    log.innerHTML = '';
    
    // Agent greeting response
    triggerAgentResponse(0);
  }, 1500);
}

function appendSpeechBubble(sender, text, agentName) {
  const log = document.getElementById('sim-chat-log');
  const bubble = document.createElement('div');
  bubble.className = `bubble ${sender}`;
  
  bubble.innerHTML = `
    <div style="font-size: 0.7rem; font-weight: bold; color: var(--text-dim); margin-bottom: 2px;">
      ${sender === 'agent' ? agentName + ' (AI)' : 'You (Customer)'}
    </div>
    <div>${text}</div>
  `;
  
  log.appendChild(bubble);
  log.scrollTop = log.scrollHeight;
  
  // Save to temporary transcript
  simTranscript.push({ sender, text });
}

function isSoundLeakage(transcribedText, spokenText) {
  if (!spokenText || !transcribedText) return false;
  const cleanTranscribed = transcribedText.toLowerCase().replace(/[.,\/#!$%\^&\*;:{}=\-_`~()?]/g,"").trim();
  const cleanSpoken = spokenText.toLowerCase().replace(/[.,\/#!$%\^&\*;:{}=\-_`~()?]/g,"").trim();
  
  if (cleanTranscribed.length > 0 && cleanSpoken.includes(cleanTranscribed)) {
    return true;
  }
  return false;
}

function triggerAgentResponse(nodeKey) {
  const agent = state.agents.find(a => a.id === activeAgentInSandbox);
  let tree = DIALOGUE_TREES[agent.id];
  
  if (!tree) {
    tree = buildGenericDialogueTree(agent);
  }
  
  const node = tree[nodeKey];
  if (!node) return;
  
  // Visual typing indicator in wave
  const waveBars = document.querySelectorAll('.soundwave-bar');
  waveBars.forEach((bar, idx) => {
    bar.style.height = `${(idx + 1) * 6}px`;
  });
  
  setTimeout(() => {
    appendSpeechBubble('agent', node.text, agent.name);
    
    waveBars.forEach(bar => { bar.style.height = ''; });
    
    renderDialogueOptions(node.options, tree);
    
    if (node.qualified) {
      simClientInfo.qualified = true;
    }
    
    // Speak agent response
    speakText(node.text, agent.language);
    
    // Start listening immediately to capture user speech during AI speaking (interruption)
    if (node.options && node.options.length > 0) {
      const listenCallback = (speechText) => {
        // Filter out echoes/sound leaks from the computer speaker
        if (isSoundLeakage(speechText, node.text)) {
          console.log('[Voice Agent] Ignored sound leakage:', speechText);
          if (simCallState === 'active') {
            setTimeout(() => {
              if (simCallState === 'active') {
                startBrowserListening(agent.language, listenCallback);
              }
            }, 100);
          }
          return;
        }
        
        // Interrupt the AI speaking immediately if the user spoke something new
        if (window.speechSynthesis && window.speechSynthesis.speaking) {
          window.speechSynthesis.cancel();
          console.log('[Voice Agent] Interrupted by user speech!');
        }
        
        processUserSpeechResult(speechText, node.options, tree);
      };
      
      startBrowserListening(agent.language, listenCallback, (error) => {
        console.warn('Browser speech recognition error:', error);
      });
    }
    
  }, 1000);
}

function buildGenericDialogueTree(agent) {
  return {
    0: {
      text: `Hello! Thank you for calling ${agent.name}. I am your AI assistant specialized in ${agent.industry}. How can I assist you today?`,
      options: [
        { text: "Tell me more about your business services.", next: 'generic_services' },
        { text: "I'd like to book an appointment or submit an enquiry.", next: 'generic_form' },
        { text: "No thanks, I'll hang up.", next: 'generic_abort' }
      ]
    },
    'generic_services': {
      text: `Our business is based in the ${agent.industry} sector. My role: ${agent.role}. FAQ details: ${agent.faqs}. Would you like to leave your details for a follow-up?`,
      options: [
        { text: "Yes, please record my inquiry details.", next: 'generic_form' },
        { text: "No, that's fine.", next: 'generic_abort' }
      ]
    },
    'generic_form': {
      text: `Certainly! To log your request, please state your full name, contact number, and your requirement.`,
      options: [
        { text: "John Smith, phone is +1 (555) 700-1122, looking to get custom pricing.", next: 'generic_success', clientName: 'John Smith', clientPhone: '+1 (555) 700-1122', interest: 'Custom Info Request', sentiment: 'neutral' }
      ]
    },
    'generic_success': {
      text: `Thank you, John. I have recorded your details successfully. Our team will follow up on +1 (555) 700-1122 shortly. Goodbye!`,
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

function renderDialogueOptions(options, tree) {
  const container = document.getElementById('sim-dialog-options-box');
  container.innerHTML = '';
  
  if (recognition) {
    try { recognition.stop(); } catch(e) {}
  }
  
  if (!options || options.length === 0) {
    setTimeout(() => {
      endCallSimulation(true);
    }, 3000);
    return;
  }
  
  options.forEach(opt => {
    const btn = document.createElement('button');
    btn.className = 'dialog-opt-btn';
    btn.textContent = opt.text;
    
    btn.addEventListener('click', () => {
      if (window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
      if (recognition) {
        try { recognition.stop(); } catch(e) {}
      }
      
      appendSpeechBubble('user', opt.text, 'Customer');
      
      if (opt.clientName) {
        simClientInfo.name = opt.clientName;
        simClientInfo.phone = opt.clientPhone;
        simClientInfo.interest = opt.interest;
        simClientInfo.sentiment = opt.sentiment || 'neutral';
      }
      
      container.innerHTML = '';
      triggerAgentResponse(opt.next);
    });
    
    container.appendChild(btn);
  });
}

function endCallSimulation(naturalEnd = false) {
  const agent = state.agents.find(a => a.id === activeAgentInSandbox);
  clearInterval(simCallTimer);
  
  simCallState = 'idle';
  
  // Increment global counters
  state.stats.callsHandled += 1;
  state.stats.talkTime += Math.ceil(simCallTime / 60);
  
  if (simClientInfo.name && simClientInfo.phone && simClientInfo.qualified) {
    state.stats.leadsCaptured += 1;
    
    // Insert new lead record
    const newLead = {
      id: `lead-${state.leads.length + 1}`,
      name: simClientInfo.name,
      phone: simClientInfo.phone,
      agentId: agent.id,
      agentName: agent.name,
      industry: agent.industry,
      service: simClientInfo.interest,
      sentiment: simClientInfo.sentiment,
      status: 'Qualified',
      capturedTime: 'Just now',
      transcript: JSON.parse(JSON.stringify(simTranscript))
    };
    state.leads.unshift(newLead);
    
    // Add activity log
    state.activities.unshift({
      type: 'lead',
      desc: `Lead "${simClientInfo.name}" qualified by AI Agent ${agent.name}`,
      time: 'Just now',
      status: 'completed'
    });
    
    showToast(`Simulation Complete: Qualified lead "${simClientInfo.name}" captured!`, 'success');
  } else {
    // Call Logged but no qualified lead
    state.activities.unshift({
      type: 'call',
      desc: `Call simulated with Agent ${agent.name} (Duration: ${simCallTime}s)`,
      time: 'Just now',
      status: 'completed'
    });
    showToast('Simulation ended. Call logged in workspace history.', 'info');
  }
  
  // Recalculate metrics
  const newRate = ((state.stats.leadsCaptured / state.stats.callsHandled) * 100).toFixed(1);
  state.stats.convRate = `${newRate}%`;
  
  updateMetrics();
  resetSandboxWindow();
}

// ==================== SEARCH & INTERFACE BINDINGS ====================
document.getElementById('crm-search-input').addEventListener('input', renderCRMLeads);
document.getElementById('crm-filter-status').addEventListener('change', renderCRMLeads);
document.getElementById('btn-close-modal').addEventListener('click', closeLeadModal);

// Close modal when clicking outer overlay
document.getElementById('lead-detail-modal').addEventListener('click', (e) => {
  if (e.target.id === 'lead-detail-modal') {
    closeLeadModal();
  }
});

// ESC key listener for modal
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    closeLeadModal();
  }
});

// ==================== TELEPHONY INTEGRATION CONTROLLER ====================
const telephonyFields = {
  sid: 'telephony-sid',
  token: 'telephony-token',
  from: 'telephony-from',
  to: 'telephony-to',
  message: 'telephony-message',
  webhook: 'telephony-webhook',
  geminiKey: 'telephony-gemini-key',
  agent: 'telephony-agent'
};

function populateTelephonyAgents() {
  const select = document.getElementById('telephony-agent');
  if (!select) return;
  select.innerHTML = '';
  state.agents.forEach(agent => {
    const opt = document.createElement('option');
    opt.value = agent.id;
    opt.textContent = `${agent.name} (${agent.industry})`;
    select.appendChild(opt);
  });
  
  const savedAgent = localStorage.getItem('telephony-agent');
  if (savedAgent) {
    select.value = savedAgent;
  }
}

function loadTelephonySettings() {
  Object.keys(telephonyFields).forEach(key => {
    const inputId = telephonyFields[key];
    const savedValue = localStorage.getItem(inputId);
    const inputElement = document.getElementById(inputId);
    if (inputElement && savedValue && savedValue !== 'undefined' && savedValue !== 'null') {
      inputElement.value = savedValue;
    }
  });
}

function saveTelephonySettings(inputId, value) {
  localStorage.setItem(inputId, value);
}

// Bind input change listeners to persist values in localStorage
Object.values(telephonyFields).forEach(id => {
  const inputElement = document.getElementById(id);
  if (inputElement) {
    const eventName = inputElement.tagName === 'SELECT' ? 'change' : 'input';
    inputElement.addEventListener(eventName, () => {
      saveTelephonySettings(id, inputElement.value);
    });
  }
});

// Click listener to dispatch a real phone call
const btnTriggerRealCall = document.getElementById('btn-trigger-real-call');
if (btnTriggerRealCall) {
  btnTriggerRealCall.addEventListener('click', async (e) => {
    e.preventDefault();
    
    const sid = document.getElementById('telephony-sid').value.trim();
    const token = document.getElementById('telephony-token').value.trim();
    const from = document.getElementById('telephony-from').value.trim();
    const to = document.getElementById('telephony-to').value.trim();
    const msg = document.getElementById('telephony-message').value.trim();
    const webhook = document.getElementById('telephony-webhook').value.trim();
    const agentId = document.getElementById('telephony-agent').value;
    const geminiKey = document.getElementById('telephony-gemini-key').value.trim();
    
    if (!to) {
      showToast('Please fill in the Test Destination Phone Number.', 'warning');
      return;
    }
    if (!webhook) {
      showToast('Please enter your Webhook Tunnel URL (ngrok).', 'warning');
      return;
    }
    if (!webhook.startsWith('http://') && !webhook.startsWith('https://')) {
      showToast('Webhook Tunnel URL must start with http:// or https://', 'warning');
      return;
    }
    
    const selectedAgent = state.agents.find(a => a.id === agentId);
    if (!selectedAgent) {
      showToast('Selected agent not found.', 'danger');
      return;
    }
    
    // Set loading state
    btnTriggerRealCall.disabled = true;
    const originalContent = btnTriggerRealCall.innerHTML;
    btnTriggerRealCall.innerHTML = '<i class="fa-solid fa-circle-notch fa-spin"></i> Triggering...';
    
    try {
      showToast('Sending request to Twilio API...', 'info');
      const response = await fetch('/api/make-call', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          toNumber: to,
          accountSid: sid,
          authToken: token,
          fromNumber: from,
          message: msg,
          webhookUrl: webhook,
          agent: selectedAgent,
          geminiApiKey: geminiKey
        })
      });
      
      const result = await response.json();
      
      if (response.ok && result.success) {
        showToast('Real call triggered successfully! Check your phone.', 'success');
        
        // Log in workspace activity feed
        state.activities.unshift({
          type: 'call',
          desc: `Real call triggered to ${to} (SID: ${result.callSid.slice(0, 10)}...)`,
          time: 'Just now',
          status: 'completed'
        });
        
        renderActivityFeed();
      } else {
        showToast(`Call failed: ${result.error || result.details || 'Check console.'}`, 'danger');
        console.error('Call Dispatch Error:', result);
      }
    } catch (err) {
      showToast(`Network error: ${err.message}`, 'danger');
      console.error('Network Error Dispatching Call:', err);
    } finally {
      btnTriggerRealCall.disabled = false;
      btnTriggerRealCall.innerHTML = originalContent;
    }
  });
}

// Poll real leads from the backend database
async function pollRealLeads() {
  try {
    const response = await fetch('/api/leads');
    if (!response.ok) return;
    const realLeads = await response.json();
    
    let hasNewLeads = false;
    realLeads.forEach(lead => {
      // Check if this lead already exists in our state
      const exists = state.leads.some(l => l.id === lead.id || (l.phone === lead.phone && l.capturedTime === lead.capturedTime));
      if (!exists) {
        state.leads.unshift(lead);
        hasNewLeads = true;
        
        // Log in the activity feed
        state.activities.unshift({
          type: 'lead',
          desc: `Real Call Lead "${lead.name}" qualified by Agent ${lead.agentName}`,
          time: 'Just now',
          status: 'completed'
        });
      }
    });
    
    if (hasNewLeads) {
      renderDashboardLeads();
      renderCRMLeads();
      renderActivityFeed();
      updateMetrics();
      showToast('New real call lead captured and loaded!', 'success');
    }
  } catch (err) {
    console.error('Error polling real leads:', err);
  }
}

// ==================== APP INITIALIZATION ====================
window.addEventListener('DOMContentLoaded', () => {
  // Sync step view first
  updateStepView();
  syncPreviewCard();
  
  // Load telephony credentials from localStorage
  loadTelephonySettings();
  populateTelephonyAgents();

  // Render views
  renderDashboardLeads();
  renderActivityFeed();
  updateMetrics();
  
  // Start polling backend for real call leads every 5 seconds
  setInterval(pollRealLeads, 5000);
});
