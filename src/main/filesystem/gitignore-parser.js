// src/main/filesystem/gitignore-parser.js — Simple .gitignore pattern matching
function shouldIgnore(relPath, rules) {
  if (!rules || rules.length === 0) return false;

  const normalized = relPath.replace(/\\/g, '/');

  for (const rule of rules) {
    const trimmed = rule.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;

    // Handle negation
    const negate = trimmed.startsWith('!');
    const pattern = negate ? trimmed.slice(1) : trimmed;

    if (matchPattern(normalized, pattern)) {
      if (negate) return false;
      return true;
    }
  }
  return false;
}

function matchPattern(filePath, pattern) {
  // Remove trailing slash (directory indicator)
  let p = pattern.replace(/\/$/, '');

  // Convert glob to regex
  let regex = p
    .replace(/\./g, '\\.')        // Escape dots
    .replace(/\*\*/g, '{{GLOB}}') // Preserve **
    .replace(/\*/g, '[^/]*')      // Single * = anything except /
    .replace(/\?/g, '[^/]')       // ? = single char
    .replace(/{{GLOB}}/g, '.*');  // ** = anything

  // If pattern doesn't contain /, match against basename
  if (!pattern.includes('/')) {
    const basename = filePath.split('/').pop();
    return new RegExp(`^${regex}$`).test(basename);
  }

  return new RegExp(`(^|/)${regex}($|/)`).test(filePath);
}

module.exports = { shouldIgnore };
