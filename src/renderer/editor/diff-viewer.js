// src/renderer/editor/diff-viewer.js — Show diff before applying AI edits
import { getEventBus } from '../core/event-bus.js';
import { showModal } from '../ui/modal.js';
import * as monaco from 'monaco-editor';

export function initDiffViewer() {
  const bus = getEventBus();

  bus.on('ai:showDiff', ({ filePath, original, modified }) => {
    showDiffModal(filePath, original, modified, bus);
  });
}

function showDiffModal(filePath, original, modified, bus) {
  const fileName = filePath.split(/[\\/]/).pop();

  const modal = showModal({
    title: `Review Changes — ${fileName}`,
    content: '<div id="diff-container" style="height:400px;width:100%;"></div>',
    buttons: [
      {
        label: 'Apply Changes',
        primary: true,
        closeOnClick: false,
        onClick: async () => {
          await window.nexus.fs.writeFile(filePath, modified);
          bus.emit('file:open', filePath); // Reload
          modal.close();
        }
      },
      { label: 'Cancel' }
    ]
  });

  // Create diff editor after modal renders
  setTimeout(() => {
    const container = document.getElementById('diff-container');
    if (!container) return;

    const originalModel = monaco.editor.createModel(original, 'text/plain');
    const modifiedModel = monaco.editor.createModel(modified, 'text/plain');

    const diffEditor = monaco.editor.createDiffEditor(container, {
      theme: 'vs-dark',
      readOnly: true,
      automaticLayout: true,
      fontFamily: "'JetBrains Mono', monospace",
      fontSize: 13,
      minimap: { enabled: false },
      renderSideBySide: true
    });

    diffEditor.setModel({ original: originalModel, modified: modifiedModel });
  }, 100);
}
