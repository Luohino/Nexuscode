// src/renderer/editor/tab-manager.js — Multi-tab support
import { getEventBus } from '../core/event-bus.js';
import { getState } from '../core/state.js';

const openTabs = []; // { path, name, modified }

export function initTabManager() {
  const bus = getEventBus();
  const state = getState();
  const tabBar = document.getElementById('tab-bar');

  bus.on('file:open', (filePath) => {
    const name = filePath.split(/[\\/]/).pop();
    addTab(filePath, name);
    renderTabs(tabBar, bus);
  });

  bus.on('editor:saved', (filePath) => {
    const tab = openTabs.find(t => t.path === filePath);
    if (tab) { tab.modified = false; renderTabs(tabBar, bus); }
  });

  // Tab click handler (delegated)
  tabBar.addEventListener('click', (e) => {
    const tabEl = e.target.closest('.tab');
    if (!tabEl) return;

    if (e.target.closest('.tab-close')) {
      closeTab(tabEl.dataset.path, tabBar, bus);
    } else {
      activateTab(tabEl.dataset.path, bus);
      renderTabs(tabBar, bus);
    }
  });

  // Middle-click to close
  tabBar.addEventListener('auxclick', (e) => {
    if (e.button === 1) {
      const tabEl = e.target.closest('.tab');
      if (tabEl) closeTab(tabEl.dataset.path, tabBar, bus);
    }
  });
}

function addTab(path, name) {
  const exists = openTabs.find(t => t.path === path);
  if (exists) {
    // Just activate it
    openTabs.forEach(t => t.active = false);
    exists.active = true;
    return;
  }

  openTabs.forEach(t => t.active = false);
  openTabs.push({ path, name, active: true, modified: false });
  getState().set('openFiles', openTabs.map(t => t.path));
}

function closeTab(path, tabBar, bus) {
  const idx = openTabs.findIndex(t => t.path === path);
  if (idx === -1) return;

  openTabs.splice(idx, 1);

  if (openTabs.length > 0) {
    const next = openTabs[Math.min(idx, openTabs.length - 1)];
    next.active = true;
    bus.emit('file:open', next.path);
  } else {
    getState().set('activeFile', null);
    document.getElementById('editor-container').innerHTML = `
      <div class="editor-welcome">
        <h1>NexusCode</h1>
        <p>No files open</p>
      </div>`;
  }

  getState().set('openFiles', openTabs.map(t => t.path));
  renderTabs(tabBar, bus);
}

function activateTab(path, bus) {
  openTabs.forEach(t => t.active = (t.path === path));
  bus.emit('file:open', path);
}

function renderTabs(tabBar, bus) {
  tabBar.innerHTML = openTabs.map(tab => `
    <div class="tab ${tab.active ? 'active' : ''}" data-path="${tab.path}">
      ${tab.modified ? '<span class="tab-dot"></span>' : ''}
      <span class="tab-name">${tab.name}</span>
      <span class="tab-close">×</span>
    </div>
  `).join('');
}
