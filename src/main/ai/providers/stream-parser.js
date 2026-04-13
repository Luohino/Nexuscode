// src/main/ai/providers/stream-parser.js — Universal SSE stream parser
async function parseSSEStream(body, opts = {}) {
  const reader = body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';
  let fullText = '';

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });

      // Process complete lines
      const lines = buffer.split('\n');
      buffer = lines.pop() || ''; // Keep incomplete line in buffer

      for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed || trimmed.startsWith(':')) continue; // Skip empty/comments

        if (trimmed.startsWith('data: ')) {
          const data = trimmed.slice(6);
          if (data === '[DONE]') continue;

          try {
            const parsed = JSON.parse(data);
            const token = opts.extractToken
              ? opts.extractToken(parsed)
              : parsed.choices?.[0]?.delta?.content || '';

            if (token) {
              fullText += token;
              opts.onToken?.(token);
            }
          } catch {
            // Skip malformed JSON chunks
          }
        }
      }
    }
  } catch (err) {
    if (err.name === 'AbortError') return;
    opts.onError?.(err);
  } finally {
    opts.onDone?.(fullText);
  }
}

module.exports = { parseSSEStream };
