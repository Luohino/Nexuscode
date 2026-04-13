// src/renderer/chat/chat-message.js — Individual message component

export function createMessageEl(message) {
  const roleClass = message.role === 'user' ? 'user' : 'assistant';
  const icon = message.role === 'user' ? '👤' : '✨';
  const label = message.role === 'user' ? 'You' : 'NexusCode AI';
  const time = formatTime(message.timestamp);

  return `
    <div class="chat-msg ${roleClass} animate-fade">
      <div style="display:flex;align-items:center;gap:6px;margin-bottom:6px;">
        <span style="font-size:14px">${icon}</span>
        <span style="font-size:11px;font-weight:600;color:var(--text-secondary)">${label}</span>
        <span style="font-size:10px;color:var(--text-muted);margin-left:auto">${time}</span>
      </div>
      <div class="msg-content">${formatContent(message.content)}</div>
    </div>
  `;
}

function formatContent(text) {
  if (!text) return '<span class="animate-pulse" style="color:var(--text-muted)">Thinking...</span>';

  // Basic markdown rendering
  return text
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/```(\w*)\n([\s\S]*?)```/g, (_, lang, code) =>
      `<pre><code>${code.trim()}</code></pre>`)
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.+?)\*/g, '<em>$1</em>')
    .replace(/\n/g, '<br>');
}

function formatTime(ts) {
  if (!ts) return '';
  const d = new Date(ts);
  return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}
