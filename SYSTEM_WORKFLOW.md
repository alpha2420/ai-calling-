# BRAHM AI Agents - System Workflow & Architecture Documentation

This document explains how the local host system works, the underlying architecture, and the complete data flow.

---

## 1. System Architecture

The application is structured as a lightweight, high-performance Single Page Application (SPA). It uses vanilla web technologies powered by the **Vite** bundler to minimize dependencies, optimize load times, and offer a smooth local development experience.

```mermaid
graph TD
    A[index.html - Single Page Container] --> B[style.css - Glassmorphic Design System]
    A --> C[main.js - Application & State Controller]
    
    subgraph State Manager (Memory Cache)
        C --> D[state.agents - Active AI Agent Configs]
        C --> E[state.leads - Captured CRM Data]
        C --> F[state.activities - Platform Logs]
        C --> G[state.stats - Call metrics & Conversion rates]
    end

    subgraph Simulation Engine
        H[Sandbox Caller] -- Executes dialogue trees --> I[Call State Machine]
        I -- On Qualification --> E
        I -- On Logging --> F
    end
```

---

## 2. Core Modules: How They Work

### A. State Manager (`main.js`)
All database actions are managed in an in-memory `state` object. This caches default agents (e.g., Sarah the Dentist Assistant, Rajesh the Real Estate Advisor, Mia the Bistro Concierge), mock client leads, and real-time dashboard analytics. Every action in the app updates this state, which automatically pushes updates to the UI renderers.

### B. Single-Page Navigation
Toggling sidebar links activates visual transitions via a simple CSS tab router. 
- Elements matching the selected tab receive the `.active` class, causing them to fade in (`@keyframes fadeIn`).
- All other sections are hidden (`display: none`), conserving browser rendering memory.

### C. Interactive Agent Builder
A 3-step wizard that separates agent creation into distinct stages:
1. **Profile**: Sets the name, language, industry, and neural voice accent.
2. **Persona & FAQs**: Sets the business role definition and service details.
3. **Lead Goals**: Specifies fields the agent must capture (e.g., email, appt date).

*Dynamic Preview System*: As the user types in Step 1, input event listeners trigger an immediate re-render of the right-hand **Agent Preview Card**, changing its title, subtitle, and emoji badge based on the chosen industry.

### D. The Sandbox Call Simulator
This is the core engine of the simulation. It replicates a real voice-call session through a **state-machine based Dialogue Tree**:
- **Timer Interval**: Counts call duration in seconds when active.
- **Typing Indicator**: Toggles height-bouncing soundwave bars to indicate the AI is processing or speaking.
- **Branching Nodes**: Each agent has an array of response states. Selecting a customer option (e.g., *"Friday at 10 AM works"*) triggers a transition to the next dialogue key.
- **Variable Capture**: When you select options containing your name or phone number, the dialogue tree captures these variables into a temporary `simClientInfo` buffer.
- **Lead Qualification**: If you complete the call successfully, the dialogue leaf flags `qualified: true`, serializing the conversation into a permanent lead entry.

---

## 3. End-to-End User & Data Workflow

This diagram outlines the flow of creating an agent, running a simulated call, and capturing data in the CRM.

```mermaid
sequenceDiagram
    actor User
    participant AB as Agent Builder
    participant SB as Sandbox Simulator
    participant SM as State Manager
    participant CRM as Leads Table
    participant DB as Dashboard

    User->>AB: 1. Fill step forms (Name, FAQs, Lead Goals)
    AB->>SM: 2. Save new Agent config object
    SM-->>SB: 3. Add to Sandbox Agent selector dropdown
    
    User->>SB: 4. Select Agent & click 'Dial'
    SB->>SB: 5. Ring line & display greeting bubble
    
    loop Dialogue Loop
        User->>SB: 6. Click branching customer options
        SB->>SB: 7. Play soundwave animation & print Agent reply
    end
    
    Note over SB,SM: If customer details are successfully captured
    SB->>SM: 8. Push new Lead & conversation transcript
    SM->>DB: 9. Increment stats (calls, conversion rate)
    SM->>CRM: 10. Append new row to Leads Table
    
    SB->>User: 11. Hang up, clear call, show success toast
```

---

## 4. File Structure

- [index.html](file:///Users/shikharsingh/Desktop/call/index.html): Houses semantic HTML tags (`<aside>`, `<main>`, `<header>`) and layout widgets.
- [style.css](file:///Users/shikharsingh/Desktop/call/style.css): Defines color variables, scrollbars, responsive grids, and animations (soundwaves, glows).
- [main.js](file:///Users/shikharsingh/Desktop/call/main.js): Runs the application state, tab router, form validator, and conversation tree logic.
- [package.json](file:///Users/shikharsingh/Desktop/call/package.json) / [vite.config.js](file:///Users/shikharsingh/Desktop/call/vite.config.js): Manages local dev server specifications.
