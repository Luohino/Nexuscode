// src/main/ai/agents/context-builder.js — Compresses and formats context for LLM
const MAX_CONTEXT_CHARS = 30000; // ~7500 tokens budget for context

function buildContext(messages, codeChunks, opts = {}) {
  const enriched = [...messages];

  if (codeChunks.length === 0) return enriched;

  // Build context block with token budget
  let contextBlock = '## Relevant Code Context\n\n';
  let charCount = 0;

  for (const chunk of codeChunks) {
    const entry = formatChunk(chunk);
    if (charCount + entry.length > MAX_CONTEXT_CHARS) break;
    contextBlock += entry;
    charCount += entry.length;
  }

  // Add active file context if provided
  if (opts.activeFile) {
    const fileBlock = `## Currently Open File\n\`${opts.activeFile.path}\`\n\`\`\`\n${truncate(opts.activeFile.content, 3000)}\n\`\`\`\n\n`;
    contextBlock = fileBlock + contextBlock;
  }

  // System prompt with context
  const systemMessage = {
    role: 'system',
    content: buildSystemPrompt(contextBlock, opts)
  };

  // Prepend system message (or replace existing one)
  if (enriched[0]?.role === 'system') {
    enriched[0] = systemMessage;
  } else {
    enriched.unshift(systemMessage);
  }

  return enriched;
}

function buildSystemPrompt(contextBlock, opts) {
  return `You are NexusCode AI, an expert coding assistant embedded in a code editor.
You have access to the user's codebase context below.
Be concise, accurate, and provide working code.
When editing code, show only the relevant changes.
Use markdown formatting for code blocks.

${contextBlock}`;
}

function formatChunk(chunk) {
  const header = `### ${chunk.type}: ${chunk.name} (${chunk.relPath}:${chunk.line})\n`;
  const code = `\`\`\`\n${truncate(chunk.content, 1500)}\n\`\`\`\n\n`;
  return header + code;
}

function truncate(text, maxLen) {
  if (text.length <= maxLen) return text;
  return text.substring(0, maxLen) + '\n// ... truncated';
}

module.exports = { buildContext };
