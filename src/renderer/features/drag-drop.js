// src/renderer/features/drag-drop.js — Global drag-and-drop handler
import { getEventBus } from '../core/event-bus.js';
import { analyzeImage } from './image-analyzer.js';

export function initDragDrop() {
  const bus = getEventBus();
  const app = document.getElementById('app');

  // Prevent default drag behavior
  ['dragenter', 'dragover', 'dragleave', 'drop'].forEach(evt => {
    app.addEventListener(evt, (e) => {
      e.preventDefault();
      e.stopPropagation();
    });
  });

  // Visual feedback
  let overlay = null;
  app.addEventListener('dragenter', () => showOverlay());
  app.addEventListener('dragleave', (e) => {
    if (!e.relatedTarget || e.relatedTarget === document.documentElement) hideOverlay();
  });

  app.addEventListener('drop', async (e) => {
    hideOverlay();
    const files = e.dataTransfer?.files;
    if (!files || files.length === 0) return;

    for (const file of files) {
      if (isImage(file)) {
        // Convert to base64 and analyze
        const base64 = await fileToBase64(file);
        bus.emit('chat:toggle'); // Open chat if closed
        setTimeout(() => bus.emit('chat:send', `Analyze this image: [image attached]`), 200);
        analyzeImage(base64, file.type);
      } else {
        // Open as file (if it's a code file dropped from OS)
        bus.emit('file:open', file.path);
      }
    }
  });

  function showOverlay() {
    if (overlay) return;
    overlay = document.createElement('div');
    overlay.className = 'drop-overlay';
    overlay.innerHTML = '<div class="drop-message">📎 Drop files or images here</div>';
    overlay.style.cssText = `
      position:fixed;inset:0;z-index:9999;
      background:rgba(124,58,237,0.1);
      border:3px dashed var(--accent);
      display:flex;align-items:center;justify-content:center;
      pointer-events:none;
    `;
    overlay.querySelector('.drop-message').style.cssText = `
      padding:20px 40px;background:var(--bg-elevated);
      border-radius:var(--radius-lg);font-size:16px;font-weight:500;
      box-shadow:var(--shadow-lg);
    `;
    document.body.appendChild(overlay);
  }

  function hideOverlay() {
    if (overlay) { overlay.remove(); overlay = null; }
  }
}

function isImage(file) {
  return file.type.startsWith('image/');
}

function fileToBase64(file) {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.readAsDataURL(file);
  });
}
