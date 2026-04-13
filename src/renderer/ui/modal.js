// src/renderer/ui/modal.js — Reusable modal dialog
export function showModal({ title, content, buttons = [], onClose }) {
  const overlay = document.getElementById('modal-overlay');
  overlay.classList.remove('hidden');

  const btnHtml = buttons.map((b, i) =>
    `<button class="btn ${b.primary ? 'btn-primary' : ''}" data-idx="${i}">${b.label}</button>`
  ).join('');

  overlay.innerHTML = `
    <div class="modal animate-slide">
      <div class="modal-header">
        <span>${title}</span>
        <button class="toolbar-btn modal-close-btn">✕</button>
      </div>
      <div class="modal-body">${content}</div>
      ${btnHtml ? `<div class="modal-footer">${btnHtml}</div>` : ''}
    </div>
  `;

  // Close handlers
  const close = () => {
    overlay.classList.add('hidden');
    overlay.innerHTML = '';
    onClose?.();
  };

  overlay.querySelector('.modal-close-btn').onclick = close;
  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) close();
  });

  // Button handlers
  buttons.forEach((b, i) => {
    overlay.querySelector(`[data-idx="${i}"]`).onclick = () => {
      b.onClick?.();
      if (b.closeOnClick !== false) close();
    };
  });

  return { close };
}
