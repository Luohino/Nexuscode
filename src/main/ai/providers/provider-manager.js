// src/main/ai/providers/provider-manager.js — Provider selection, config persistence, fallback
const { app } = require('electron');
const fs = require('fs');
const path = require('path');
const { OpenAIProvider } = require('./openai-provider');
const { GeminiProvider } = require('./gemini-provider');
const { NvidiaProvider } = require('./nvidia-provider');

let config = null;
let providers = {};

function getConfigPath() {
  return path.join(app.getPath('userData'), 'nexus-config.json');
}

function loadConfig() {
  if (config) return config;
  try {
    config = JSON.parse(fs.readFileSync(getConfigPath(), 'utf-8'));
  } catch {
    config = { providers: {}, reasoning: null, fast: null };
  }
  return config;
}

function saveConfig() {
  const dir = path.dirname(getConfigPath());
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(getConfigPath(), JSON.stringify(config, null, 2));
}

function createProvider(provConfig) {
  switch (provConfig.type) {
    case 'gemini': return new GeminiProvider(provConfig);
    case 'nvidia': return new NvidiaProvider(provConfig);
    case 'openai':
    default: return new OpenAIProvider(provConfig);
  }
}

function getProvider(role = 'reasoning') {
  const cfg = loadConfig();
  const provId = cfg[role];
  if (!provId || !cfg.providers[provId]) return null;

  // Cache provider instances
  if (!providers[provId]) {
    providers[provId] = createProvider(cfg.providers[provId]);
  }
  return providers[provId];
}

function getProviderConfig() {
  return loadConfig();
}

function setProviderConfig(newConfig) {
  config = newConfig;
  providers = {}; // Reset cached instances
  saveConfig();
  return { success: true };
}

module.exports = { getProvider, getProviderConfig, setProviderConfig };
