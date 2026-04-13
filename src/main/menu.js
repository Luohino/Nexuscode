// src/main/menu.js — Application menu
const { Menu } = require('electron');

function createMenu(win) {
  const template = [
    {
      label: 'File',
      submenu: [
        { label: 'Open Folder...', accelerator: 'CmdOrCtrl+O',
          click: () => win.webContents.send('menu:openFolder') },
        { label: 'Save', accelerator: 'CmdOrCtrl+S',
          click: () => win.webContents.send('menu:save') },
        { type: 'separator' },
        { label: 'Settings', accelerator: 'CmdOrCtrl+,',
          click: () => win.webContents.send('menu:settings') },
        { type: 'separator' },
        { role: 'quit' }
      ]
    },
    {
      label: 'Edit',
      submenu: [
        { role: 'undo' }, { role: 'redo' }, { type: 'separator' },
        { role: 'cut' }, { role: 'copy' }, { role: 'paste' },
        { type: 'separator' },
        { label: 'Find', accelerator: 'CmdOrCtrl+F',
          click: () => win.webContents.send('menu:find') }
      ]
    },
    {
      label: 'View',
      submenu: [
        { label: 'Command Palette', accelerator: 'CmdOrCtrl+Shift+P',
          click: () => win.webContents.send('menu:commandPalette') },
        { label: 'Toggle Terminal', accelerator: 'CmdOrCtrl+`',
          click: () => win.webContents.send('menu:toggleTerminal') },
        { type: 'separator' },
        { role: 'toggleDevTools' },
        { role: 'togglefullscreen' }
      ]
    }
  ];

  Menu.setApplicationMenu(Menu.buildFromTemplate(template));
}

module.exports = { createMenu };
