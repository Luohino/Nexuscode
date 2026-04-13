// src/main/ai/agent-manager.js — Orchestrates multi-agent AI pipeline
const { bus } = require('./message-bus');
const { retrieveContext } = require('./agents/retriever-agent');
const { buildContext } = require('./agents/context-builder');
const { reasoningQuery } = require('./agents/reasoning-agent');
const { fastQuery } = require('./agents/fast-agent');
const { executeTool } = require('./agents/tool-agent');
const { getProvider } = require('./providers/provider-manager');

let currentAbort = null;

async function processChat(messages, opts = {}, win) {
  const abortController = new AbortController();
  currentAbort = abortController;

  try {
    const userMessage = messages[messages.length - 1]?.content || '';
    const mode = opts.mode || 'auto'; // auto, fast, deep, tool

    bus.publish('agent:start', { query: userMessage, mode });

    // Step 1: Retrieve relevant context from index
    let context = [];
    if (opts.useContext !== false) {
      context = await retrieveContext(userMessage);
      bus.publish('agent:context', { chunks: context.length });
    }

    // Step 2: Build compressed prompt with context
    const enrichedMessages = buildContext(messages, context, opts);
    bus.publish('agent:prompt-built', { tokenEstimate: estimateTokens(enrichedMessages) });

    // Step 3: Route to appropriate agent based on mode
    const provider = getProvider(mode === 'fast' ? 'fast' : 'reasoning');
    if (!provider) {
      win.webContents.send('ai:error', 'No AI provider configured. Open Settings to add an API key.');
      return;
    }

    // Step 4: Stream response
    await provider.stream(enrichedMessages, {
      signal: abortController.signal,
      onToken: (token) => {
        win.webContents.send('ai:token', token);
      },
      onDone: (fullText) => {
        win.webContents.send('ai:done', fullText);
        bus.publish('agent:complete', { length: fullText.length });
      },
      onError: (err) => {
        win.webContents.send('ai:error', err.message);
        bus.publish('agent:error', { error: err.message });
      }
    });

  } catch (err) {
    if (err.name !== 'AbortError') {
      win.webContents.send('ai:error', err.message);
    }
  } finally {
    currentAbort = null;
  }
}

function cancelRequest() {
  if (currentAbort) {
    currentAbort.abort();
    currentAbort = null;
  }
  return { cancelled: true };
}

function estimateTokens(messages) {
  const text = messages.map(m => m.content).join('');
  return Math.ceil(text.length / 4); // Rough estimate: ~4 chars per token
}

module.exports = { processChat, cancelRequest };
