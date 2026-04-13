// src/main/terminal/terminal-manager.js — Manages PTY processes
const os = require('os');
let pty;
try { pty = require('node-pty'); } catch { pty = null; }

const terminals = new Map();
let nextId = 1;

function getDefaultShell() {
  if (os.platform() === 'win32') return 'powershell.exe';
  return process.env.SHELL || '/bin/bash';
}

function createTerminal(opts = {}, win) {
  if (!pty) {
    return { id: null, error: 'node-pty not available. Install build tools and run npm rebuild.' };
  }

  const id = nextId++;
  const shell = opts.shell || getDefaultShell();
  const cwd = opts.cwd || os.homedir();

  const proc = pty.spawn(shell, [], {
    name: 'xterm-256color',
    cols: opts.cols || 80,
    rows: opts.rows || 24,
    cwd,
    env: { ...process.env, TERM: 'xterm-256color' }
  });

  proc.onData((data) => {
    win.webContents.send('terminal:data', id, data);
  });

  proc.onExit(({ exitCode }) => {
    terminals.delete(id);
    win.webContents.send('terminal:exit', id, exitCode);
  });

  terminals.set(id, proc);
  return { id, shell, cwd };
}

function writeTerminal(id, data) {
  const proc = terminals.get(id);
  if (proc) proc.write(data);
}

function resizeTerminal(id, cols, rows) {
  const proc = terminals.get(id);
  if (proc) proc.resize(cols, rows);
}

function killTerminal(id) {
  const proc = terminals.get(id);
  if (proc) {
    proc.kill();
    terminals.delete(id);
  }
  return { success: true };
}

// Cleanup on app exit
function killAll() {
  terminals.forEach((proc) => proc.kill());
  terminals.clear();
}

process.on('exit', killAll);

module.exports = { createTerminal, writeTerminal, resizeTerminal, killTerminal };
