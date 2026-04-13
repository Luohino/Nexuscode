// src/main/filesystem/file-watcher.js — Debounced file change detection
const fs = require('fs');
const path = require('path');

let watcher = null;
const DEBOUNCE_MS = 300;
const pendingChanges = new Map();

function startWatching(rootPath, win) {
  stopWatching(); // Kill any existing watcher

  try {
    watcher = fs.watch(rootPath, { recursive: true }, (eventType, filename) => {
      if (!filename) return;

      // Skip noise
      const base = path.basename(filename);
      if (base.startsWith('.') || filename.includes('node_modules')) return;

      // Debounce: batch rapid changes
      const key = filename;
      if (pendingChanges.has(key)) clearTimeout(pendingChanges.get(key));

      pendingChanges.set(key, setTimeout(() => {
        pendingChanges.delete(key);
        const fullPath = path.join(rootPath, filename);
        win.webContents.send('fs:fileChanged', {
          type: eventType,
          path: fullPath,
          relPath: filename,
          timestamp: Date.now()
        });
      }, DEBOUNCE_MS));
    });

    return { success: true };
  } catch (err) {
    return { success: false, error: err.message };
  }
}

function stopWatching() {
  if (watcher) {
    watcher.close();
    watcher = null;
  }
  pendingChanges.forEach(timer => clearTimeout(timer));
  pendingChanges.clear();
}

module.exports = { startWatching, stopWatching };
