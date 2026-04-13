// src/main/ai/providers/nvidia-provider.js — NVIDIA NIM API provider
// Uses OpenAI-compatible format for chat, dedicated endpoint for embeddings
const { ProviderBase } = require('./provider-base');
const { parseSSEStream } = require('./stream-parser');

class NvidiaProvider extends ProviderBase {
  constructor(config) {
    super({ name: 'nvidia', ...config });
    this.baseUrl = config.baseUrl || 'https://integrate.api.nvidia.com/v1';
  }

  async chat(messages, opts = {}) {
    const res = await fetch(`${this.baseUrl}/chat/completions`, {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify({
        model: this.model,
        messages,
        max_tokens: opts.maxTokens || this.maxTokens,
        temperature: opts.temperature ?? 0.7,
        stream: false
      }),
      signal: opts.signal
    });

    if (!res.ok) throw new Error(`NVIDIA error ${res.status}: ${await res.text()}`);
    const data = await res.json();
    return { content: data.choices[0]?.message?.content || '', usage: data.usage };
  }

  async stream(messages, opts = {}) {
    const res = await fetch(`${this.baseUrl}/chat/completions`, {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify({
        model: this.model,
        messages,
        max_tokens: opts.maxTokens || this.maxTokens,
        temperature: opts.temperature ?? 0.7,
        stream: true
      }),
      signal: opts.signal
    });

    if (!res.ok) throw new Error(`NVIDIA error ${res.status}: ${await res.text()}`);

    await parseSSEStream(res.body, {
      onToken: opts.onToken,
      onDone: opts.onDone,
      onError: opts.onError,
      extractToken: (parsed) => parsed.choices?.[0]?.delta?.content || ''
    });
  }

  async embeddings(text) {
    const res = await fetch(`${this.baseUrl}/embeddings`, {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify({
        model: this.model,
        input: typeof text === 'string' ? text : text,
        encoding_format: 'float'
      })
    });
    if (!res.ok) throw new Error(`NVIDIA embeddings error: ${res.status}`);
    const data = await res.json();
    return data.data[0].embedding;
  }
}

module.exports = { NvidiaProvider };
