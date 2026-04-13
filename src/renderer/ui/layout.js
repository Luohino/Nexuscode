// src/renderer/ui/layout.js — Main layout with resizable panels
import { getEventBus } from '../core/event-bus.js';
import { getState } from '../core/state.js';

export function createLayout() {
  const bus = getEventBus();
  const state = getState();
  const container = document.getElementById('main-container');

  // Add resizer between sidebar and editor
  const sidebarResizer = document.createElement('div');
  sidebarResizer.className = 'resizer';
  const sidebar = document.getElementById('sidebar');
  sidebar.after(sidebarResizer);

  // Add resizer for chat panel
  const chatPanel = document.getElementById('chat-panel');
  const chatResizer = document.createElement('div');
  chatResizer.className = 'resizer';
  chatPanel.before(chatResizer);
  chatResizer.classList.add('hidden');

  // Terminal resizer
  const termPanel = document.getElementById('terminal-panel');
  const termResizer = document.createElement('div');
  termResizer.className = 'resizer resizer-h';
  termPanel.before(termResizer);
  termResizer.classList.add('hidden');

  // Resize logic
  setupResizer(sidebarResizer, sidebar, 'width', 150, 500);
  setupResizer(chatResizer, chatPanel, 'width', 250, 600, true);
  setupResizer(termResizer, termPanel, 'height', 80, 500, true);

  // Toggle panels
  bus.on('sidebar:toggle', () => {
    const vis = !state.get('sidebarVisible');
    state.set('sidebarVisible', vis);
    sidebar.classList.toggle('panel-hidden', !vis);
    sidebarResizer.classList.toggle('hidden', !vis);
  });

  bus.on('chat:toggle', () => {
    const vis = !state.get('chatVisible');
    state.set('chatVisible', vis);
    chatPanel.classList.toggle('panel-hidden', !vis);
    chatPanel.classList.toggle('panel-visible', vis);
    chatResizer.classList.toggle('hidden', !vis);
  });

  bus.on('terminal:toggle', () => {
    const vis = !state.get('terminalVisible');
    state.set('terminalVisible', vis);
    termPanel.classList.toggle('panel-hidden', !vis);
    termPanel.classList.toggle('panel-visible', vis);
    termResizer.classList.toggle('hidden', !vis);
  });
}

function setupResizer(resizer, panel, prop, min, max, reverse = false) {
  let startPos, startSize;
  resizer.addEventListener('mousedown', (e) => {
    e.preventDefault();
    startPos = prop === 'width' ? e.clientX : e.clientY;
    startSize = prop === 'width' ? panel.offsetWidth : panel.offsetHeight;
    resizer.classList.add('active');

    const onMove = (e) => {
      const delta = (prop === 'width' ? e.clientX : e.clientY) - startPos;
      const newSize = startSize + (reverse ? -delta : delta);
      const clamped = Math.max(min, Math.min(max, newSize));
      panel.style[prop] = clamped + 'px';
    };

    const onUp = () => {
      resizer.classList.remove('active');
      document.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseup', onUp);
    };

    document.addEventListener('mousemove', onMove);
    document.addEventListener('mouseup', onUp);
  });
}
