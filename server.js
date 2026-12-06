const path = require('node:path');
const express = require('express');
const db = require('./db');
const { validISODate } = require('./validation');

const app = express();
const categories = ['Produce', 'Dairy', 'Meat & Seafood', 'Pantry', 'Frozen', 'Bakery', 'Other'];

app.disable('x-powered-by');
app.use(express.json({ limit: '16kb' }));
app.use(express.static(path.join(__dirname, 'public')));

app.get('/api/items', async (_req, res, next) => {
  try { res.json(await db.list()); } catch (error) { next(error); }
});

app.post('/api/items', async (req, res, next) => {
  try {
    const name = typeof req.body?.name === 'string' ? req.body.name.trim() : '';
    const category = req.body?.category;
    const quantity = Number(req.body?.quantity);
    const expires_on = req.body?.expires_on;
    if (!name || name.length > 90 || !categories.includes(category)
      || !Number.isInteger(quantity) || quantity < 1 || quantity > 1000
      || !validISODate(expires_on)) {
      return res.status(400).json({ error: 'Enter a name, category, quantity, and valid expiration date.' });
    }
    const item = await db.create({ name, category, quantity, expires_on });
    res.status(201).json(item);
  } catch (error) { next(error); }
});

app.patch('/api/items/:id/status', async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const status = req.body?.status;
    if (!Number.isSafeInteger(id) || id < 1 || !['active', 'used', 'wasted'].includes(status)) {
      return res.status(400).json({ error: 'Invalid item or status.' });
    }
    const updated = await db.setStatus(id, status);
    if (!updated) return res.status(404).json({ error: 'Item not found.' });
    res.json(updated);
  } catch (error) { next(error); }
});

app.delete('/api/items/:id', async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isSafeInteger(id) || id < 1) return res.status(400).json({ error: 'Invalid item.' });
    if (!await db.remove(id)) return res.status(404).json({ error: 'Item not found.' });
    res.status(204).end();
  } catch (error) { next(error); }
});

app.get('/health', (_req, res) => res.json({ ok: true }));

app.use((error, _req, res, _next) => {
  console.error(error);
  res.status(500).json({ error: 'Something went wrong. Please try again.' });
});

async function start() {
  // A free Render web service does not have persistent local file storage.
  if (process.env.RENDER && !process.env.DATABASE_URL) {
    throw new Error('Set DATABASE_URL to a persistent Postgres database before deploying on Render.');
  }
  await db.init();
  const port = Number(process.env.PORT) || 3000;
  app.listen(port, '0.0.0.0', () => {
    console.log(`FreshTrack running at http://localhost:${port}`);
    console.log(`Database: ${db.usingPostgres ? 'PostgreSQL' : 'local SQLite'}`);
  });
}

if (require.main === module) start().catch(e => { console.error(e); process.exit(1); });
module.exports = { app, start };
