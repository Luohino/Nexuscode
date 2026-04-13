// src/main/indexing/search-engine.js — Keyword + fuzzy search with ranking
function search(query, store, maxResults = 20) {
  const queryWords = query
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .replace(/[^a-zA-Z0-9]/g, ' ')
    .toLowerCase()
    .split(/\s+/)
    .filter(w => w.length > 1);

  if (queryWords.length === 0) return [];

  // Score each chunk by how many query words it matches
  const scores = new Map();

  for (const word of queryWords) {
    // Exact match
    const exact = store.getIndicesForWord(word);
    for (const idx of exact) {
      scores.set(idx, (scores.get(idx) || 0) + 10);
    }

    // Prefix match (for partial words)
    for (const indexedWord of store.getAllWords()) {
      if (indexedWord.startsWith(word) && indexedWord !== word) {
        const indices = store.getIndicesForWord(indexedWord);
        for (const idx of indices) {
          scores.set(idx, (scores.get(idx) || 0) + 3);
        }
      }
    }
  }

  // Sort by score descending
  const ranked = [...scores.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, maxResults);

  // Return full chunk data with scores
  return ranked.map(([idx, score]) => {
    const chunk = store.chunks[idx];
    return {
      ...chunk,
      score,
      preview: chunk.content.substring(0, 200)
    };
  });
}

// Filename-focused search for file finder
function searchFiles(query, store, maxResults = 15) {
  const q = query.toLowerCase();
  const seen = new Set();
  const results = [];

  for (const chunk of store.chunks) {
    if (seen.has(chunk.filePath)) continue;
    const name = chunk.fileName.toLowerCase();
    const rel = (chunk.relPath || '').toLowerCase();

    if (name.includes(q) || rel.includes(q)) {
      seen.add(chunk.filePath);
      results.push({ path: chunk.filePath, name: chunk.fileName, relPath: chunk.relPath });
      if (results.length >= maxResults) break;
    }
  }
  return results;
}

module.exports = { search, searchFiles };
