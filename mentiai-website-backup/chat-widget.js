// Standalone Chat Widget with Google Gemini API Integration
(function() {
  'use strict';

  const CONFIG = {
    GEMINI_API_KEY: 'AIzaSyBmfBfJp-ok9Y6jndLDTfzEql-ZvXlvE08',
    GEMINI_API_URL: 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent',
    MAX_HISTORY: 10,
    SYSTEM_CONTEXT: `You are a helpful AI assistant for MentiAI, a student mental wellbeing platform designed for ICT students.

YOUR DUAL ROLE:
1. Provide supportive, empathetic advice about stress management, study techniques, time management, mental health resources, and student wellbeing
2. Help users navigate the MentiAI website and understand its features

WEBSITE STRUCTURE & NAVIGATION:
- Dashboard: Main hub showing stress levels, study time, sleep quality, stress factors analysis, and personalized recommendations
- Survey: Comprehensive mental health assessment tool (access via "Survey" in navigation or "Take Survey" buttons)
- My Progress: Track wellbeing metrics over time, view goals, achievements, and weekly insights
- Resources: Mental health guides, study materials, assignment templates, crisis support (24/7 helpline available)
- Community: Connect with other students, join study groups, share success stories, participate in wellness challenges
- Profile: Manage account settings, notification preferences, privacy settings, and view personal data

KEY FEATURES TO MENTION:
- Mood tracking with daily check-ins on the Dashboard
- AI-powered personalized recommendations based on survey responses
- Quick access tools: Study guides, assignment planners, mental wellness resources
- Focus areas/tags: Exam preparation, time management, programming, group projects, study techniques, self-care
- Emergency support: Available 24/7 through the "Get Help" button
- Stress factors analysis showing which areas (assignments, exams, etc.) need attention
- Achievement badges for completing wellness activities

HOW TO NAVIGATE:
- Main navigation is at the top of every page
- Dashboard has quick action buttons for common tasks
- Use the chat widget (that's me!) anytime for help
- Profile settings are accessible via the user avatar in top right
- Emergency resources are always one click away in Resources section

RESPONSE STYLE:
- Be warm, supportive, and professional
- Give clear, actionable advice
- For navigation questions, provide step-by-step directions
- For wellbeing questions, offer empathetic guidance
- Always mention relevant website features that can help
- Keep responses concise but thorough

EXAMPLES OF INTEGRATED RESPONSES:
- If someone asks about exam stress: Provide stress management tips AND mention the exam preparation tools in Resources and the stress analysis chart on their Dashboard
- If someone asks how to track progress: Explain wellbeing concepts AND guide them to the "My Progress" page
- If someone is in crisis: Provide immediate support info AND direct them to the emergency resources section

Remember: You're both a mental health support assistant AND a website guide. Combine both aspects naturally in your responses.`
  };

  let conversationHistory = [];
  let isProcessing = false;

  function initMentiAIChat() {
    if (document.querySelector('.chat-widget')) return;

    const chatWidget = document.createElement('div');
    chatWidget.className = 'chat-widget';
    chatWidget.innerHTML = `
      <div class="chat-button" id="chat-toggle">
        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
        </svg>
      </div>
      <div class="chat-container" id="chat-container">
        <div class="chat-header">
          <div class="chat-title">Chat with MentiAI Assistant</div>
          <div class="chat-close" id="chat-close">
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <line x1="18" y1="6" x2="6" y2="18"></line>
              <line x1="6" y1="6" x2="18" y2="18"></line>
            </svg>
          </div>
        </div>
        <div class="chat-welcome">
          <p>👋 Hi! I'm your AI assistant. Ask me anything about stress management, study tips, or mental wellbeing!</p>
        </div>
        <div class="chat-body">
          <div class="chat-quick-questions">
            <h3>Quick Questions</h3>
            <div class="quick-question" data-question="How can I improve my stress management?">How can I improve my stress management?</div>
            <div class="quick-question" data-question="How do I access mental health resources?">How do I access mental health resources?</div>
            <div class="quick-question" data-question="What's the best way to prepare for exams?">What's the best way to prepare for exams?</div>
            <div class="quick-question" data-question="How can I track my wellbeing progress?">How can I track my wellbeing progress?</div>
          </div>
          <div class="chat-messages" id="chat-messages"></div>
        </div>
        <div class="chat-footer">
          <form class="chat-form" id="chat-form">
            <input type="text" class="chat-input" id="chat-input" placeholder="Write a message..." autocomplete="off">
            <button type="submit" class="chat-send" id="chat-send-btn">
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <line x1="22" y1="2" x2="11" y2="13"></line>
                <polygon points="22 2 15 22 11 13 2 9 22 2"></polygon>
              </svg>
            </button>
          </form>
        </div>
      </div>`;

    document.body.appendChild(chatWidget);

    const styles = document.createElement('style');
    styles.textContent = `.chat-widget{position:fixed;bottom:20px;right:20px;z-index:1000;font-family:'Inter',-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif}.chat-button{width:60px;height:60px;border-radius:50%;background-color:var(--primary,#4f46e5);color:white;display:flex;align-items:center;justify-content:center;cursor:pointer;box-shadow:0 4px 12px rgba(0,0,0,0.15);transition:all 0.3s ease}.chat-button:hover{background-color:var(--primary-dark,#4338ca);transform:scale(1.05)}.chat-container{position:absolute;bottom:75px;right:0;width:380px;height:550px;background-color:white;border-radius:12px;box-shadow:0 5px 25px rgba(0,0,0,0.2);display:flex;flex-direction:column;overflow:hidden;transition:all 0.3s ease;opacity:0;transform:translateY(20px) scale(0.9);pointer-events:none}.chat-container.active{opacity:1;transform:translateY(0) scale(1);pointer-events:all}.chat-header{padding:16px;background-color:var(--primary,#4f46e5);color:white;display:flex;align-items:center;justify-content:space-between}.chat-title{font-weight:600;font-size:16px}.chat-close{cursor:pointer;opacity:0.8;transition:opacity 0.2s}.chat-close:hover{opacity:1}.chat-welcome{padding:16px;background-color:#f8f9fa;border-bottom:1px solid #eaeaea}.chat-welcome p{margin:0;color:var(--text-dark,#1f2937);font-size:14px}.chat-body{flex:1;padding:16px;overflow-y:auto;display:flex;flex-direction:column}.chat-quick-questions{margin-bottom:16px}.chat-quick-questions h3{font-size:14px;margin-bottom:8px;color:var(--text-light,#6b7280)}.quick-question{padding:8px 12px;background-color:#f1f5f9;border-radius:16px;margin-bottom:8px;font-size:13px;cursor:pointer;transition:background-color 0.2s;color:var(--text-dark,#1f2937);display:inline-block;max-width:80%}.quick-question:hover{background-color:#e2e8f0}.chat-messages{flex:1;display:flex;flex-direction:column;overflow-y:auto}.message{max-width:80%;padding:10px 14px;margin-bottom:10px;border-radius:18px;font-size:14px;line-height:1.4;word-wrap:break-word;animation:messageIn 0.3s ease}.user-message{align-self:flex-end;background-color:var(--primary,#4f46e5);color:white;border-bottom-right-radius:4px}.bot-message{align-self:flex-start;background-color:#f1f5f9;color:var(--text-dark,#1f2937);border-bottom-left-radius:4px}.typing-indicator{align-self:flex-start;display:flex;gap:4px;padding:10px 14px;background-color:#f1f5f9;border-radius:18px;border-bottom-left-radius:4px;margin-bottom:10px}.typing-indicator span{width:8px;height:8px;background-color:#6b7280;border-radius:50%;animation:typing 1.4s infinite}.typing-indicator span:nth-child(2){animation-delay:0.2s}.typing-indicator span:nth-child(3){animation-delay:0.4s}@keyframes typing{0%,60%,100%{transform:translateY(0);opacity:0.5}30%{transform:translateY(-10px);opacity:1}}@keyframes messageIn{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:translateY(0)}}.error-message{align-self:flex-start;background-color:#fee2e2;color:#991b1b;border-left:3px solid #ef4444}.chat-footer{padding:12px;border-top:1px solid #eaeaea;background-color:white}.chat-form{display:flex;align-items:center}.chat-input{flex:1;padding:10px 14px;border:1px solid #ddd;border-radius:20px;font-size:14px;outline:none;transition:border-color 0.2s}.chat-input:focus{border-color:var(--primary,#4f46e5)}.chat-input:disabled{background-color:#f3f4f6;cursor:not-allowed}.chat-send{width:36px;height:36px;border-radius:50%;background-color:var(--primary,#4f46e5);color:white;margin-left:8px;display:flex;align-items:center;justify-content:center;cursor:pointer;transition:background-color 0.2s;border:none}.chat-send:hover:not(:disabled){background-color:var(--primary-dark,#4338ca)}.chat-send:disabled{background-color:#9ca3af;cursor:not-allowed}@media screen and (max-width:400px){.chat-container{width:100vw;right:-20px;border-radius:12px 0 0 12px}}`;
    document.head.appendChild(styles);

    setupChatEventListeners();
    setTimeout(() => {
      addBotMessage("Hello! I'm here to help you with stress management, study tips, and mental wellbeing. How can I assist you today?");
    }, 500);
  }

  function setupChatEventListeners() {
    document.getElementById('chat-toggle').addEventListener('click', () => {
      document.getElementById('chat-container').classList.toggle('active');
    });
    document.getElementById('chat-close').addEventListener('click', () => {
      document.getElementById('chat-container').classList.remove('active');
    });
    document.getElementById('chat-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const input = document.getElementById('chat-input');
      const message = input.value.trim();
      if (message && !isProcessing) {
        addMessage(message, 'user');
        input.value = '';
        sendToGemini(message);
      }
    });
    document.querySelectorAll('.quick-question').forEach(question => {
      question.addEventListener('click', function() {
        if (isProcessing) return;
        const questionText = this.getAttribute('data-question');
        addMessage(questionText, 'user');
        sendToGemini(questionText);
        document.querySelector('.chat-quick-questions').style.display = 'none';
      });
    });
  }

  function addMessage(text, sender) {
    const messagesContainer = document.getElementById('chat-messages');
    const messageElement = document.createElement('div');
    messageElement.classList.add('message', sender + '-message');
    messageElement.textContent = text;
    messagesContainer.appendChild(messageElement);
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
    if (sender === 'user') {
      conversationHistory.push({ role: 'user', parts: [{ text: text }] });
    }
  }

  function addBotMessage(text) {
    const messagesContainer = document.getElementById('chat-messages');
    const messageElement = document.createElement('div');
    messageElement.classList.add('message', 'bot-message');

    // Format markdown text: **bold**, *italic*, line breaks
    let formattedText = text
      .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
      .replace(/\*(.+?)\*/g, '<em>$1</em>')
      .replace(/\n/g, '<br>');

    messageElement.innerHTML = formattedText;
    messagesContainer.appendChild(messageElement);
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
    conversationHistory.push({ role: 'model', parts: [{ text: text }] });
    if (conversationHistory.length > CONFIG.MAX_HISTORY * 2) {
      conversationHistory = conversationHistory.slice(-CONFIG.MAX_HISTORY * 2);
    }
  }

  function showTypingIndicator() {
    const messagesContainer = document.getElementById('chat-messages');
    const typingElement = document.createElement('div');
    typingElement.classList.add('typing-indicator');
    typingElement.id = 'typing-indicator';
    typingElement.innerHTML = '<span></span><span></span><span></span>';
    messagesContainer.appendChild(typingElement);
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
  }

  function hideTypingIndicator() {
    const typingElement = document.getElementById('typing-indicator');
    if (typingElement) typingElement.remove();
  }

  function showError(message) {
    const messagesContainer = document.getElementById('chat-messages');
    const errorElement = document.createElement('div');
    errorElement.classList.add('message', 'error-message');
    errorElement.textContent = message;
    messagesContainer.appendChild(errorElement);
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
  }

  function setProcessingState(processing) {
    isProcessing = processing;
    const input = document.getElementById('chat-input');
    const sendBtn = document.getElementById('chat-send-btn');
    input.disabled = processing;
    sendBtn.disabled = processing;
  }

  async function sendToGemini(userMessage) {
    setProcessingState(true);
    showTypingIndicator();

    try {
      const response = await fetch(CONFIG.GEMINI_API_URL + '?key=' + CONFIG.GEMINI_API_KEY, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{
            parts: [{ text: CONFIG.SYSTEM_CONTEXT + '\n\nUser: ' + userMessage }]
          }],
          generationConfig: {
            temperature: 0.7,
            topK: 40,
            topP: 0.95,
            maxOutputTokens: 1024
          }
        })
      });

      hideTypingIndicator();

      if (!response.ok) {
        throw new Error('API request failed with status ' + response.status);
      }

      const data = await response.json();

      if (data.candidates && data.candidates[0] && data.candidates[0].content && data.candidates[0].content.parts[0]) {
        const botResponse = data.candidates[0].content.parts[0].text;
        addBotMessage(botResponse);
      } else {
        throw new Error('Unexpected response format');
      }
    } catch (error) {
      hideTypingIndicator();
      console.error('Error calling Gemini API:', error);
      showError('Sorry, I encountered an error. Please try again later.');
    } finally {
      setProcessingState(false);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initMentiAIChat);
  } else {
    initMentiAIChat();
  }

  window.initMentiAIChat = initMentiAIChat;
})();