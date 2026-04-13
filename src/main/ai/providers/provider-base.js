// src/main/ai/providers/provider-base.js — Abstract base class for all AI providers
class ProviderBase {
  constructor(config) {
    this.name = config.name || 'unknown';
    this.apiKey = config.apiKey || '';
    this.baseUrl = config.baseUrl || '';
    this.model = config.model || '';
    this.maxTokens = config.maxTokens || 4096;
  }

  // Override in subclass: non-streaming chat completion
  async chat(messages, opts = {}) {
    throw new Error(`${this.name}: chat() not implemented`);
  }

  // Override in subclass: streaming chat completion
  async stream(messages, opts = {}) {
    throw new Error(`${this.name}: stream() not implemented`);
  }

  // Override in subclass: generate embeddings
  async embeddings(text) {
    throw new Error(`${this.name}: embeddings() not implemented`);
  }

  // Health check — tries a minimal request
  async healthCheck() {
    try {
      await this.chat([{ role: 'user', content: 'hi' }], { maxTokens: 5 });
      return { ok: true };
    } catch (err) {
      return { ok: false, error: err.message };
    }
  }

  // Build headers for API requests
  getHeaders() {
    return {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${this.apiKey}`
    };
  }
}

module.exports = { ProviderBase };
