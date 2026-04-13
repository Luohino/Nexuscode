// src/main/ai/providers/gemini-provider.js — Native Google Gemini API provider
// Supports vision (image analysis), native SSE streaming
const { ProviderBase } = require('./provider-base');

class GeminiProvider extends ProviderBase {
  constructor(config) {
    super({ name: 'gemini', ...config });
    this.baseUrl = config.baseUrl || 'https://generativelanguage.googleapis.com/v1beta';
  }

  async chat(messages, opts = {}) {
    const contents = this.convertMessages(messages);
    const url = `${this.baseUrl}/models/${this.model}:generateContent?key=${this.apiKey}`;

    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ contents, generationConfig: this.getGenConfig(opts) }),
      signal: opts.signal
    });

    if (!res.ok) throw new Error(`Gemini error ${res.status}: ${await res.text()}`);
    const data = await res.json();

    return {
      content: data.candidates?.[0]?.content?.parts?.[0]?.text || '',
      usage: data.usageMetadata
    };
  }

  async stream(messages, opts = {}) {
    const contents = this.convertMessages(messages);
    const url = `${this.baseUrl}/models/${this.model}:streamGenerateContent?alt=sse&key=${this.apiKey}`;

    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ contents, generationConfig: this.getGenConfig(opts) }),
      signal: opts.signal
    });

    if (!res.ok) throw new Error(`Gemini error ${res.status}: ${await res.text()}`);

    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    let fullText = '', buffer = '';

    try {
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() || '';

        for (const line of lines) {
          if (!line.startsWith('data: ')) continue;
          const json = line.slice(6).trim();
          if (json === '[DONE]') continue;
          try {
            const parsed = JSON.parse(json);
            const text = parsed.candidates?.[0]?.content?.parts?.[0]?.text || '';
            if (text) { fullText += text; opts.onToken?.(text); }
          } catch {}
        }
      }
    } finally {
      opts.onDone?.(fullText);
    }
  }

  // Convert OpenAI-style messages to Gemini format
  convertMessages(messages) {
    return messages.filter(m => m.role !== 'system').map(m => ({
      role: m.role === 'assistant' ? 'model' : 'user',
      parts: this.buildParts(m)
    }));
  }

  buildParts(message) {
    if (typeof message.content === 'string') return [{ text: message.content }];
    // Handle vision (image) content
    return message.content.map(part => {
      if (part.type === 'text') return { text: part.text };
      if (part.type === 'image_url') {
        const data = part.image_url.url.replace(/^data:image\/\w+;base64,/, '');
        return { inlineData: { mimeType: 'image/png', data } };
      }
      return { text: '' };
    });
  }

  getGenConfig(opts) {
    return { maxOutputTokens: opts.maxTokens || this.maxTokens, temperature: opts.temperature ?? 0.7 };
  }
}

module.exports = { GeminiProvider };
