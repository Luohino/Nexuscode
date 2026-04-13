// src/renderer/chat/chat-input.js — Chat input with file/image attachment
import { getEventBus } from '../core/event-bus.js';

export function createChatInput(container) {
  const bus = getEventBus();

  container.innerHTML = `
    <div class="chat-input-wrap">
      <textarea class="chat-textarea" id="chat-textarea"
        placeholder="Ask about your code... (Enter to send, Shift+Enter for newline)"
        rows="1"></textarea>
      <button class="chat-send-btn" id="chat-send-btn" title="Send">▶</button>
    </div>
  `;

  const textarea = document.getElementById('chat-textarea');
  const sendBtn = document.getElementById('chat-send-btn');

  // Auto-resize textarea
  textarea.addEventListener('input', () => {
    textarea.style.height = 'auto';
    textarea.style.height = Math.min(textarea.scrollHeight, 120) + 'px';
  });

  // Send on Enter (not Shift+Enter)
  textarea.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      send();
    }
  });

  sendBtn.addEventListener('click', send);

  // Ctrl+L to focus chat
  bus.on('chat:toggle', () => {
    setTimeout(() => textarea.focus(), 100);
  });

  function send() {
    const text = textarea.value.trim();
    if (!text) return;
    textarea.value = '';
    textarea.style.height = 'auto';
    bus.emit('chat:send', text);
  }
}
