'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const source = fs.readFileSync(require.resolve('../session-store.js'), 'utf8');
const window = {};
vm.runInNewContext(source, { window, Date });
const create = window.MandarinConversationSessionStore.create;

class FakeStorage {
  constructor() { this.data = new Map(); this.failSet = false; this.failGet = false; this.setCalls = 0; }
  getItem(key) { if (this.failGet) throw new Error('storage unavailable'); return this.data.has(key) ? this.data.get(key) : null; }
  setItem(key, value) {
    this.setCalls++;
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
  const archived = store.listCompleted();
  assert.equal(archived.length, 1);
  assert.equal(archived[0].session.responses[3].followup.hanzi, '九块钱一斤，不能再便宜了。');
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

// 5. Legacy sessions without a revision remain compatible with revision 1.
{
  const storage = new FakeStorage();
  const legacy = sample(4);
  delete legacy.session_revision;
  const store = create(storage);
  storage.setItem(store.key, JSON.stringify({ version: 1, status: 'active', session: legacy }));
  assert.equal(store.load().session_revision, 1);
  assert.equal(window.MandarinConversationSessionStore.validateForConversation(
    store.load(), { session_revision: 1, turns: [{}, {}, {}, {}, {}, {}] }
  ).valid, true);
}

// 6. A content revision mismatch is rejected without deleting the saved session.
{
  const storage = new FakeStorage();
  const store = create(storage);
  assert.equal(store.save({ ...sample(4), session_revision: 1 }).ok, true);
  const before = storage.getItem(store.key);
  const validation = window.MandarinConversationSessionStore.validateForConversation(
    store.load(), { session_revision: 2, turns: [{}, {}, {}, {}, {}, {}] }
  );
  assert.equal(validation.valid, false);
  assert.match(validation.reason, /Versi materi/);
  assert.equal(storage.getItem(store.key), before);
}

// 7. Malformed response records and response keys at or beyond the active turn are rejected.
{
  const valid = sample(4);
  assert.equal(window.MandarinConversationSessionStore.isSession(valid), true);
  assert.equal(window.MandarinConversationSessionStore.isSession({
    ...valid, responses: { 2: { hanzi: '' } }
  }), false);
  assert.equal(window.MandarinConversationSessionStore.isSession({
    ...valid, responses: { 4: { hanzi: '你好' } }
  }), false);
  assert.equal(window.MandarinConversationSessionStore.isSession({
    ...valid, responses: { 2: { hanzi: '你好', followup: { pinyin: 'Nǐ hǎo' } } }
  }), false);
}

// 8. Valid sessions recover only when their turn and response map fit the conversation.
{
  const valid = sample(4);
  valid.session_revision = 3;
  const validation = window.MandarinConversationSessionStore.validateForConversation(
    valid, { session_revision: 3, turns: [{}, {}, {}, {}, {}, {}] }
  );
  assert.equal(validation.valid, true);
  assert.equal(window.MandarinConversationSessionStore.validateForConversation(
    valid, { session_revision: 3, turns: [{}, {}, {}] }
  ).valid, false);
}


// 8b. The engine-facing store exposes the validators used by resume recovery.
{
  const storage = new FakeStorage();
  const store = create(storage);
  const session = { ...sample(4), session_revision: 3 };
  assert.equal(store.save(session).ok, true);
  const restored = store.load();
  assert.equal(typeof store.isSession, 'function');
  assert.equal(typeof store.validateForConversation, 'function');
  assert.equal(store.isSession(restored), true);
  assert.equal(store.validateForConversation(
    restored, { session_revision: 3, turns: [{}, {}, {}, {}, {}, {}] }
  ).valid, true);
}

// 9. A malformed stored record cannot be overwritten without explicit authorization.
{
  const storage = new FakeStorage();
  const store = create(storage);
  const damaged = '{"version":1,"status":"active","session":{"conversation_id":"broken"';
  storage.setItem(store.key, damaged);
  assert.equal(store.load(), null);
  assert.equal(store.hasRecord(), true);
  assert.equal(store.getRawRecord(), damaged);
  const blocked = store.save(sample(4));
  assert.equal(blocked.ok, false);
  assert.equal(blocked.blocked, true);
  assert.equal(storage.getItem(store.key), damaged);
  assert.equal(store.save(sample(4), { replaceExisting: true }).ok, true);
  assert.equal(store.load().turn, 4);
}

// 10. An incompatible but structurally valid record also needs explicit replacement.
{
  const storage = new FakeStorage();
  const store = create(storage);
  const original = { ...sample(4), session_revision: 1 };
  assert.equal(store.save(original).ok, true);
  const before = storage.getItem(store.key);
  const reloaded = create(storage);
  assert.equal(reloaded.load().turn, 4);
  const guarded = reloaded.save(sample(5));
  assert.equal(guarded.ok, true, 'a loaded valid record may continue to autosave');
  assert.notEqual(storage.getItem(store.key), before);
}

// 11. Raw malformed JSON remains available even when parsing fails.
{
  const storage = new FakeStorage();
  const store = create(storage);
  const raw = '{not-json';
  storage.setItem(store.key, raw);
  assert.equal(store.load(), null);
  assert.equal(store.getRawRecord(), raw);
  assert.equal(store.save(sample(4)).blocked, true);
  assert.equal(store.getRawRecord(), raw);
}


const engineSource = fs.readFileSync(require.resolve('../engine.js'), 'utf8');
assert.match(engineSource, /persistConversationSession\(\);const completion=finalSnapshotSaved\?sessionStore\.complete\(\{title:c\.title\}\)/);
assert.match(engineSource, /function viewArchivedConversation\(entry\)/);
assert.match(engineSource, /function archivePendingConversation\(saved\)/);
assert.match(engineSource, /completedPending/);
assert.match(engineSource, /Simpan ke arsip/);
assert.match(engineSource, /sessionStore\.listCompleted\?\.\(\)/);
assert.match(engineSource, /Pilih semua untuk disalin/);

// 14. The UI must expose recovery on both entry points and require explicit replacement.
assert.match(engineSource, /function sessionRecoveryCard\(\)/);
assert.match(engineSource, /function home\(\)[\s\S]*?sessionRecoveryCard\(\)/);
assert.match(engineSource, /function conversations\(\)[\s\S]*?sessionRecoveryCard\(\)/);
assert.match(engineSource, /if\(sessionRecoveryRequired\|\|sessionStore\.hasReadFailure/);
assert.match(engineSource, /if\(sessionReplacementAuthorized\)return null/);
assert.match(engineSource, /sessionStore\.hasReadFailure\?\.\(\)/);
assert.match(engineSource, /if\(!readFailed\)box\.append\(btn\('Saya sudah menyimpan salinan/);
assert.match(engineSource, /replaceExisting:allowReplace\|\|!!activeSession/);
assert.match(engineSource, /area\.value=raw===null/);
assert.match(engineSource, /Jangan ganti — pertahankan sesi lama/);


// 12. A storage read failure is distinct from an empty store and blocks every replacement attempt.
{
  const storage = new FakeStorage();
  const damaged = '{"version":1,"status":"active","session":{"conversation_id":"keep-me"}}';
  storage.data.set(create(storage).key, damaged);
  storage.failGet = true;
  const store = create(storage);
  assert.equal(store.load(), null);
  assert.equal(store.hasReadFailure(), true);
  assert.equal(store.getRawRecord(), null);
  const beforeCalls = storage.setCalls;
  const blocked = store.save(sample(4), { replaceExisting: true });
  assert.equal(blocked.ok, false);
  assert.equal(blocked.blocked, true);
  assert.equal(blocked.readFailed, true);
  assert.equal(storage.setCalls, beforeCalls, 'must not write when old storage cannot be read');
  storage.failGet = false;
  assert.equal(storage.getItem(store.key), damaged, 'unreadable old data remains untouched');
}

// 13. A genuinely empty store remains writable for the first session.
{
  const storage = new FakeStorage();
  const store = create(storage);
  assert.equal(store.load(), null);
  assert.equal(store.hasReadFailure(), false);
  assert.equal(store.save(sample(4)).ok, true);
}

 
// 15. Completion fails closed if the saved active session cannot be read.
{
  const storage = new FakeStorage();
  const store = create(storage);
  assert.equal(store.save(sample(4)).ok, true);
  const before = storage.getItem(store.key);
  storage.failGet = true;
  const beforeCalls = storage.setCalls;
  const result = store.complete();
  assert.equal(result.ok, false);
  assert.equal(result.blocked, true);
  assert.equal(result.readFailed, true);
  assert.equal(storage.setCalls, beforeCalls, 'completion must not write after a read failure');
  storage.failGet = false;
  assert.equal(storage.getItem(store.key), before, 'the last active answers remain intact');
  assert.equal(create(storage).load().turn, 4);
}

// 16. Completion is blocked if the previously trusted active record disappeared or changed.
{
  const storage = new FakeStorage();
  const store = create(storage);
  assert.equal(store.save(sample(4)).ok, true);
  storage.data.delete(store.key);
  const beforeCalls = storage.setCalls;
  const missing = store.complete();
  assert.equal(missing.ok, false);
  assert.equal(missing.blocked, true);
  assert.equal(storage.setCalls, beforeCalls, 'missing record must not be replaced by a terminal marker');

  assert.equal(store.save(sample(4)).ok, true);
  storage.data.set(store.key, JSON.stringify({ version: 1, status: 'active', session: sample(2) }));
  const changedCalls = storage.setCalls;
  const changed = store.complete();
  assert.equal(changed.ok, false);
  assert.equal(changed.blocked, true);
  assert.equal(storage.setCalls, changedCalls, 'unexpected replacement must not be marked completed');
}

// 17. A completed marker is idempotent and is not rewritten.
{
  const storage = new FakeStorage();
  const store = create(storage);
  assert.equal(store.save(sample(4)).ok, true);
  assert.equal(store.complete().ok, true);
  const before = storage.getItem(store.key);
  const calls = storage.setCalls;
  assert.equal(store.complete().ok, true);
  assert.equal(storage.setCalls, calls);
  assert.equal(storage.getItem(store.key), before);
}


 // 18. Completion archives the final response before replacing the active marker.
{
  const storage = new FakeStorage();
  const store = create(storage);
  const completedSession = {
    conversation_id: 'c_shop_fruit', turn: 6,
    responses: {
      2: { hanzi: '两斤' },
      3: { hanzi: '可以便宜一点吗？', followup: { hanzi: '九块钱一斤。' } },
      5: { hanzi: '那我买两斤。', meaning: 'Saya beli dua jin.' }
    },
    updated_at: '2026-12-13T00:00:00.000Z'
  };
  assert.equal(store.save(completedSession).ok, true);
  assert.equal(store.complete({ title: 'Membeli buah' }).ok, true);
  const archive = store.listCompleted();
  assert.equal(archive.length, 1);
  assert.equal(archive[0].title, 'Membeli buah');
  assert.equal(archive[0].session.responses[5].hanzi, '那我买两斤。');
  assert.equal(create(storage).load(), null, 'archived session must not be restored as active');
}
 
// 19. If archive storage fails, the active session and its answers remain unchanged.
{
  const storage = new FakeStorage();
  const store = create(storage);
  const completedSession = { ...sample(5), updated_at: 'archive-failure-case' };
  assert.equal(store.save(completedSession).ok, true);
  const activeBefore = storage.getItem(store.key);
  storage.failSet = true;
  const result = store.complete({ title: 'Percakapan' });
  assert.equal(result.ok, false);
  assert.equal(result.archiveFailed, true);
  assert.equal(storage.getItem(store.key), activeBefore);
  storage.failSet = false;
  assert.equal(create(storage).load().turn, 5);
  assert.equal(store.listCompleted().length, 0);
}

// 20. Retrying completion after archive succeeds but terminal marker fails does not duplicate archive.
{
  class SelectiveStorage extends FakeStorage {
    setItem(key, value) {
      this.setCalls++;
      if (key === this.key && this.failActiveWrite) throw new Error('active marker write failed');
      this.data.set(key, String(value));
    }
  }
  const storage = new SelectiveStorage();
  const store = create(storage);
  storage.key = store.key;
  assert.equal(store.save({ ...sample(5), updated_at: 'retry-case' }).ok, true);
  storage.failActiveWrite = true;
  const first = store.complete();
  assert.equal(first.ok, false);
  assert.equal(first.archiveSaved, true);
  assert.equal(store.listCompleted().length, 1);
  assert.equal(create(storage).load(), null, 'archived session must not resume if only marker write failed');
  storage.failActiveWrite = false;
  const second = store.complete();
  assert.equal(second.ok, true);
  assert.equal(store.listCompleted().length, 1);
}

// 21. Re-entering the same conversation resumes; choosing another requires confirmation.
{
  const engine = fs.readFileSync(require.resolve('../engine.js'), 'utf8');
  assert.match(engine, /if\(activeSession&&activeSession\.conversation_id===c\.id&&!sessionReplacementAuthorized\)\{resumeConversation\(\);return\}/);
  assert.match(engine, /if\(activeSession&&!sessionReplacementAuthorized&&!confirm\('Ada percakapan lain yang belum selesai/);
  assert.match(engine, /responseCount:Object\.keys\(x\.responses\|\|\{\}\)\.length/);
  assert.match(engine, /saved\.responseCount\+' jawaban/);
}

// 22. A failed resume must be visible, and an explicitly authorized replacement must not be intercepted.
{
  const engine = fs.readFileSync(require.resolve('../engine.js'), 'utf8');
  assert.match(engine, /activeSession&&activeSession\.conversation_id===c\.id&&!sessionReplacementAuthorized/);
  assert.match(engine, /if\(!saved\)\{if\(sessionRecoveryRequired\|\|sessionWarning\|\|sessionStore\.getWarning\(\)\)render\(\)/);
  assert.match(engine, /else alert\('Sesi percakapan tidak dapat dipulihkan\. Tidak ada data yang dihapus\.'/);
  assert.match(engine, /if\(activeSession&&!sessionReplacementAuthorized&&!confirm/);
  assert.match(engine, /if\(sessionReplacementAuthorized&&!confirm/);
}

console.log('PASS: restart recovery, isolated progress, terminal marker, storage-failure preservation, legacy revisions, revision mismatch, response validation, fail-closed completion, and completed-session archival.');
