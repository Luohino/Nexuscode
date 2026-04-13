// src/renderer/terminal/terminal-ui.js — xterm.js frontend integration
import { getEventBus } from '../core/event-bus.js';
import { getState } from '../core/state.js';

let terminal = null;
let terminalId = null;
let fitAddon = null;

export async function initTerminalUI() {
  const bus = getEventBus();

  bus.on('terminal:toggle', async () => {
    const state = getState();
    const vis = state.get('terminalVisible');
    if (vis && !terminal) {
      await createTerminalInstance();
    }
  });
}

async function createTerminalInstance() {
  // Dynamic imports to avoid loading xterm when not needed
  const { Terminal } = await import('@xterm/xterm');
  const { FitAddon } = await import('@xterm/addon-fit');

  // Load xterm CSS
  if (!document.getElementById('xterm-css')) {
    const link = document.createElement('link');
    link.id = 'xterm-css';
    link.rel = 'stylesheet';
    link.href = 'node_modules/@xterm/xterm/css/xterm.css';
    document.head.appendChild(link);
  }

  const container = document.getElementById('terminal-panel');
  container.innerHTML = `
    <div class="terminal-header">
      <div class="terminal-tabs">
        <div class="terminal-tab active">Terminal</div>
      </div>
      <div class="terminal-actions">
        <button class="toolbar-btn" id="term-new" title="New Terminal">+</button>
        <button class="toolbar-btn" id="term-close" title="Close">✕</button>
      </div>
    </div>
    <div class="terminal-container" id="terminal-xterm"></div>
  `;

  terminal = new Terminal({
    fontFamily: "'JetBrains Mono', 'Fira Code', monospace",
    fontSize: 13,
    lineHeight: 1.4,
    theme: {
      background: '#0d1117',
      foreground: '#e6edf3',
      cursor: '#7c3aed',
      cursorAccent: '#0d1117',
      selectionBackground: 'rgba(124,58,237,0.3)',
      black: '#0d1117', red: '#f85149', green: '#3fb950',
      yellow: '#d29922', blue: '#58a6ff', magenta: '#bc8cff',
      cyan: '#76e3ea', white: '#e6edf3'
    },
    cursorBlink: true,
    allowProposedApi: true
  });

  fitAddon = new FitAddon();
  terminal.loadAddon(fitAddon);

  const xtermEl = document.getElementById('terminal-xterm');
  terminal.open(xtermEl);
  fitAddon.fit();

  // Spawn PTY in main process
  const cwd = getState().get('projectRoot') || undefined;
  const result = await window.nexus.terminal.create({ cwd });

  if (result.error) {
    terminal.writeln(`\x1b[31m${result.error}\x1b[0m`);
    return;
  }

  terminalId = result.id;

  // Send input to PTY
  terminal.onData((data) => {
    window.nexus.terminal.write(terminalId, data);
  });

  // Receive output from PTY
  window.nexus.on('terminal:data', (id, data) => {
    if (id === terminalId) terminal.write(data);
  });

  // Resize handler
  const resizeObserver = new ResizeObserver(() => {
    if (fitAddon) {
      fitAddon.fit();
      if (terminalId) {
        window.nexus.terminal.resize(terminalId, terminal.cols, terminal.rows);
      }
    }
  });
  resizeObserver.observe(xtermEl);

  // Close button
  document.getElementById('term-close').onclick = () => {
    getEventBus().emit('terminal:toggle');
  };
}
