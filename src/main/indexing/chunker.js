// src/main/indexing/chunker.js — Splits code into logical blocks
// Extracts functions, classes, imports as separate chunks

const CHUNK_PATTERNS = {
  // JavaScript/TypeScript
  js: [
    { type: 'import', regex: /^(?:import\s+.*|const\s+\w+\s*=\s*require\(.*\));?\s*$/gm },
    { type: 'function', regex: /^(?:export\s+)?(?:async\s+)?function\s+(\w+)\s*\([^)]*\)\s*\{/gm },
    { type: 'class', regex: /^(?:export\s+)?class\s+(\w+)(?:\s+extends\s+\w+)?\s*\{/gm },
    { type: 'arrow', regex: /^(?:export\s+)?(?:const|let|var)\s+(\w+)\s*=\s*(?:async\s+)?\([^)]*\)\s*=>/gm },
    { type: 'method', regex: /^\s+(?:async\s+)?(\w+)\s*\([^)]*\)\s*\{/gm }
  ],
  // Python
  py: [
    { type: 'import', regex: /^(?:import\s+.*|from\s+\S+\s+import\s+.*)$/gm },
    { type: 'function', regex: /^(?:async\s+)?def\s+(\w+)\s*\(/gm },
    { type: 'class', regex: /^class\s+(\w+)(?:\(.*\))?\s*:/gm }
  ],
  // Generic fallback
  default: [
    { type: 'function', regex: /function\s+(\w+)/gm },
    { type: 'class', regex: /class\s+(\w+)/gm }
  ]
};

function chunkFile(content, ext) {
  const lang = getLang(ext);
  const patterns = CHUNK_PATTERNS[lang] || CHUNK_PATTERNS.default;
  const lines = content.split('\n');
  const chunks = [];
  const imports = [];

  // Extract imports first
  for (const p of patterns) {
    if (p.type !== 'import') continue;
    let m;
    while ((m = p.regex.exec(content)) !== null) {
      imports.push(m[0].trim());
    }
  }
  if (imports.length > 0) {
    chunks.push({ type: 'imports', name: 'imports', content: imports.join('\n'), line: 1 });
  }

  // Find function/class boundaries
  for (const p of patterns) {
    if (p.type === 'import') continue;
    let m;
    p.regex.lastIndex = 0;
    while ((m = p.regex.exec(content)) !== null) {
      const startIdx = m.index;
      const name = m[1] || 'anonymous';
      const startLine = content.substring(0, startIdx).split('\n').length;
      const blockContent = extractBlock(content, startIdx, lang);
      chunks.push({ type: p.type, name, content: blockContent, line: startLine });
    }
  }

  // If no chunks found, treat entire file as one chunk
  if (chunks.length === 0) {
    chunks.push({ type: 'file', name: 'full', content: content.substring(0, 2000), line: 1 });
  }

  return chunks;
}

function extractBlock(content, startIdx, lang) {
  // Extract a reasonable block (up to 50 lines or matching braces)
  const remaining = content.substring(startIdx);
  const lines = remaining.split('\n').slice(0, 50);
  if (lang === 'py') return lines.join('\n');

  let depth = 0, end = 0;
  for (let i = 0; i < lines.length; i++) {
    for (const ch of lines[i]) {
      if (ch === '{') depth++;
      if (ch === '}') depth--;
    }
    end = i + 1;
    if (depth <= 0 && i > 0) break;
  }
  return lines.slice(0, end).join('\n');
}

function getLang(ext) {
  if (['.js', '.jsx', '.ts', '.tsx', '.mjs', '.cjs'].includes(ext)) return 'js';
  if (['.py', '.pyw'].includes(ext)) return 'py';
  return 'default';
}

module.exports = { chunkFile };
