// src/main/filesystem/file-scanner.js — Recursive async directory scanner
const fs = require('fs/promises');
const path = require('path');
const { shouldIgnore } = require('./gitignore-parser');

// Binary file extensions to skip
const BINARY_EXT = new Set([
  '.png', '.jpg', '.jpeg', '.gif', '.bmp', '.ico', '.svg', '.webp',
  '.mp3', '.mp4', '.wav', '.avi', '.mov', '.mkv',
  '.zip', '.tar', '.gz', '.rar', '.7z',
  '.exe', '.dll', '.so', '.dylib', '.bin',
  '.pdf', '.doc', '.docx', '.xls', '.xlsx',
  '.woff', '.woff2', '.ttf', '.eot', '.otf',
  '.pyc', '.class', '.o', '.obj'
]);

// Default directories to always skip
const SKIP_DIRS = new Set([
  'node_modules', '.git', '.svn', '.hg', 'dist', 'build',
  'out', '.next', '.nuxt', '__pycache__', '.cache',
  'coverage', '.idea', '.vscode', '.vs'
]);

async function scanProject(rootPath) {
  const files = [];
  const ignoreRules = await loadIgnoreRules(rootPath);

  async function walk(dir, depth = 0) {
    if (depth > 20) return; // Max depth guard
    let entries;
    try { entries = await fs.readdir(dir, { withFileTypes: true }); }
    catch { return; } // Permission denied, etc.

    const promises = [];
    for (const entry of entries) {
      const fullPath = path.join(dir, entry.name);
      const relPath = path.relative(rootPath, fullPath);

      if (entry.isDirectory()) {
        if (SKIP_DIRS.has(entry.name) || shouldIgnore(relPath, ignoreRules)) continue;
        promises.push(walk(fullPath, depth + 1));
      } else if (entry.isFile()) {
        const ext = path.extname(entry.name).toLowerCase();
        if (BINARY_EXT.has(ext) || shouldIgnore(relPath, ignoreRules)) continue;
        files.push({ path: fullPath, name: entry.name, ext, relPath });
      }
    }
    await Promise.all(promises); // Parallel subdirectory scanning
  }

  await walk(rootPath);
  return files;
}

async function loadIgnoreRules(rootPath) {
  try {
    const content = await fs.readFile(path.join(rootPath, '.gitignore'), 'utf-8');
    return content.split('\n').filter(l => l.trim() && !l.startsWith('#'));
  } catch { return []; }
}

module.exports = { scanProject };
