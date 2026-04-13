// src/main/ai/message-bus.js — Pub/sub message bus for inter-agent communication
class MessageBus {
  constructor() {
    this.channels = {};
    this.history = [];
  }

  subscribe(channel, handler) {
    if (!this.channels[channel]) this.channels[channel] = [];
    this.channels[channel].push(handler);
    return () => {
      this.channels[channel] = this.channels[channel].filter(h => h !== handler);
    };
  }

  publish(channel, data) {
    const message = { channel, data, timestamp: Date.now() };
    this.history.push(message);
    // Keep last 100 messages
    if (this.history.length > 100) this.history.shift();

    const handlers = this.channels[channel] || [];
    for (const handler of handlers) {
      try { handler(data); } catch (err) {
        console.error(`[MessageBus] Error in ${channel}:`, err.message);
      }
    }
  }

  getHistory(channel, limit = 10) {
    return this.history
      .filter(m => !channel || m.channel === channel)
      .slice(-limit);
  }

  clear() {
    this.history = [];
  }
}

// Singleton instance shared across all agents
const bus = new MessageBus();
module.exports = { bus, MessageBus };
