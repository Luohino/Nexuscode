// src/main/ai/agents/fast-agent.js — Quick response agent  
// Routes to the configured "fast" model (Gemini Flash, GPT-4o-mini, etc.)
const { bus } = require('../message-bus');
const { getProvider } = require('../providers/provider-manager');

async function fastQuery(messages, opts = {}) {
  bus.publish('fast:start', { messageCount: messages.length });

  const provider = getProvider('fast');
  if (!provider) {
    throw new Error('No fast provider configured');
  }

  try {
    const result = await provider.chat(messages, {
      temperature: opts.temperature || 0.3,
      maxTokens: opts.maxTokens || 2048,
      signal: opts.signal
    });

    bus.publish('fast:done', { tokens: result.usage });
    return result;
  } catch (err) {
    bus.publish('fast:error', { error: err.message });
    throw err;
  }
}

module.exports = { fastQuery };
