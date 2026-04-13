// src/renderer/core/theme.js — Theme constants and CSS variable injection
const THEMES = {
  nexusDark: {
    '--bg-primary': '#0d1117',
    '--bg-secondary': '#161b22',
    '--bg-tertiary': '#1c2333',
    '--bg-elevated': '#21283b',
    '--bg-hover': '#292e3e',
    '--border': '#30363d',
    '--border-focus': '#58a6ff',
    '--text-primary': '#e6edf3',
    '--text-secondary': '#8b949e',
    '--text-muted': '#6e7681',
    '--accent': '#7c3aed',
    '--accent-hover': '#8b5cf6',
    '--accent-glow': 'rgba(124, 58, 237, 0.3)',
    '--success': '#3fb950',
    '--warning': '#d29922',
    '--error': '#f85149',
    '--info': '#58a6ff',
    '--font-ui': "'Inter', -apple-system, sans-serif",
    '--font-mono': "'JetBrains Mono', 'Fira Code', monospace",
    '--radius-sm': '4px',
    '--radius-md': '8px',
    '--radius-lg': '12px',
    '--shadow-sm': '0 1px 3px rgba(0,0,0,0.3)',
    '--shadow-md': '0 4px 12px rgba(0,0,0,0.4)',
    '--shadow-lg': '0 8px 30px rgba(0,0,0,0.5)',
    '--transition-fast': '0.15s ease',
    '--transition-normal': '0.25s ease'
  }
};

export function applyTheme(name = 'nexusDark') {
  const theme = THEMES[name] || THEMES.nexusDark;
  const root = document.documentElement;
  for (const [key, value] of Object.entries(theme)) {
    root.style.setProperty(key, value);
  }
}
