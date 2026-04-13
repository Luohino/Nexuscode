// src/preload/preload.js — Secure context bridge
// Exposes controlled API surface from main process to renderer
const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('nexus', {
  // ── Window Controls ──
  window: {
    minimize: () => ipcRenderer.send('window:minimize'),
    maximize: () => ipcRenderer.send('window:maximize'),
    close: () => ipcRenderer.send('window:close')
  },

  // ── File System ──
  fs: {
    readFile: (path) => ipcRenderer.invoke('fs:readFile', path),
    writeFile: (path, content) => ipcRenderer.invoke('fs:writeFile', path, content),
    readDir: (path) => ipcRenderer.invoke('fs:readDir', path),
    scanProject: (path) => ipcRenderer.invoke('fs:scanProject', path),
    openFolder: () => ipcRenderer.invoke('fs:openFolder'),
    watchStart: (path) => ipcRenderer.invoke('fs:watchStart', path),
    watchStop: () => ipcRenderer.invoke('fs:watchStop')
  },

  // ── Indexing ──
  index: {
    start: (path) => ipcRenderer.invoke('index:start', path),
    search: (query) => ipcRenderer.invoke('index:search', query)
  },

  // ── AI ──
  ai: {
    chat: (messages, opts) => ipcRenderer.invoke('ai:chat', messages, opts),
    cancel: () => ipcRenderer.invoke('ai:cancel'),
    getConfig: () => ipcRenderer.invoke('ai:getConfig'),
    setConfig: (config) => ipcRenderer.invoke('ai:setConfig', config)
  },

  // ── Terminal ──
  terminal: {
    create: (opts) => ipcRenderer.invoke('terminal:create', opts),
    write: (id, data) => ipcRenderer.send('terminal:write', id, data),
    resize: (id, cols, rows) => ipcRenderer.send('terminal:resize', id, cols, rows),
    kill: (id) => ipcRenderer.invoke('terminal:kill', id)
  },

  // ── Event Listeners (main → renderer) ──
  on: (channel, callback) => {
    const allowed = [
      'menu:openFolder', 'menu:save', 'menu:settings', 'menu:find',
      'menu:commandPalette', 'menu:toggleTerminal',
      'fs:fileChanged', 'index:progress', 'index:complete',
      'ai:token', 'ai:done', 'ai:error',
      'terminal:data'
    ];
    if (allowed.includes(channel)) {
      const listener = (_, ...args) => callback(...args);
      ipcRenderer.on(channel, listener);
      return () => ipcRenderer.removeListener(channel, listener);
    }
  },

  removeAllListeners: (channel) => ipcRenderer.removeAllListeners(channel)
});
