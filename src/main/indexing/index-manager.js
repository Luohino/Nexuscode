// src/main/indexing/index-manager.js — Orchestrates the indexing pipeline
const { Worker } = require('worker_threads');
const path = require('path');
const { IndexStore } = require('./index-store');
const { search } = require('./search-engine');

const store = new IndexStore();
let activeWorkers = [];

async function startIndexing(rootPath, win) {
  store.clear();
  killWorkers();

  // Report start
  win.webContents.send('index:progress', { phase: 'scanning', percent: 0 });

  // Scan files first (reuse file-scanner)
  const { scanProject } = require('../filesystem/file-scanner');
  const files = await scanProject(rootPath);

  win.webContents.send('index:progress', {
    phase: 'indexing', percent: 5, totalFiles: files.length
  });

  // Split into batches for worker threads
  const cpuCount = Math.max(1, require('os').cpus().length - 1);
  const batchSize = Math.ceil(files.length / cpuCount);
  const batches = [];
  for (let i = 0; i < files.length; i += batchSize) {
    batches.push(files.slice(i, i + batchSize));
  }

  // Spawn workers in parallel
  let completed = 0;
  const promises = batches.map((batch, idx) => {
    return new Promise((resolve, reject) => {
      const worker = new Worker(path.join(__dirname, 'index-worker.js'), {
        workerData: { files: batch, batchId: idx }
      });
      activeWorkers.push(worker);

      worker.on('message', (msg) => {
        if (msg.type === 'chunk') {
          store.addChunks(msg.chunks);
          completed += msg.processedCount;
          const percent = Math.round((completed / files.length) * 95) + 5;
          win.webContents.send('index:progress', { phase: 'indexing', percent, completed });
        }
      });

      worker.on('error', reject);
      worker.on('exit', resolve);
    });
  });

  await Promise.all(promises);
  activeWorkers = [];

  // Build search index
  store.buildIndex();
  win.webContents.send('index:complete', { totalFiles: files.length, totalChunks: store.size() });

  return { totalFiles: files.length, totalChunks: store.size() };
}

function searchIndex(query) {
  return search(query, store);
}

function killWorkers() {
  activeWorkers.forEach(w => w.terminate());
  activeWorkers = [];
}

module.exports = { startIndexing, searchIndex };
