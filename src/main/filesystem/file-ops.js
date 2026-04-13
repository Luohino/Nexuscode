// src/main/filesystem/file-ops.js — Async file read/write operations
const fs = require('fs/promises');
const path = require('path');

// LRU cache for recently read files
const fileCache = new Map();
const MAX_CACHE = 100;

async function readFileContent(filePath) {
  // Check cache first
  if (fileCache.has(filePath)) {
    const entry = fileCache.get(filePath);
    fileCache.delete(filePath); // Move to end (LRU)
    fileCache.set(filePath, entry);
    return entry;
  }

  const content = await fs.readFile(filePath, 'utf-8');
  const stat = await fs.stat(filePath);

  const result = {
    content,
    path: filePath,
    name: path.basename(filePath),
    size: stat.size,
    modified: stat.mtimeMs
  };

  // Cache with LRU eviction
  if (fileCache.size >= MAX_CACHE) {
    const oldest = fileCache.keys().next().value;
    fileCache.delete(oldest);
  }
  fileCache.set(filePath, result);
  return result;
}

async function writeFileContent(filePath, content) {
  await fs.writeFile(filePath, content, 'utf-8');
  fileCache.delete(filePath); // Invalidate cache
  return { success: true, path: filePath };
}

async function readDirectory(dirPath) {
  const entries = await fs.readdir(dirPath, { withFileTypes: true });
  return entries.map(entry => ({
    name: entry.name,
    path: path.join(dirPath, entry.name),
    isDirectory: entry.isDirectory(),
    isFile: entry.isFile()
  })).sort((a, b) => {
    // Directories first, then alphabetical
    if (a.isDirectory !== b.isDirectory) return b.isDirectory - a.isDirectory;
    return a.name.localeCompare(b.name);
  });
}

module.exports = { readFileContent, writeFileContent, readDirectory };
