// src/engine/EventBus.ts

type EventCallback = (...args: any[]) => void;

class Bus {
  private events: Record<string, EventCallback[]> = {};

  // Listen to an event
  public on(event: string, callback: EventCallback): void {
    if (!this.events[event]) {
      this.events[event] = [];
    }
    this.events[event].push(callback);
  }

  // Stop listening to an event
  public off(event: string, callback: EventCallback): void {
    if (!this.events[event]) return;
    this.events[event] = this.events[event].filter(cb => cb !== callback);
  }

  // Shout an event to the rest of the app
  public emit(event: string, ...args: any[]): void {
    if (!this.events[event]) return;
    this.events[event].forEach(callback => callback(...args));
  }
}

// Export as a singleton so the entire app shares the exact same bus
export const EventBus = new Bus();