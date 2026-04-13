// src/main/indexing/index-worker.js — Worker thread for parallel file processing
const { parentPort, workerData } = require('worker_threads');
const fs = require('fs');
const path = require('path');
const { chunkFile } = require('./chunker');

const { files, batchId } = workerData;
const BATCH_REPORT = 25; // Report progress every N files

async function processFiles() {
  const results = [];
  let processed = 0;

  for (const file of files) {
    try {
      const content = fs.readFileSync(file.path, 'utf-8');

      // Skip very large files (> 500KB)
      if (content.length > 500_000) {
        results.push({
          type: 'file', name: file.name, content: content.substring(0, 1000),
          filePath: file.path, fileName: file.name, relPath: file.relPath,
          ext: file.ext, line: 1
        });
      } else {
        const chunks = chunkFile(content, file.ext);
        for (const chunk of chunks) {
          results.push({
            ...chunk,
            filePath: file.path,
            fileName: file.name,
            relPath: file.relPath,
            ext: file.ext
          });
        }
      }
    } catch {
      // Skip unreadable files silently
    }

    processed++;

    // Send batch results periodically to avoid memory buildup
    if (processed % BATCH_REPORT === 0 || processed === files.length) {
      parentPort.postMessage({
        type: 'chunk',
        chunks: results.splice(0),
        processedCount: Math.min(BATCH_REPORT, processed),
        batchId
      });
    }
  }
}

processFiles();
