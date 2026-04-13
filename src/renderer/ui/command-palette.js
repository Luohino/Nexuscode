// src/renderer/ui/command-palette.js — Ctrl+Shift+P command palette
import { getEventBus } from '../core/event-bus.js';

const COMMANDS = [
  { name: 'Open Folder', shortcut: 'Ctrl+O', action: 'project:open' },
  { name: 'Save File', shortcut: 'Ctrl+S', action: 'editor:save' },
  { name: 'Toggle Sidebar', shortcut: 'Ctrl+B', action: 'sidebar:toggle' },
  { name: 'Toggle Chat', shortcut: 'Ctrl+L', action: 'chat:toggle' },
  { name: 'Toggle Terminal', shortcut: 'Ctrl+`', action: 'terminal:toggle' },
  { name: 'Settings', shortcut: 'Ctrl+,', action: 'ui:showSettings' },
  { name: 'Find in Files', shortcut: 'Ctrl+Shift+F', action: 'search:global' },
  { name: 'Quick Open File', shortcut: 'Ctrl+P', action: 'search:files' },
  { name: 'AI: Chat', shortcut: '', action: 'chat:toggle' },
  { name: 'AI: Analyze Current File', shortcut: '', action: 'ai:analyzeFile' },
];

let isOpen = false;

export function initCommandPalette() {
  const bus = getEventBus();
  bus.on('ui:showCommandPalette', () => toggle());

  // Keyboard shortcut
  document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key === 'P') {
      e.preventDefault();
      toggle();
    }
    if (e.key === 'Escape' && isOpen) close();
  });
}

function toggle() {
  isOpen ? close() : open();
}

function open() {
  isOpen = true;
  const overlay = document.getElementById('command-palette-overlay');
  overlay.classList.remove('hidden');

  overlay.innerHTML = `
    <div class="command-palette">
      <input class="command-input" placeholder="Type a command..." autofocus>
      <div class="command-list">${renderItems(COMMANDS)}</div>
    </div>
  `;

  const input = overlay.querySelector('.command-input');
  input.focus();
  input.addEventListener('input', () => {
    const q = input.value.toLowerCase();
    const filtered = COMMANDS.filter(c => c.name.toLowerCase().includes(q));
    overlay.querySelector('.command-list').innerHTML = renderItems(filtered);
    bindClicks(overlay);
  });

  overlay.addEventListener('click', (e) => { if (e.target === overlay) close(); });
  bindClicks(overlay);
}

function renderItems(items) {
  return items.map((c, i) =>
    `<div class="command-item" data-action="${c.action}">
      <span>${c.name}</span>
      ${c.shortcut ? `<span class="shortcut">${c.shortcut}</span>` : ''}
    </div>`
  ).join('');
}

function bindClicks(overlay) {
  overlay.querySelectorAll('.command-item').forEach(el => {
    el.onclick = () => {
      const action = el.dataset.action;
      if (action === 'project:open') {
        window.nexus.fs.openFolder().then(f => {
          if (f) { window.__state?.set('projectRoot', f); window.__eventBus?.emit('project:opened', f); }
        });
      } else {
        window.__eventBus?.emit(action);
      }
      close();
    };
  });
}

function close() {
  isOpen = false;
  const overlay = document.getElementById('command-palette-overlay');
  overlay.classList.add('hidden');
  overlay.innerHTML = '';
}
