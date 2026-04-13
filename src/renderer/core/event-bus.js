// src/renderer/core/event-bus.js — Client-side pub/sub event system
class EventBus {
  constructor() {
    this.listeners = {};
  }

  on(event, handler) {
    if (!this.listeners[event]) this.listeners[event] = [];
    this.listeners[event].push(handler);
    return () => this.off(event, handler);
  }

  off(event, handler) {
    if (!this.listeners[event]) return;
    this.listeners[event] = this.listeners[event].filter(h => h !== handler);
  }

  emit(event, ...args) {
    const handlers = this.listeners[event] || [];
    for (const handler of handlers) {
      try { handler(...args); } catch (err) {
        console.error(`[EventBus] Error in ${event}:`, err);
      }
    }
  }

  once(event, handler) {
    const wrapped = (...args) => {
      this.off(event, wrapped);
      handler(...args);
    };
    this.on(event, wrapped);
  }
}

export function initEventBus() {
  window.__eventBus = new EventBus();
}

export function getEventBus() {
  return window.__eventBus;
}
