// Standalone Chat Widget - Auto-initializes when script loads
(function() {
  'use strict';

  function initMentiAIChat() {
    // Check if chat widget already exists to prevent duplicates
    if (document.querySelector('.chat-widget')) {
      return;
    }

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
          <div class="chat-title">Chat with us</div>
          <div class="chat-close" id="chat-close">
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <line x1="18" y1="6" x2="6" y2="18"></line>
              <line x1="6" y1="6" x2="18" y2="18"></line>
            </svg>
          </div>
        </div>

        <div class="chat-welcome">
          <p>👋 Hi, message us with any questions. We're happy to help!</p>
        </div>

        <div class="chat-body">
          <div class="chat-quick-questions">
            <h3>Common Questions</h3>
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
            <button type="submit" class="chat-send">
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <line x1="22" y1="2" x2="11" y2="13"></line>
                <polygon points="22 2 15 22 11 13 2 9 22 2"></polygon>
              </svg>
            </button>
          </form>
        </div>
      </div>
    `;

    document.body.appendChild(chatWidget);

    const styles = document.createElement('style');
    styles.textContent = `
      .chat-widget {
        position: fixed;
        bottom: 20px;
        right: 20px;
        z-index: 1000;
        font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      }

      .chat-button {
        width: 60px;
        height: 60px;
        border-radius: 50%;
        background-color: var(--primary, #4f46e5);
        color: white;
        display: flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
        transition: all 0.3s ease;
      }

      .chat-button:hover {
        background-color: var(--primary-dark, #4338ca);
        transform: scale(1.05);
      }

      .chat-container {
        position: absolute;
        bottom: 75px;
        right: 0;
        width: 350px;
        height: 450px;
        background-color: white;
        border-radius: 12px;
        box-shadow: 0 5px 25px rgba(0, 0, 0, 0.2);
        display: flex;
        flex-direction: column;
        overflow: hidden;
        transition: all 0.3s ease;
        opacity: 0;
        transform: translateY(20px) scale(0.9);
        pointer-events: none;
      }

      .chat-container.active {
        opacity: 1;
        transform: translateY(0) scale(1);
        pointer-events: all;
      }

      .chat-header {
        padding: 16px;
        background-color: var(--primary, #4f46e5);
        color: white;
        display: flex;
        align-items: center;
        justify-content: space-between;
      }

      .chat-title {
        font-weight: 600;
        font-size: 16px;
      }

      .chat-close {
        cursor: pointer;
        opacity: 0.8;
        transition: opacity 0.2s;
      }

      .chat-close:hover {
        opacity: 1;
      }

      .chat-welcome {
        padding: 16px;
        background-color: #f8f9fa;
        border-bottom: 1px solid #eaeaea;
      }

      .chat-welcome p {
        margin: 0;
        color: var(--text-dark, #1f2937);
        font-size: 14px;
      }

      .chat-body {
        flex: 1;
        padding: 16px;
        overflow-y: auto;
        display: flex;
        flex-direction: column;
      }

      .chat-quick-questions {
        margin-bottom: 16px;
      }

      .chat-quick-questions h3 {
        font-size: 14px;
        margin-bottom: 8px;
        color: var(--text-light, #6b7280);
      }

      .quick-question {
        padding: 8px 12px;
        background-color: #f1f5f9;
        border-radius: 16px;
        margin-bottom: 8px;
        font-size: 13px;
        cursor: pointer;
        transition: background-color 0.2s;
        color: var(--text-dark, #1f2937);
        display: inline-block;
        max-width: 80%;
      }

      .quick-question:hover {
        background-color: #e2e8f0;
      }

      .chat-messages {
        flex: 1;
        display: flex;
        flex-direction: column;
        overflow-y: auto;
      }

      .message {
        max-width: 80%;
        padding: 10px 14px;
        margin-bottom: 10px;
        border-radius: 18px;
        font-size: 14px;
        line-height: 1.4;
      }

      .user-message {
        align-self: flex-end;
        background-color: var(--primary, #4f46e5);
        color: white;
        border-bottom-right-radius: 4px;
      }

      .bot-message {
        align-self: flex-start;
        background-color: #f1f5f9;
        color: var(--text-dark, #1f2937);
        border-bottom-left-radius: 4px;
      }

      .chat-footer {
        padding: 12px;
        border-top: 1px solid #eaeaea;
        background-color: white;
      }

      .chat-form {
        display: flex;
        align-items: center;
      }

      .chat-input {
        flex: 1;
        padding: 10px 14px;
        border: 1px solid #ddd;
        border-radius: 20px;
        font-size: 14px;
        outline: none;
        transition: border-color 0.2s;
      }

      .chat-input:focus {
        border-color: var(--primary, #4f46e5);
      }

      .chat-send {
        width: 36px;
        height: 36px;
        border-radius: 50%;
        background-color: var(--primary, #4f46e5);
        color: white;
        margin-left: 8px;
        display: flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        transition: background-color 0.2s;
        border: none;
      }

      .chat-send:hover {
        background-color: var(--primary-dark, #4338ca);
      }

      @keyframes messageIn {
        from {
          opacity: 0;
          transform: translateY(10px);
        }
        to {
          opacity: 1;
          transform: translateY(0);
        }
      }

      .message {
        animation: messageIn 0.3s ease;
      }

      @media screen and (max-width: 400px) {
        .chat-container {
          width: 100vw;
          right: -20px;
          border-radius: 12px 0 0 12px;
        }
      }
    `;

    document.head.appendChild(styles);

    setupChatEventListeners();
  }

  function setupChatEventListeners() {
    document.getElementById('chat-toggle').addEventListener('click', function() {
      document.getElementById('chat-container').classList.toggle('active');
    });

    document.getElementById('chat-close').addEventListener('click', function() {
      document.getElementById('chat-container').classList.remove('active');
    });

    document.getElementById('chat-form').addEventListener('submit', function(e) {
      e.preventDefault();
      const input = document.getElementById('chat-input');
      const message = input.value.trim();

      if (message) {
        addMessage(message, 'user');
        input.value = '';

        setTimeout(function() {
          const responses = {
            "how can i improve my stress management?": "We recommend trying mindfulness exercises, maintaining a regular sleep schedule, and using our guided relaxation tools in the Resources section. Would you like specific techniques?",
            "how do i access mental health resources?": "You can find mental health resources in the Resources tab in the navigation menu. We also have 24/7 support available through the Get Help button on your dashboard.",
            "what's the best way to prepare for exams?": "Our exam preparation plan includes spaced repetition, practice tests, and stress management techniques. Check the View Plan button under recommendations on your dashboard!",
            "how can i track my wellbeing progress?": "Your progress is tracked automatically when you complete regular surveys. Visit the My Progress tab to see detailed insights and trends in your wellbeing metrics."
          };

          let responseText = "Thanks for your message! Our admin team will respond shortly. In the meantime, you might find helpful information in the Resources section.";

          const lowerMessage = message.toLowerCase();
          for (const [question, answer] of Object.entries(responses)) {
            if (lowerMessage.includes(question.replace(/[?]/g, ''))) {
              responseText = answer;
              break;
            }
          }

          addMessage(responseText, 'bot');
        }, 1000);
      }
    });

    document.querySelectorAll('.quick-question').forEach(question => {
      question.addEventListener('click', function() {
        const questionText = this.getAttribute('data-question');
        addMessage(questionText, 'user');

        document.getElementById('chat-input').value = questionText;
        document.getElementById('chat-form').dispatchEvent(new Event('submit'));
      });
    });
  }

  function addMessage(text, sender) {
    const messagesContainer = document.getElementById('chat-messages');
    const messageElement = document.createElement('div');
    messageElement.classList.add('message');
    messageElement.classList.add(sender + '-message');
    messageElement.textContent = text;

    messagesContainer.appendChild(messageElement);
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
  }

  // Auto-initialize when DOM is loaded
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initMentiAIChat);
  } else {
    initMentiAIChat();
  }

  // Make function globally available for manual initialization if needed
  window.initMentiAIChat = initMentiAIChat;
})();