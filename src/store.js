import { randomUUID } from 'node:crypto';

// In-memory data store for coding-journey entries.
// Kept intentionally simple so the app runs with zero external services.
export class JourneyStore {
  constructor(seed = []) {
    this.entries = new Map();
    for (const item of seed) {
      this.add(item);
    }
  }

  list() {
    return [...this.entries.values()].sort(
      (a, b) => new Date(b.createdAt) - new Date(a.createdAt),
    );
  }

  add({ title, notes = '', tags = [] }) {
    const cleanTitle = String(title ?? '').trim();
    if (!cleanTitle) {
      const err = new Error('title is required');
      err.status = 400;
      throw err;
    }
    const entry = {
      id: randomUUID(),
      title: cleanTitle,
      notes: String(notes ?? '').trim(),
      tags: Array.isArray(tags) ? tags.map((t) => String(t).trim()).filter(Boolean) : [],
      createdAt: new Date().toISOString(),
    };
    this.entries.set(entry.id, entry);
    return entry;
  }

  remove(id) {
    return this.entries.delete(id);
  }

  get size() {
    return this.entries.size;
  }
}
