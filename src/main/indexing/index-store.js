// src/main/indexing/index-store.js — In-memory inverted index for fast search
class IndexStore {
  constructor() {
    this.chunks = [];             // All code chunks
    this.invertedIndex = new Map(); // word → chunk indices
    this.fileIndex = new Map();    // filePath → chunk indices
  }

  clear() {
    this.chunks = [];
    this.invertedIndex = new Map();
    this.fileIndex = new Map();
  }

  addChunks(newChunks) {
    for (const chunk of newChunks) {
      const idx = this.chunks.length;
      this.chunks.push(chunk);

      // File index
      if (!this.fileIndex.has(chunk.filePath)) this.fileIndex.set(chunk.filePath, []);
      this.fileIndex.get(chunk.filePath).push(idx);
    }
  }

  buildIndex() {
    this.invertedIndex = new Map();
    for (let i = 0; i < this.chunks.length; i++) {
      const chunk = this.chunks[i];
      const words = this.tokenize(chunk);
      for (const word of words) {
        if (!this.invertedIndex.has(word)) this.invertedIndex.set(word, []);
        this.invertedIndex.get(word).push(i);
      }
    }
  }

  tokenize(chunk) {
    const text = `${chunk.name} ${chunk.type} ${chunk.fileName} ${chunk.content}`;
    // Split on non-alphanumeric, convert camelCase, dedupe
    const words = text
      .replace(/([a-z])([A-Z])/g, '$1 $2') // camelCase split
      .replace(/[^a-zA-Z0-9]/g, ' ')
      .toLowerCase()
      .split(/\s+/)
      .filter(w => w.length > 1);
    return [...new Set(words)];
  }

  getChunksByFile(filePath) {
    const indices = this.fileIndex.get(filePath) || [];
    return indices.map(i => this.chunks[i]);
  }

  getChunksByIndices(indices) {
    return indices.map(i => this.chunks[i]).filter(Boolean);
  }

  getAllWords() {
    return [...this.invertedIndex.keys()];
  }

  getIndicesForWord(word) {
    return this.invertedIndex.get(word.toLowerCase()) || [];
  }

  size() {
    return this.chunks.length;
  }
}

module.exports = { IndexStore };
