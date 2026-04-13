// src/renderer/ui/toolbar.js — Top titlebar toolbar
import { getEventBus } from '../core/event-bus.js';
import { getState } from '../core/state.js';

export function createToolbar() {
  const bus = getEventBus();
  const state = getState();
  const titlebar = document.getElementById('titlebar');

  titlebar.innerHTML = `
    <div class="toolbar-left">
      <button class="toolbar-btn" id="btn-sidebar" title="Toggle Sidebar">☰</button>
      <button class="toolbar-btn" id="btn-open" title="Open Folder">📂</button>
    </div>
    <div class="toolbar-center">
      <span class="toolbar-title" id="project-title">NexusCode</span>
    </div>
    <div class="toolbar-right">
      <button class="toolbar-btn" id="btn-search" title="Search">🔍</button>
      <button class="toolbar-btn" id="btn-chat" title="AI Chat">💬</button>
      <button class="toolbar-btn" id="btn-terminal" title="Terminal">⌨</button>
      <button class="toolbar-btn" id="btn-settings" title="Settings">⚙</button>
      <div class="window-controls">
        <button class="window-btn" id="btn-minimize">─</button>
        <button class="window-btn" id="btn-maximize">□</button>
        <button class="window-btn close" id="btn-close">✕</button>
      </div>
    </div>
  `;

  // Window controls
  document.getElementById('btn-minimize').onclick = () => window.nexus.window.minimize();
  document.getElementById('btn-maximize').onclick = () => window.nexus.window.maximize();
  document.getElementById('btn-close').onclick = () => window.nexus.window.close();

  // Toolbar buttons
  document.getElementById('btn-sidebar').onclick = () => bus.emit('sidebar:toggle');
  document.getElementById('btn-open').onclick = () => openFolder(bus, state);
  document.getElementById('btn-search').onclick = () => bus.emit('ui:showCommandPalette');
  document.getElementById('btn-chat').onclick = () => bus.emit('chat:toggle');
  document.getElementById('btn-terminal').onclick = () => bus.emit('terminal:toggle');
  document.getElementById('btn-settings').onclick = () => bus.emit('ui:showSettings');

  // Update title when project opens
  state.watch('projectRoot', (root) => {
    const name = root ? root.split(/[\\/]/).pop() : 'NexusCode';
    document.getElementById('project-title').textContent = name;
  });
}

async function openFolder(bus, state) {
  const folder = await window.nexus.fs.openFolder();
  if (folder) {
    state.set('projectRoot', folder);
    bus.emit('project:opened', folder);
  }
}
