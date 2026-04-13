// src/renderer/editor/inline-suggestions.js — AI inline completion overlay
import { getEventBus } from '../core/event-bus.js';
import { getEditor } from './editor-manager.js';

let ghostDecoration = [];

export function initInlineSuggestions() {
  const bus = getEventBus();

  // Trigger suggestion on Ctrl+Space or after typing pause
  bus.on('editor:requestSuggestion', async () => {
    const editor = getEditor();
    if (!editor) return;

    const position = editor.getPosition();
    const model = editor.getModel();
    if (!position || !model) return;

    // Get surrounding context (10 lines before, current line)
    const startLine = Math.max(1, position.lineNumber - 10);
    const context = model.getValueInRange({
      startLineNumber: startLine, startColumn: 1,
      endLineNumber: position.lineNumber, endColumn: position.column
    });

    try {
      bus.emit('ai:inlineStart');
      const result = await window.nexus.ai.chat([
        { role: 'system', content: 'Complete the following code. Return ONLY the completion, no explanation.' },
        { role: 'user', content: context }
      ], { mode: 'fast', useContext: false });

      if (result) showGhostText(editor, position, result);
    } catch (err) {
      console.error('[Inline]', err);
    }
  });

  // Accept suggestion with Tab
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Tab' && ghostDecoration.length > 0) {
      e.preventDefault();
      acceptSuggestion();
    }
    if (e.key === 'Escape') clearGhost();
  });
}

function showGhostText(editor, position, text) {
  clearGhost();
  ghostDecoration = editor.deltaDecorations([], [{
    range: {
      startLineNumber: position.lineNumber,
      startColumn: position.column,
      endLineNumber: position.lineNumber,
      endColumn: position.column
    },
    options: {
      after: {
        content: text.substring(0, 100),
        inlineClassName: 'ghost-suggestion'
      }
    }
  }]);
  // Store pending text
  editor.__pendingSuggestion = text;
}

function acceptSuggestion() {
  const editor = getEditor();
  if (!editor || !editor.__pendingSuggestion) return;

  const position = editor.getPosition();
  editor.executeEdits('inline-suggestion', [{
    range: {
      startLineNumber: position.lineNumber, startColumn: position.column,
      endLineNumber: position.lineNumber, endColumn: position.column
    },
    text: editor.__pendingSuggestion
  }]);

  clearGhost();
}

function clearGhost() {
  const editor = getEditor();
  if (editor && ghostDecoration.length > 0) {
    ghostDecoration = editor.deltaDecorations(ghostDecoration, []);
    editor.__pendingSuggestion = null;
  }
}
