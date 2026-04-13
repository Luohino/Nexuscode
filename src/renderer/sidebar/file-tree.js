// src/renderer/sidebar/file-tree.js — Recursive file tree renderer
import { getEventBus } from '../core/event-bus.js';
import { getFileIcon } from './file-tree-item.js';

const expandedDirs = new Set();

export function renderFileTree(entries, rootPath, depth) {
  if (!entries || entries.length === 0) {
    return '<div style="padding:12px;color:var(--text-muted);font-size:12px">Empty folder</div>';
  }

  return entries.map(entry => {
    if (entry.isDirectory) {
      const isOpen = expandedDirs.has(entry.path);
      return `
        <div class="tree-item" style="--depth:${depth}" data-path="${entry.path}" data-type="dir">
          <span class="chevron ${isOpen ? 'open' : ''}">▶</span>
          <span class="icon">📁</span>
          <span class="name">${entry.name}</span>
        </div>
        ${isOpen ? `<div class="tree-children" data-parent="${entry.path}"></div>` : ''}
      `;
    } else {
      return `
        <div class="tree-item" style="--depth:${depth}" data-path="${entry.path}" data-type="file">
          <span class="icon">${getFileIcon(entry.name)}</span>
          <span class="name">${entry.name}</span>
        </div>
      `;
    }
  }).join('');
}

// Delegate click handling to sidebar content
export function initFileTreeClickHandler() {
  const bus = getEventBus();
  const content = document.getElementById('sidebar-content');

  content?.addEventListener('click', async (e) => {
    const item = e.target.closest('.tree-item');
    if (!item) return;

    const path = item.dataset.path;
    const type = item.dataset.type;

    if (type === 'dir') {
      await toggleDir(path, item);
    } else {
      // Open file in editor
      bus.emit('file:open', path);
      // Highlight active
      content.querySelectorAll('.tree-item').forEach(el => el.classList.remove('active'));
      item.classList.add('active');
    }
  });
}

async function toggleDir(path, element) {
  if (expandedDirs.has(path)) {
    expandedDirs.delete(path);
    const children = element.nextElementSibling;
    if (children?.classList.contains('tree-children')) children.remove();
    element.querySelector('.chevron')?.classList.remove('open');
  } else {
    expandedDirs.add(path);
    element.querySelector('.chevron')?.classList.add('open');

    const entries = await window.nexus.fs.readDir(path);
    const depth = parseInt(element.style.getPropertyValue('--depth') || 0) + 1;
    const html = renderFileTree(entries, path, depth);

    const container = document.createElement('div');
    container.className = 'tree-children';
    container.dataset.parent = path;
    container.innerHTML = html;
    element.after(container);
  }
}

// Initialize click handler once DOM is available
if (typeof document !== 'undefined') {
  setTimeout(() => initFileTreeClickHandler(), 100);
}
