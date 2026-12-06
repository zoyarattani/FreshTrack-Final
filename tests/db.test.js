const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { validISODate } = require('../validation');

test('validISODate accepts real dates and rejects invalid ones', () => {
  assert.equal(validISODate('2026-02-29'), false);
  assert.equal(validISODate('2026-12-07'), true);
  assert.equal(validISODate('2026-13-01'), false);
});

test('local database saves, edits, lists and deletes groceries', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'freshtrack-test-'));
  process.env.FRESHTRACK_DB_PATH = path.join(dir, 'test.sqlite');
  const db = require('../db');
  try {
    await db.init();
    const item = await db.create({name:'Milk',category:'Dairy',quantity:1,expires_on:'2026-12-07'});
    assert.equal(item.name, 'Milk');
    let items = await db.list();
    assert.equal(items.length, 1);
    assert.equal(items[0].expires_on, '2026-12-07');
    const changed = await db.setStatus(item.id, 'used');
    assert.equal(changed.status, 'used');
    assert.equal(await db.remove(item.id), true);
    items = await db.list();
    assert.equal(items.length, 0);
  } finally {
    delete process.env.FRESHTRACK_DB_PATH;
  }
});
