// src/renderer/ui/settings-panel.js — API key config, model selection, provider setup
import { showModal } from './modal.js';
import { getEventBus } from '../core/event-bus.js';

export function initSettingsPanel() {
  const bus = getEventBus();
  bus.on('ui:showSettings', () => openSettings());
}

async function openSettings() {
  const config = await window.nexus.ai.getConfig();
  const providers = config.providers || {};

  const content = `
    <div class="settings-group">
      <h3>AI Providers</h3>
      <div class="settings-row">
        <label>Provider Type</label>
        <select class="settings-select" id="set-type">
          <option value="openai">OpenAI Compatible</option>
          <option value="gemini">Google Gemini</option>
          <option value="nvidia">NVIDIA NIM</option>
        </select>
      </div>
      <div class="settings-row">
        <label>Provider Name</label>
        <input class="settings-input" id="set-name" placeholder="e.g. my-gemini" value="">
      </div>
      <div class="settings-row">
        <label>API Key</label>
        <input class="settings-input" id="set-key" type="password" placeholder="sk-... or AIza...">
      </div>
      <div class="settings-row">
        <label>Base URL</label>
        <input class="settings-input" id="set-url" placeholder="https://api.openai.com/v1">
      </div>
      <div class="settings-row">
        <label>Model</label>
        <input class="settings-input" id="set-model" placeholder="gpt-4o, gemini-2.5-pro, etc.">
      </div>
      <button class="btn btn-primary" id="set-add" style="margin-top:8px;width:100%">Add Provider</button>
    </div>
    <div class="settings-group">
      <h3>Active Providers</h3>
      <div id="set-providers-list">${renderProviders(providers)}</div>
    </div>
    <div class="settings-group">
      <h3>Role Assignment</h3>
      <div class="settings-row">
        <label>Reasoning Model</label>
        <select class="settings-select" id="set-reasoning">${providerOptions(providers, config.reasoning)}</select>
      </div>
      <div class="settings-row">
        <label>Fast Model</label>
        <select class="settings-select" id="set-fast">${providerOptions(providers, config.fast)}</select>
      </div>
    </div>
  `;

  const modal = showModal({
    title: '⚙ Settings',
    content,
    buttons: [
      { label: 'Save', primary: true, onClick: () => saveSettings(config) },
      { label: 'Cancel' }
    ]
  });

  // Add provider handler
  setTimeout(() => {
    document.getElementById('set-add')?.addEventListener('click', () => {
      addProvider(config);
    });
  }, 50);
}

function addProvider(config) {
  const name = document.getElementById('set-name')?.value?.trim();
  const type = document.getElementById('set-type')?.value;
  const apiKey = document.getElementById('set-key')?.value?.trim();
  const baseUrl = document.getElementById('set-url')?.value?.trim();
  const model = document.getElementById('set-model')?.value?.trim();

  if (!name || !apiKey || !model) return alert('Name, API key, and model are required');

  if (!config.providers) config.providers = {};
  config.providers[name] = { name, type, apiKey, baseUrl, model };

  document.getElementById('set-providers-list').innerHTML = renderProviders(config.providers);
  ['set-reasoning', 'set-fast'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.innerHTML = providerOptions(config.providers, config[id.replace('set-', '')]);
  });
}

function saveSettings(config) {
  config.reasoning = document.getElementById('set-reasoning')?.value || null;
  config.fast = document.getElementById('set-fast')?.value || null;
  window.nexus.ai.setConfig(config);
}

function renderProviders(providers) {
  const entries = Object.entries(providers);
  if (entries.length === 0) return '<div style="color:var(--text-muted);font-size:12px">No providers configured</div>';
  return entries.map(([k, v]) =>
    `<div class="settings-row"><label>${k} (${v.type})</label><span style="color:var(--text-muted);font-size:12px">${v.model}</span></div>`
  ).join('');
}

function providerOptions(providers, selected) {
  let opts = '<option value="">None</option>';
  for (const [k] of Object.entries(providers)) {
    opts += `<option value="${k}" ${k === selected ? 'selected' : ''}>${k}</option>`;
  }
  return opts;
}

