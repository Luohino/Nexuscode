// src/main/ai/agents/reasoning-agent.js — Deep thinking agent
// Routes to the configured "reasoning" model (Gemini Pro, GPT-4, Claude, etc.)
const { bus } = require('../message-bus');
const { getProvider } = require('../providers/provider-manager');

async function reasoningQuery(messages, opts = {}) {
  bus.publish('reasoning:start', { messageCount: messages.length });

  const provider = getProvider('reasoning');
  if (!provider) {
    throw new Error('No reasoning provider configured');
  }

  try {
    const result = await provider.chat(messages, {
      temperature: opts.temperature || 0.7,
      maxTokens: opts.maxTokens || 4096,
      signal: opts.signal
    });

    bus.publish('reasoning:done', { tokens: result.usage });
    return result;
  } catch (err) {
    bus.publish('reasoning:error', { error: err.message });
    throw err;
  }
}

module.exports = { reasoningQuery };
