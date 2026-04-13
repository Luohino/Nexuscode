// src/main/ai/providers/openai-provider.js — OpenAI-compatible provider
// Works with: OpenAI, Ollama, LM Studio, Together, Groq, Mistral, any OpenAI-compatible API
const { ProviderBase } = require('./provider-base');
const { parseSSEStream } = require('./stream-parser');

class OpenAIProvider extends ProviderBase {
  constructor(config) {
    super({ name: 'openai-compatible', ...config });
    this.baseUrl = config.baseUrl || 'https://api.openai.com/v1';
  }

  async chat(messages, opts = {}) {
    const body = {
      model: this.model,
      messages,
      max_tokens: opts.maxTokens || this.maxTokens,
      temperature: opts.temperature ?? 0.7,
      stream: false
    };

    const res = await fetch(`${this.baseUrl}/chat/completions`, {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify(body),
      signal: opts.signal
    });

    if (!res.ok) throw new Error(`API error ${res.status}: ${await res.text()}`);
    const data = await res.json();

    return {
      content: data.choices[0]?.message?.content || '',
      usage: data.usage
    };
  }

  async stream(messages, opts = {}) {
    const body = {
      model: this.model,
      messages,
      max_tokens: opts.maxTokens || this.maxTokens,
      temperature: opts.temperature ?? 0.7,
      stream: true
    };

    const res = await fetch(`${this.baseUrl}/chat/completions`, {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify(body),
      signal: opts.signal
    });

    if (!res.ok) throw new Error(`API error ${res.status}: ${await res.text()}`);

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
      body: JSON.stringify({ model: this.model, input: text })
    });
    if (!res.ok) throw new Error(`Embeddings error: ${res.status}`);
    const data = await res.json();
    return data.data[0].embedding;
  }
}

module.exports = { OpenAIProvider };
