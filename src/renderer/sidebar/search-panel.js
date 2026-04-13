// src/renderer/sidebar/search-panel.js — Project-wide code search
import { getEventBus } from '../core/event-bus.js';

let searchResults = [];
let searchTimeout = null;

export function initSearchPanel() {
  const bus = getEventBus();

  // Delegate input event to sidebar content
  document.getElementById('sidebar-content')?.addEventListener('input', (e) => {
    if (e.target.id === 'search-query') {
      const query = e.target.value.trim();
      if (searchTimeout) clearTimeout(searchTimeout);
      if (query.length < 2) {
        searchResults = [];
        updateResults();
        return;
      }
      searchTimeout = setTimeout(() => performSearch(query), 250);
    }
  });

  // Click result to open file
  document.getElementById('sidebar-content')?.addEventListener('click', (e) => {
    const result = e.target.closest('.search-result');
    if (result) {
      const path = result.dataset.path;
      bus.emit('file:open', path);
    }
  });
}

async function performSearch(query) {
  try {
    searchResults = await window.nexus.index.search(query);
    updateResults();
  } catch (err) {
    console.error('[Search]', err);
    searchResults = [];
    updateResults();
  }
}

function updateResults() {
  const container = document.getElementById('search-results');
  if (!container) return;

  if (searchResults.length === 0) {
    container.innerHTML = '<div style="padding:12px;color:var(--text-muted);font-size:12px;text-align:center">No results</div>';
    return;
  }

  container.innerHTML = searchResults.map(r => `
    <div class="search-result" data-path="${r.filePath}">
      <div class="file">${r.fileName} <span style="color:var(--text-muted)">· ${r.type}: ${r.name}</span></div>
      <div class="preview">${escapeHtml(r.preview || '')}</div>
    </div>
  `).join('');
}

export function renderSearchPanel() {
  return `
    <div class="search-input-wrap">
      <input class="search-input" id="search-query" placeholder="Search code..." autofocus>
    </div>
    <div id="search-results"></div>
  `;
}

function escapeHtml(str) {
  return str.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
