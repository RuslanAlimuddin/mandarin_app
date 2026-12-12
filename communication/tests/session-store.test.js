'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const source = fs.readFileSync(require.resolve('../session-store.js'), 'utf8');
const window = {};
vm.runInNewContext(source, { window, Date });
const create = window.MandarinConversationSessionStore.create;

class FakeStorage {
  constructor() { this.data = new Map(); this.failSet = false; }
  getItem(key) { return this.data.has(key) ? this.data.get(key) : null; }
  setItem(key, value) {
    if (this.failSet) throw new Error('quota exceeded');
    this.data.set(key, String(value));
  }
}
const sample = (turn = 2) => ({
  conversation_id: 'c_shop_fruit', turn,
  responses: {
    2: { hanzi: '两斤', followup: { hanzi: '好的，两斤。' } },
    3: { hanzi: '可以便宜一点吗？', followup: {
      hanzi: '九块钱一斤，不能再便宜了。'
    } }
  },
  updated_at: '2026-12-12T16:00:00.000Z'
});

// 1. A browser restart restores the exact active turn and prior answers.
{
  const storage = new FakeStorage();
  assert.equal(create(storage).save(sample(4)).ok, true);
  const restored = create(storage).load();
  assert.equal(restored.turn, 4);
  assert.equal(restored.responses[3].followup.hanzi, '九块钱一斤，不能再便宜了。');
}

// 2. Negotiated price is retained independently from the learning-progress record.
{
  const storage = new FakeStorage();
  storage.setItem('mandarin_communication_progress_v1', JSON.stringify({ 'drill:d_name_1': true }));
  const store = create(storage);
  assert.equal(store.save(sample(4)).ok, true);
  const progress = JSON.parse(storage.getItem('mandarin_communication_progress_v1'));
  assert.equal(progress['drill:d_name_1'], true);
  assert.equal(store.load().responses[3].followup.hanzi.includes('九块钱一斤'), true);
}

// 3. Completing a session writes a terminal marker, so an old active session is not resumed.
{
  const storage = new FakeStorage();
  const store = create(storage);
  assert.equal(store.save(sample(5)).ok, true);
  assert.equal(store.complete().ok, true);
  assert.equal(create(storage).load(), null);
  assert.equal(JSON.parse(storage.getItem(store.key)).status, 'completed');
  assert.equal(store.hasRecord(), true, 'terminal marker must block stale legacy-session migration');
}

// 4. Storage failures are reported and do not silently erase the last valid session.
{
  const storage = new FakeStorage();
  const store = create(storage);
  assert.equal(store.save(sample(4)).ok, true);
  const before = storage.getItem(store.key);
  storage.failSet = true;
  const failedSave = store.save(sample(5));
  assert.equal(failedSave.ok, false);
  assert.equal(storage.getItem(store.key), before);
  const failedCompletion = store.complete();
  assert.equal(failedCompletion.ok, false);
  assert.equal(create(storage).load().turn, 4);
}
console.log('PASS: restart recovery, isolated progress, completed-session marker, and storage-failure preservation.');
