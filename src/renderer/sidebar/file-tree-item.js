// src/renderer/sidebar/file-tree-item.js — File icon mapping by extension

const FILE_ICONS = {
  '.js': '📜', '.mjs': '📜', '.cjs': '📜',
  '.ts': '🔷', '.tsx': '🔷',
  '.jsx': '⚛️',
  '.html': '🌐', '.htm': '🌐',
  '.css': '🎨', '.scss': '🎨', '.sass': '🎨', '.less': '🎨',
  '.json': '📋', '.jsonc': '📋',
  '.py': '🐍', '.pyw': '🐍',
  '.rb': '💎',
  '.java': '☕',
  '.c': '⚙', '.cpp': '⚙', '.h': '⚙', '.hpp': '⚙',
  '.go': '🔵',
  '.rs': '🦀',
  '.php': '🐘',
  '.swift': '🍊',
  '.kt': '🟣',
  '.md': '📝', '.mdx': '📝',
  '.txt': '📄',
  '.yml': '⚙', '.yaml': '⚙', '.toml': '⚙',
  '.xml': '📰',
  '.svg': '🖼',
  '.png': '🖼', '.jpg': '🖼', '.jpeg': '🖼', '.gif': '🖼', '.webp': '🖼',
  '.sh': '🖥', '.bash': '🖥', '.zsh': '🖥', '.bat': '🖥', '.ps1': '🖥',
  '.env': '🔐', '.env.local': '🔐',
  '.gitignore': '📌',
  '.dockerignore': '🐳', 'Dockerfile': '🐳',
  '.lock': '🔒',
  '.log': '📊',
};

const NAME_ICONS = {
  'package.json': '📦',
  'tsconfig.json': '🔷',
  'README.md': '📖',
  'LICENSE': '📜',
  'Makefile': '🔧',
  '.gitignore': '📌',
  'Dockerfile': '🐳',
};

export function getFileIcon(filename) {
  if (NAME_ICONS[filename]) return NAME_ICONS[filename];

  const ext = '.' + filename.split('.').pop()?.toLowerCase();
  return FILE_ICONS[ext] || '📄';
}
