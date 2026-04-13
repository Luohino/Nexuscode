// src/renderer/ui/status-bar.js — Bottom status bar
import { getEventBus } from '../core/event-bus.js';
import { getState } from '../core/state.js';

export function createStatusBar() {
  const bus = getEventBus();
  const state = getState();
  const bar = document.getElementById('status-bar');

  bar.innerHTML = `
    <div class="status-left">
      <span class="status-item" id="status-branch">⎇ main</span>
      <span class="status-item" id="status-index">●</span>
    </div>
    <div class="status-right">
      <span class="status-item" id="status-cursor">Ln 1, Col 1</span>
      <span class="status-item" id="status-lang">Plain Text</span>
      <span class="status-item" id="status-encoding">UTF-8</span>
      <span class="status-item clickable" id="status-ai">◉ AI Ready</span>
    </div>
  `;

  // Update cursor position
  bus.on('editor:cursorChanged', ({ line, col }) => {
    document.getElementById('status-cursor').textContent = `Ln ${line}, Col ${col}`;
  });

  // Update language
  bus.on('editor:languageChanged', (lang) => {
    document.getElementById('status-lang').textContent = lang;
  });

  // Update AI status
  state.watch('aiStatus', (status) => {
    const el = document.getElementById('status-ai');
    const labels = { idle: '◉ AI Ready', busy: '◉ AI Thinking...', error: '○ AI Error' };
    el.textContent = labels[status] || labels.idle;
    el.style.color = status === 'busy' ? 'var(--warning)' :
                     status === 'error' ? 'var(--error)' : 'var(--success)';
  });

  // Update indexing status
  bus.on('index:progress', ({ percent }) => {
    document.getElementById('status-index').textContent = `Indexing ${percent}%`;
  });
  bus.on('index:complete', ({ totalChunks }) => {
    document.getElementById('status-index').textContent = `${totalChunks} chunks indexed`;
  });

  // Click AI status to toggle chat
  document.getElementById('status-ai').onclick = () => bus.emit('chat:toggle');
}
