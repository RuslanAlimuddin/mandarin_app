(() => {
'use strict';
const KEY = 'mandarin_communication_active_session_v1';
const isSession = value => !!value && typeof value === 'object' &&
  typeof value.conversation_id === 'string' &&
  Number.isInteger(value.turn) && value.turn >= 0 &&
  !!value.responses && typeof value.responses === 'object' && !Array.isArray(value.responses);
function create(storage) {
  let warning = '';
  const read = () => {
    try {
      const raw = storage.getItem(KEY);
      if (!raw) return null;
      const record = JSON.parse(raw);
      if (!record || record.version !== 1 ||
          (record.status !== 'active' && record.status !== 'completed')) {
        warning = 'Format sesi tersimpan tidak dikenali; data asli dipertahankan.';
        return null;
      }
      if (record.status === 'completed') return null;
      if (!isSession(record.session)) {
        warning = 'Isi sesi tersimpan tidak valid; data asli dipertahankan.';
        return null;
      }
      return record.session;
    } catch (error) {
      warning = 'Sesi tidak dapat dibaca; data asli dipertahankan.';
      return null;
    }
  };
  const save = session => {
    if (!isSession(session)) return { ok: false, message: 'Format sesi tidak valid.' };
    try {
      storage.setItem(KEY, JSON.stringify({ version: 1, status: 'active', session }));
      warning = '';
      return { ok: true };
    } catch (error) {
      warning = 'Sesi tidak tersimpan. Jangan tutup aplikasi sebelum menyalin jawaban.';
      return { ok: false, message: warning };
    }
  };
  const complete = () => {
    try {
      storage.setItem(KEY, JSON.stringify({
        version: 1, status: 'completed', completed_at: new Date().toISOString()
      }));
      warning = '';
      return { ok: true };
    } catch (error) {
      warning = 'Status selesai tidak dapat disimpan; sesi terakhir tetap dipertahankan.';
      return { ok: false, message: warning };
    }
  };
  const hasRecord = () => { try { return storage.getItem(KEY) !== null; } catch (error) { warning = 'Penyimpanan sesi tidak dapat diperiksa; data lama dipertahankan.'; return true; } };\n  return { load: read, save, complete, hasRecord, getWarning: () => warning, key: KEY };
}
window.MandarinConversationSessionStore = { create, isSession };
})();