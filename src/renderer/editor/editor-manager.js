// src/renderer/editor/editor-manager.js — Monaco Editor initialization
import { getEventBus } from '../core/event-bus.js';
import { getState } from '../core/state.js';
import * as monaco from 'monaco-editor';

let editorInstance = null;

// Configure Monaco workers
self.MonacoEnvironment = {
  getWorker(_, label) {
    if (label === 'json') return new Worker(new URL('monaco-editor/esm/vs/language/json/json.worker.js', import.meta.url), { type: 'module' });
    if (label === 'css' || label === 'scss' || label === 'less') return new Worker(new URL('monaco-editor/esm/vs/language/css/css.worker.js', import.meta.url), { type: 'module' });
    if (label === 'html' || label === 'handlebars') return new Worker(new URL('monaco-editor/esm/vs/language/html/html.worker.js', import.meta.url), { type: 'module' });
    if (label === 'typescript' || label === 'javascript') return new Worker(new URL('monaco-editor/esm/vs/language/typescript/ts.worker.js', import.meta.url), { type: 'module' });
    return new Worker(new URL('monaco-editor/esm/vs/editor/editor.worker.js', import.meta.url), { type: 'module' });
  }
};

export function initEditorManager() {
  const bus = getEventBus();
  const container = document.getElementById('editor-container');

  // Show welcome screen
  showWelcome(container);

  // Open file handler
  bus.on('file:open', async (filePath) => {
    const data = await window.nexus.fs.readFile(filePath);
    openInEditor(container, data);
  });

  // Save handler
  bus.on('editor:save', async () => {
    if (!editorInstance) return;
    const state = getState();
    const file = state.get('activeFile');
    if (file) {
      await window.nexus.fs.writeFile(file, editorInstance.getValue());
      bus.emit('editor:saved', file);
    }
  });

  // Ctrl+S
  document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 's') {
      e.preventDefault();
      bus.emit('editor:save');
    }
  });
}

function openInEditor(container, fileData) {
  const bus = getEventBus();
  const state = getState();

  container.innerHTML = ''; // Clear welcome
  state.set('activeFile', fileData.path);

  const lang = detectLanguage(fileData.name);
  bus.emit('editor:languageChanged', lang);

  if (editorInstance) {
    editorInstance.setValue(fileData.content);
    monaco.editor.setModelLanguage(editorInstance.getModel(), lang);
  } else {
    editorInstance = monaco.editor.create(container, {
      value: fileData.content,
      language: lang,
      theme: 'vs-dark',
      fontFamily: "'JetBrains Mono', 'Fira Code', monospace",
      fontSize: 14,
      lineHeight: 22,
      minimap: { enabled: true, scale: 1 },
      smoothScrolling: true,
      cursorBlinking: 'smooth',
      cursorSmoothCaretAnimation: 'on',
      renderWhitespace: 'selection',
      bracketPairColorization: { enabled: true },
      padding: { top: 8 },
      automaticLayout: true
    });

    // Track cursor position
    editorInstance.onDidChangeCursorPosition((e) => {
      bus.emit('editor:cursorChanged', { line: e.position.lineNumber, col: e.position.column });
    });
  }
}

function showWelcome(container) {
  container.innerHTML = `
    <div class="editor-welcome">
      <h1>NexusCode</h1>
      <p>Open a folder to get started</p>
      <p><kbd>Ctrl+O</kbd> Open Folder &nbsp; <kbd>Ctrl+Shift+P</kbd> Commands &nbsp; <kbd>Ctrl+L</kbd> AI Chat</p>
    </div>
  `;
}

function detectLanguage(filename) {
  const ext = filename.split('.').pop()?.toLowerCase();
  const map = {
    js: 'javascript', mjs: 'javascript', cjs: 'javascript', jsx: 'javascript',
    ts: 'typescript', tsx: 'typescript',
    py: 'python', rb: 'ruby', java: 'java',
    c: 'c', cpp: 'cpp', h: 'c', hpp: 'cpp',
    go: 'go', rs: 'rust', php: 'php', swift: 'swift',
    html: 'html', htm: 'html', css: 'css', scss: 'scss',
    json: 'json', xml: 'xml', yaml: 'yaml', yml: 'yaml',
    md: 'markdown', sh: 'shell', bat: 'bat', ps1: 'powershell',
    sql: 'sql', graphql: 'graphql', toml: 'ini'
  };
  return map[ext] || 'plaintext';
}

export function getEditor() { return editorInstance; }
