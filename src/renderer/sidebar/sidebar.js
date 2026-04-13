// src/renderer/sidebar/sidebar.js — Sidebar container with file/search tabs
import { getEventBus } from '../core/event-bus.js';
import { getState } from '../core/state.js';
import { renderFileTree } from './file-tree.js';
import { initSearchPanel, renderSearchPanel } from './search-panel.js';

let activeTab = 'files';

export function initSidebar() {
  const bus = getEventBus();
  const sidebar = document.getElementById('sidebar');

  sidebar.innerHTML = `
    <div class="sidebar-tabs">
      <div class="sidebar-tab active" data-tab="files">📁 Files</div>
      <div class="sidebar-tab" data-tab="search">🔍 Search</div>
    </div>
    <div class="sidebar-content" id="sidebar-content"></div>
  `;

  // Tab switching
  sidebar.querySelectorAll('.sidebar-tab').forEach(tab => {
    tab.onclick = () => {
      sidebar.querySelectorAll('.sidebar-tab').forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      activeTab = tab.dataset.tab;
      refreshContent();
    };
  });

  // Listen for project open
  bus.on('project:opened', async (rootPath) => {
    await loadFileTree(rootPath);
    // Start indexing
    window.nexus.index.start(rootPath);
    window.nexus.fs.watchStart(rootPath);
  });

  // File change events
  window.nexus.on('fs:fileChanged', () => {
    const root = getState().get('projectRoot');
    if (root && activeTab === 'files') loadFileTree(root);
  });

  // Index progress
  window.nexus.on('index:progress', (data) => bus.emit('index:progress', data));
  window.nexus.on('index:complete', (data) => bus.emit('index:complete', data));

  initSearchPanel();
  refreshContent();
}

async function loadFileTree(rootPath) {
  const tree = await window.nexus.fs.readDir(rootPath);
  getState().set('fileTree', { root: rootPath, children: tree });
  if (activeTab === 'files') refreshContent();
}

function refreshContent() {
  const content = document.getElementById('sidebar-content');
  if (activeTab === 'files') {
    const treeData = getState().get('fileTree');
    content.innerHTML = treeData
      ? renderFileTree(treeData.children, treeData.root, 0)
      : '<div style="padding:20px;color:var(--text-muted);text-align:center;font-size:12px">Open a folder to get started<br><kbd>Ctrl+O</kbd></div>';
  } else {
    content.innerHTML = renderSearchPanel();
  }
}
