// src/main/ipc-handlers.js — Central IPC registration
// Routes all renderer requests to appropriate backend modules
const { ipcMain, dialog } = require('electron');
const { readFileContent, writeFileContent, readDirectory } = require('./filesystem/file-ops');
const { scanProject } = require('./filesystem/file-scanner');
const { startWatching, stopWatching } = require('./filesystem/file-watcher');
const { startIndexing, searchIndex } = require('./indexing/index-manager');
const { processChat, cancelRequest } = require('./ai/agent-manager');
const { getProviderConfig, setProviderConfig } = require('./ai/providers/provider-manager');
const { createTerminal, resizeTerminal, writeTerminal, killTerminal } = require('./terminal/terminal-manager');

function registerIpcHandlers(win) {
  // ── Window Controls ──
  ipcMain.on('window:minimize', () => win.minimize());
  ipcMain.on('window:maximize', () => win.isMaximized() ? win.unmaximize() : win.maximize());
  ipcMain.on('window:close', () => win.close());

  // ── File System ──
  ipcMain.handle('fs:readFile', (_, filePath) => readFileContent(filePath));
  ipcMain.handle('fs:writeFile', (_, filePath, content) => writeFileContent(filePath, content));
  ipcMain.handle('fs:readDir', (_, dirPath) => readDirectory(dirPath));
  ipcMain.handle('fs:scanProject', (_, rootPath) => scanProject(rootPath));

  ipcMain.handle('fs:openFolder', async () => {
    const result = await dialog.showOpenDialog(win, { properties: ['openDirectory'] });
    return result.canceled ? null : result.filePaths[0];
  });

  // ── File Watcher ──
  ipcMain.handle('fs:watchStart', (_, rootPath) => startWatching(rootPath, win));
  ipcMain.handle('fs:watchStop', () => stopWatching());

  // ── Indexing ──
  ipcMain.handle('index:start', (_, rootPath) => startIndexing(rootPath, win));
  ipcMain.handle('index:search', (_, query) => searchIndex(query));

  // ── AI ──
  ipcMain.handle('ai:chat', (_, messages, opts) => processChat(messages, opts, win));
  ipcMain.handle('ai:cancel', () => cancelRequest());
  ipcMain.handle('ai:getConfig', () => getProviderConfig());
  ipcMain.handle('ai:setConfig', (_, config) => setProviderConfig(config));

  // ── Terminal ──
  ipcMain.handle('terminal:create', (_, opts) => createTerminal(opts, win));
  ipcMain.on('terminal:write', (_, id, data) => writeTerminal(id, data));
  ipcMain.on('terminal:resize', (_, id, cols, rows) => resizeTerminal(id, cols, rows));
  ipcMain.handle('terminal:kill', (_, id) => killTerminal(id));
}

module.exports = { registerIpcHandlers };
