(() => {
'use strict';
const KEY = 'mandarin_communication_active_session_v1';
const ARCHIVE_KEY = 'mandarin_communication_completed_sessions_v1';
const isPlainObject = value => !!value && typeof value === 'object' && !Array.isArray(value);
const isResponse = value => isPlainObject(value) &&
  typeof value.hanzi === 'string' && value.hanzi.trim().length > 0 &&
  (value.pinyin === undefined || typeof value.pinyin === 'string') &&
  (value.meaning === undefined || typeof value.meaning === 'string') &&
  (value.skip_next_turn === undefined || typeof value.skip_next_turn === 'boolean') &&
  (value.followup === undefined || value.followup === null ||
    (isPlainObject(value.followup) &&
      typeof value.followup.hanzi === 'string' && value.followup.hanzi.trim().length > 0 &&
      (value.followup.pinyin === undefined || typeof value.followup.pinyin === 'string') &&
      (value.followup.meaning === undefined || typeof value.followup.meaning === 'string')));
const isSession = value => {
  if (!isPlainObject(value) || typeof value.conversation_id !== 'string' ||
      !value.conversation_id || !Number.isInteger(value.turn) || value.turn < 0 ||
      (value.session_revision !== undefined &&
        (!Number.isInteger(value.session_revision) || value.session_revision < 1)) ||
      !isPlainObject(value.responses)) return false;
  return Object.keys(value.responses).every(key => {
    if (!/^(0|[1-9][0-9]*)$/.test(key)) return false;
    const index = Number(key);
    return Number.isSafeInteger(index) && index < value.turn &&
      isResponse(value.responses[key]);
  });
};
// Increment conversation.session_revision whenever its turns or response semantics change.
const validateForConversation = (session, conversation) => {
  if (!isSession(session)) return { valid: false, reason: 'Struktur jawaban atau indeks giliran sesi tidak valid.' };
  if (!isPlainObject(conversation) || !Array.isArray(conversation.turns))
    return { valid: false, reason: 'Materi percakapan tidak tersedia.' };
  if (session.turn >= conversation.turns.length)
    return { valid: false, reason: 'Indeks giliran sesi tidak cocok dengan materi percakapan.' };
  const savedRevision = session.session_revision === undefined ? 1 : session.session_revision;
  const currentRevision = conversation.session_revision === undefined ? 1 : conversation.session_revision;
  if (!Number.isInteger(currentRevision) || currentRevision < 1 || savedRevision !== currentRevision)
    return { valid: false, reason: 'Versi materi percakapan berubah. Sesi lama dipertahankan dan tidak dipulihkan otomatis.' };
  return { valid: true, reason: '' };
};
function create(storage) {
  let warning = '';
  let trustedRecord = false;
  let trustedRawRecord = null;
  let readFailed = false;
  const getRawRecord = () => {
    try { const raw = storage.getItem(KEY); readFailed = false; return raw; }
    catch (error) {
      readFailed = true;
      warning = 'Penyimpanan sesi tidak dapat dibaca; data lama dipertahankan.';
      return null;
    }
  };
  const read = () => {
    try {
      const raw = getRawRecord();
      if (!raw) { trustedRecord = false; trustedRawRecord = null; return null; }
      const record = JSON.parse(raw);
      if (!record || record.version !== 1 ||
          (record.status !== 'active' && record.status !== 'completed')) {
        warning = 'Format sesi tersimpan tidak dikenali; data asli dipertahankan.';
        trustedRecord = false;
        trustedRawRecord = null;
        return null;
      }
      if (record.status === 'completed') { trustedRecord = true; trustedRawRecord = raw; return null; }
      if (!isSession(record.session)) {
        warning = 'Isi sesi tersimpan tidak valid; data asli dipertahankan.';
        trustedRecord = false;
        trustedRawRecord = null;
        return null;
      }
      // If the archive write succeeded but the terminal-marker write failed,
      // recognize the archived snapshot and never resume it as an active session.
      try {
        const archiveRaw = storage.getItem(ARCHIVE_KEY);
        if (archiveRaw !== null) {
          const archive = JSON.parse(archiveRaw);
          const archiveId = record.session.conversation_id + ':' +
            (record.session.updated_at || JSON.stringify(record.session.responses));
          if (Array.isArray(archive) && archive.some(item =>
            item && item.status === 'completed' && item.archive_id === archiveId)) {
            trustedRecord = true;
            trustedRawRecord = raw;
            return null;
          }
        }
      } catch (error) {
        warning = 'Arsip percakapan tidak dapat diperiksa; sesi aktif tidak dipulihkan otomatis.';
        trustedRecord = false;
        trustedRawRecord = null;
        return null;
      }
      const session = { ...record.session,
        session_revision: record.session.session_revision === undefined ? 1 : record.session.session_revision };
      trustedRecord = true;
      trustedRawRecord = raw;
      return session;
    } catch (error) {
      warning = 'Sesi tidak dapat dibaca; data asli dipertahankan.';
      trustedRecord = false;
      trustedRawRecord = null;
      return null;
    }
  };
  const save = (session, options = {}) => {
    if (!isSession(session)) return { ok: false, message: 'Format sesi tidak valid.' };
    const raw = getRawRecord();
    if (readFailed) {
      warning = 'Penyimpanan sesi gagal dibaca. Penggantian diblokir untuk melindungi data lama.';
      return { ok: false, message: warning, blocked: true, readFailed: true };
    }
    if (raw !== null && !trustedRecord && options.replaceExisting !== true) {
      warning = 'Sesi lama belum diamankan. Salin atau tinjau data lama dan pilih penggantian secara sadar terlebih dahulu.';
      return { ok: false, message: warning, blocked: true };
    }
    const normalized = { ...session,
      session_revision: session.session_revision === undefined ? 1 : session.session_revision };
    try {
      storage.setItem(KEY, JSON.stringify({ version: 1, status: 'active', session: normalized }));
      trustedRecord = true;
      trustedRawRecord = JSON.stringify({ version: 1, status: 'active', session: normalized });
      warning = '';
      return { ok: true };
    } catch (error) {
      warning = 'Sesi tidak tersimpan. Jangan tutup aplikasi sebelum menyalin jawaban.';
      return { ok: false, message: warning };
    }
  };
  const complete = (metadata = {}) => {
    const raw = getRawRecord();
    if (readFailed) {
      warning = 'Penyimpanan sesi gagal dibaca. Arsip tidak dibuat dan data lama tetap aman.';
      return { ok: false, message: warning, blocked: true, readFailed: true };
    }
    if (raw === null || !trustedRecord || raw !== trustedRawRecord) {
      warning = 'Catatan sesi tidak lagi cocok dengan data tepercaya. Penyelesaian diblokir agar data lama tidak tertimpa.';
      return { ok: false, message: warning, blocked: true };
    }
    let record;
    try { record = JSON.parse(raw); } catch (error) { record = null; }
    if (record && record.version === 1 && record.status === 'completed') {
      trustedRecord = true;
      trustedRawRecord = raw;
      return { ok: true, alreadyCompleted: true, archived: !!record.archive_id };
    }
    if (!record || record.version !== 1 || record.status !== 'active' || !isSession(record.session)) {
      warning = 'Catatan sesi tidak valid. Arsip tidak dibuat dan data asli dipertahankan.';
      trustedRecord = false;
      trustedRawRecord = null;
      return { ok: false, message: warning, blocked: true };
    }
    let archive;
    try {
      const archiveRaw = storage.getItem(ARCHIVE_KEY);
      archive = archiveRaw === null ? [] : JSON.parse(archiveRaw);
      if (!Array.isArray(archive) || archive.some(item =>
        !isPlainObject(item) || item.version !== 1 || item.status !== 'completed' ||
        !isSession(item.session))) throw new Error('invalid archive');
    } catch (error) {
      warning = 'Arsip percakapan tidak dapat dibaca atau formatnya rusak. Sesi aktif tetap dipertahankan.';
      return { ok: false, message: warning, blocked: true, archiveFailed: true };
    }
    const session = record.session;
    const archiveId = session.conversation_id + ':' + (session.updated_at || JSON.stringify(session.responses));
    const exists = archive.some(item => item.archive_id === archiveId);
    const completedAt = new Date().toISOString();
    if (!exists) {
      archive.push({
        version: 1, status: 'completed', archive_id: archiveId,
        title: typeof metadata.title === 'string' ? metadata.title : session.conversation_id,
        completed_at: completedAt, session
      });
      try { storage.setItem(ARCHIVE_KEY, JSON.stringify(archive)); }
      catch (error) {
        warning = 'Arsip percakapan gagal disimpan. Sesi aktif dan seluruh jawaban tetap dipertahankan.';
        return { ok: false, message: warning, archiveFailed: true };
      }
    }
    try {
      const completed = JSON.stringify({ version: 1, status: 'completed', completed_at: completedAt, archive_id: archiveId });
      storage.setItem(KEY, completed);
      trustedRecord = true;
      trustedRawRecord = completed;
      warning = '';
      return { ok: true, archived: true, archiveId };
    } catch (error) {
      warning = 'Arsip tersimpan, tetapi penanda selesai gagal disimpan. Sesi aktif tetap tersedia; pengulangan penyelesaian tidak menggandakan arsip.';
      return { ok: false, message: warning, archiveSaved: true };
    }
  };
  const listCompleted = () => {
    try {
      const raw = storage.getItem(ARCHIVE_KEY);
      if (raw === null) return [];
      const archive = JSON.parse(raw);
      if (!Array.isArray(archive)) throw new Error('invalid archive');
      return archive.filter(item => item && item.version === 1 && item.status === 'completed' && isSession(item.session));
    } catch (error) {
      warning = 'Arsip percakapan tidak dapat dibaca.';
      return [];
    }
  };
  const hasRecord = () => { try { return storage.getItem(KEY) !== null; } catch (error) { warning = 'Penyimpanan sesi tidak dapat diperiksa; data lama dipertahankan.'; return true; } };
  return { load: read, save, complete, listCompleted, hasRecord, getRawRecord, hasReadFailure: () => readFailed, getWarning: () => warning, isSession, validateForConversation, key: KEY, archiveKey: ARCHIVE_KEY };
}
window.MandarinConversationSessionStore = { create, isSession, validateForConversation };
})();