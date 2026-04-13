// src/main/ai/agents/tool-agent.js — Executes actions (terminal, file edits, code gen)
const { bus } = require('../message-bus');
const { readFileContent, writeFileContent } = require('../../filesystem/file-ops');
const { exec } = require('child_process');
const { promisify } = require('util');

const execAsync = promisify(exec);

async function executeTool(action, params = {}) {
  bus.publish('tool:start', { action, params: Object.keys(params) });

  try {
    let result;
    switch (action) {
      case 'readFile':
        result = await readFileContent(params.path);
        break;

      case 'writeFile':
        result = await writeFileContent(params.path, params.content);
        break;

      case 'runCommand':
        result = await runCommand(params.command, params.cwd);
        break;

      case 'applyEdit':
        result = await applyEdit(params.path, params.oldText, params.newText);
        break;

      default:
        throw new Error(`Unknown tool action: ${action}`);
    }

    bus.publish('tool:done', { action, success: true });
    return result;

  } catch (err) {
    bus.publish('tool:error', { action, error: err.message });
    throw err;
  }
}

async function runCommand(command, cwd) {
  const { stdout, stderr } = await execAsync(command, {
    cwd: cwd || process.cwd(),
    timeout: 30000,
    maxBuffer: 1024 * 1024
  });
  return { stdout, stderr };
}

async function applyEdit(filePath, oldText, newText) {
  const file = await readFileContent(filePath);
  if (!file.content.includes(oldText)) {
    throw new Error('Old text not found in file');
  }
  const updated = file.content.replace(oldText, newText);
  return writeFileContent(filePath, updated);
}

module.exports = { executeTool };
