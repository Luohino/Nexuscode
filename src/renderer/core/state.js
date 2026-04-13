// src/renderer/core/state.js — Lightweight reactive state manager
class StateManager {
  constructor() {
    this.data = {};
    this.watchers = {};
  }

  get(key) {
    return this.data[key];
  }

  set(key, value) {
    const old = this.data[key];
    this.data[key] = value;
    // Notify watchers
    if (this.watchers[key]) {
      for (const watcher of this.watchers[key]) {
        try { watcher(value, old); } catch (e) { console.error('[State]', e); }
      }
    }
  }

  watch(key, handler) {
    if (!this.watchers[key]) this.watchers[key] = [];
    this.watchers[key].push(handler);
    return () => {
      this.watchers[key] = this.watchers[key].filter(h => h !== handler);
    };
  }

  // Batch update multiple keys
  merge(obj) {
    for (const [key, value] of Object.entries(obj)) {
      this.set(key, value);
    }
  }

  toJSON() {
    return { ...this.data };
  }
}

export function initState() {
  window.__state = new StateManager();
  // Default state
  window.__state.merge({
    projectRoot: null,
    activeFile: null,
    openFiles: [],
    sidebarVisible: true,
    chatVisible: false,
    terminalVisible: false,
    indexing: false,
    aiStatus: 'idle'
  });
}

export function getState() {
  return window.__state;
}
