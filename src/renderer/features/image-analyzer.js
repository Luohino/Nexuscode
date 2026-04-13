// src/renderer/features/image-analyzer.js — Send images to AI vision API
import { getEventBus } from '../core/event-bus.js';

export async function analyzeImage(base64Data, mimeType = 'image/png') {
  const bus = getEventBus();

  try {
    // Build a multimodal message with image
    const messages = [
      {
        role: 'user',
        content: [
          {
            type: 'text',
            text: 'Analyze this image. If it\'s a UI/screenshot, describe its components and suggest how to recreate it in code. If it\'s a diagram, explain the architecture.'
          },
          {
            type: 'image_url',
            image_url: { url: base64Data }
          }
        ]
      }
    ];

    // Use the AI chat system (Gemini vision or compatible provider)
    const result = await window.nexus.ai.chat(messages, {
      mode: 'reasoning',
      useContext: false
    });

    return result;

  } catch (err) {
    console.error('[ImageAnalyzer]', err);
    bus.emit('chat:send', `⚠ Image analysis failed: ${err.message}`);
  }
}

// Paste image from clipboard
export function initClipboardImage() {
  document.addEventListener('paste', async (e) => {
    const items = e.clipboardData?.items;
    if (!items) return;

    for (const item of items) {
      if (item.type.startsWith('image/')) {
        e.preventDefault();
        const blob = item.getAsFile();
        if (!blob) continue;

        const reader = new FileReader();
        reader.onload = () => {
          const bus = getEventBus();
          bus.emit('chat:toggle');
          setTimeout(() => {
            analyzeImage(reader.result, blob.type);
            bus.emit('chat:send', '📷 Analyzing pasted image...');
          }, 200);
        };
        reader.readAsDataURL(blob);
        break;
      }
    }
  });
}

// Auto-init clipboard listener
if (typeof document !== 'undefined') {
  initClipboardImage();
}
