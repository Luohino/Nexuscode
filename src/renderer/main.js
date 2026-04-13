// src/renderer/main.js — App initialization and module wiring
import { initEventBus } from './core/event-bus.js';
import { initState } from './core/state.js';
import { applyTheme } from './core/theme.js';
import { createLayout } from './ui/layout.js';
import { createToolbar } from './ui/toolbar.js';
import { createStatusBar } from './ui/status-bar.js';
import { initSidebar } from './sidebar/sidebar.js';
import { initEditorManager } from './editor/editor-manager.js';
import { initTabManager } from './editor/tab-manager.js';
import { initChatPanel } from './chat/chat-panel.js';
import { initTerminalUI } from './terminal/terminal-ui.js';
import { initDragDrop } from './features/drag-drop.js';
import { initCommandPalette } from './ui/command-palette.js';
import { initSettingsPanel } from './ui/settings-panel.js';
import { initDiffViewer } from './editor/diff-viewer.js';
import { initInlineSuggestions } from './editor/inline-suggestions.js';

async function boot() {
  // Core systems
  initEventBus();
  initState();
  applyTheme();

  // UI shell
  createLayout();
  createToolbar();
  createStatusBar();

  // Feature modules
  initSidebar();
  initEditorManager();
  initTabManager();
  initChatPanel();
  initTerminalUI();
  initDragDrop();
  initCommandPalette();
  initSettingsPanel();
  initDiffViewer();
  initInlineSuggestions();

  // Listen for menu events from main process
  registerMenuListeners();

  console.log('[NexusCode] Ready');
}

function registerMenuListeners() {
  window.nexus.on('menu:openFolder', () => openFolder());
  window.nexus.on('menu:save', () => window.__eventBus?.emit('editor:save'));
  window.nexus.on('menu:settings', () => window.__eventBus?.emit('ui:showSettings'));
  window.nexus.on('menu:commandPalette', () => window.__eventBus?.emit('ui:showCommandPalette'));
  window.nexus.on('menu:toggleTerminal', () => window.__eventBus?.emit('terminal:toggle'));
  window.nexus.on('menu:find', () => window.__eventBus?.emit('editor:find'));
}

async function openFolder() {
  const folder = await window.nexus.fs.openFolder();
  if (folder) {
    window.__state?.set('projectRoot', folder);
    window.__eventBus?.emit('project:opened', folder);
  }
}

boot();
