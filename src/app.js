import express from 'express';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { JourneyStore } from './store.js';

const __dirname = dirname(fileURLToPath(import.meta.url));

const DEFAULT_SEED = [
  {
    title: 'Started my coding journey',
    notes: 'Set up the project and got the dev environment running.',
    tags: ['setup', 'milestone'],
  },
];

export function createApp({ store } = {}) {
  const app = express();
  const journal = store ?? new JourneyStore(DEFAULT_SEED);

  app.use(express.json());
  app.use(express.static(join(__dirname, '..', 'public')));

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', entries: journal.size });
  });

  app.get('/api/entries', (_req, res) => {
    res.json(journal.list());
  });

  app.post('/api/entries', (req, res) => {
    try {
      const entry = journal.add(req.body ?? {});
      res.status(201).json(entry);
    } catch (err) {
      res.status(err.status ?? 500).json({ error: err.message });
    }
  });

  app.delete('/api/entries/:id', (req, res) => {
    const removed = journal.remove(req.params.id);
    if (!removed) {
      res.status(404).json({ error: 'entry not found' });
      return;
    }
    res.status(204).end();
  });

  return app;
}
