// src/main/ai/agents/retriever-agent.js — Finds relevant code chunks
const { bus } = require('../message-bus');

async function retrieveContext(query, maxChunks = 10) {
  bus.publish('retriever:start', { query });

  try {
    // Use the index search engine from main process
    const { searchIndex } = require('../../indexing/index-manager');
    const results = searchIndex(query);

    // Take top results, deduplicate by file
    const seen = new Set();
    const filtered = [];

    for (const result of results) {
      if (filtered.length >= maxChunks) break;
      const key = `${result.filePath}:${result.name}`;
      if (seen.has(key)) continue;
      seen.add(key);
      filtered.push({
        filePath: result.filePath,
        fileName: result.fileName,
        relPath: result.relPath,
        type: result.type,
        name: result.name,
        content: result.content,
        line: result.line,
        score: result.score
      });
    }

    bus.publish('retriever:done', { found: filtered.length });
    return filtered;

  } catch (err) {
    bus.publish('retriever:error', { error: err.message });
    return [];
  }
}

module.exports = { retrieveContext };
