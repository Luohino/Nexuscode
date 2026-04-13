// src/renderer/chat/chat-panel.js — Chat container with AI streaming
import { getEventBus } from '../core/event-bus.js';
import { getState } from '../core/state.js';
import { createMessageEl } from './chat-message.js';
import { createChatInput } from './chat-input.js';

const messages = []; // { role, content, timestamp }

export function initChatPanel() {
  const bus = getEventBus();
  const state = getState();
  const panel = document.getElementById('chat-panel');

  panel.innerHTML = `
    <div class="chat-header">
      <div class="chat-title">
        <span class="status-dot" id="chat-status-dot"></span>
        <span>NexusCode AI</span>
      </div>
      <button class="toolbar-btn" id="chat-close-btn">✕</button>
    </div>
    <div class="chat-messages" id="chat-messages"></div>
    <div class="chat-input-area" id="chat-input-area"></div>
  `;

  createChatInput(document.getElementById('chat-input-area'));

  document.getElementById('chat-close-btn').onclick = () => bus.emit('chat:toggle');

  // Send handler
  bus.on('chat:send', async (text) => {
    addMessage('user', text);
    renderMessages();

    state.set('aiStatus', 'busy');
    document.getElementById('chat-status-dot')?.classList.add('busy');

    // Add assistant placeholder
    const assistantMsg = addMessage('assistant', '');
    renderMessages();

    // Get active file context
    const activeFile = state.get('activeFile');
    let activeFileData = null;
    if (activeFile) {
      try { activeFileData = await window.nexus.fs.readFile(activeFile); }
      catch {}
    }

    const chatMessages = messages.filter(m => m.content).map(m => ({
      role: m.role, content: m.content
    }));

    // Stream response
    let fullResponse = '';

    window.nexus.on('ai:token', (token) => {
      fullResponse += token;
      assistantMsg.content = fullResponse;
      updateLastMessage(fullResponse);
    });

    window.nexus.on('ai:done', (text) => {
      assistantMsg.content = text || fullResponse;
      state.set('aiStatus', 'idle');
      document.getElementById('chat-status-dot')?.classList.remove('busy');
      renderMessages();
    });

    window.nexus.on('ai:error', (error) => {
      assistantMsg.content = `⚠ Error: ${error}`;
      state.set('aiStatus', 'error');
      document.getElementById('chat-status-dot')?.classList.remove('busy');
      renderMessages();
    });

    try {
      await window.nexus.ai.chat(chatMessages, {
        activeFile: activeFileData,
        mode: 'auto'
      });
    } catch (err) {
      assistantMsg.content = `⚠ ${err.message}`;
      state.set('aiStatus', 'error');
      renderMessages();
    }
  });
}

function addMessage(role, content) {
  const msg = { role, content, timestamp: Date.now() };
  messages.push(msg);
  return msg;
}

function renderMessages() {
  const container = document.getElementById('chat-messages');
  if (!container) return;
  container.innerHTML = messages.map(m => createMessageEl(m)).join('');
  container.scrollTop = container.scrollHeight;
}

function updateLastMessage(content) {
  const container = document.getElementById('chat-messages');
  if (!container) return;
  const lastEl = container.lastElementChild;
  if (lastEl) {
    lastEl.querySelector('.msg-content').innerHTML = formatMarkdown(content);
    container.scrollTop = container.scrollHeight;
  }
}

function formatMarkdown(text) {
  // Basic markdown: code blocks, inline code, bold
  return text
    .replace(/```(\w*)\n([\s\S]*?)```/g, '<pre><code>$2</code></pre>')
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\n/g, '<br>');
}
