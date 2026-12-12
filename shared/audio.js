/* ═══════════════════════════════════════════════════════════════
   shared/audio.js — Mandarin Interaktif
   Prioritas offline: Windows SAPI melalui server lokal yang dijalankan
   oleh Buka_Mandarin_Offline.bat. Jika halaman dibuka langsung dari
   file://, gunakan SpeechSynthesis browser (jika tersedia).
═══════════════════════════════════════════════════════════════ */

const AudioTTS = {
  RATE_SLOW: 0.8,
  RATE_NORMAL: 1.0,
  rate: 0.8,
  voice: null,
  mode: 'auto',
};

let audioClientId = 'tab-' + createAudioId();
let audioSequence = 0;
let activeAudioPlayback = null;

function createAudioId() {
  if (window.crypto && typeof window.crypto.randomUUID === 'function') {
    return window.crypto.randomUUID().replace(/-/g, '');
  }
  return Date.now().toString(36) + Math.random().toString(36).slice(2);
}

// Kecepatan audio dipakai bersama oleh halaman yang memuat audio.js.
try {
  const savedRate = localStorage.getItem('mandarin_audio_rate_v1');
  if (savedRate === '0.8' || savedRate === '1') AudioTTS.rate = Number(savedRate);
} catch (_) {}

function isMandarinLocalServer() {
  return location.protocol === 'http:' &&
    (location.hostname === '127.0.0.1' || location.hostname === 'localhost');
}

function pickMandarinVoice() {
  if (!('speechSynthesis' in window)) return null;
  const voices = window.speechSynthesis.getVoices() || [];
  return voices.find(v => v.lang === 'zh-CN') ||
    voices.find(v => v.lang && v.lang.toLowerCase().startsWith('zh')) || null;
}

function initAudioVoices() {
  if (!('speechSynthesis' in window)) return;
  AudioTTS.voice = pickMandarinVoice();
  const refreshVoice = () => {
    AudioTTS.voice = pickMandarinVoice();
  };
  if (typeof window.speechSynthesis.addEventListener === 'function') {
    window.speechSynthesis.addEventListener('voiceschanged', refreshVoice);
  } else {
    window.speechSynthesis.onvoiceschanged = refreshVoice;
  }
}

function nextAudioSequence() {
  audioSequence += 1;
  return audioSequence;
}

function createPlaybackId() {
  return createAudioId();
}

/**
 * Hentikan audio yang dimulai oleh halaman ini.
 * Pada server Windows, identitas playback mencegah Stop dari halaman/tab
 * lama menghentikan suara baru milik halaman/tab lain.
 */
async function stopAudio(opts = {}) {
  const playback = activeAudioPlayback;
  activeAudioPlayback = null;

  if ('speechSynthesis' in window) {
    try { window.speechSynthesis.cancel(); } catch (_) {}
  }

  if (!playback || !playback.localServer || !isMandarinLocalServer()) return;

  const sequence = nextAudioSequence();
  try {
    const response = await fetch('/__tts/stop', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        clientId: audioClientId,
        sequence,
        playbackId: playback.playbackId
      }),
      keepalive: Boolean(opts.keepalive)
    });
    const result = await response.json();
    if ((!response.ok || !result.ok) && !opts.silent) {
      showToast('⚠ Gagal menghentikan suara offline.', 'error');
    }
    return result;
  } catch (_) {
    if (!opts.silent) {
      showToast('⚠ Tidak dapat menghubungi layanan suara offline.', 'error');
    }
    return null;
  }
}

async function speak(text, opts = {}) {
  if (!text) return;

  // Saat dibuka melalui peluncur, gunakan Microsoft Huihui via Windows SAPI.
  if (isMandarinLocalServer()) {
    const playbackId = createPlaybackId();
    const sequence = nextAudioSequence();
    activeAudioPlayback = { localServer: true, playbackId, sequence };

    try {
      const response = await fetch('/__tts/speak', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          clientId: audioClientId,
          sequence,
          playbackId,
          text: String(text),
          rate: opts.rate || AudioTTS.rate
        })
      });
      const result = await response.json();
      if (!response.ok || !result.ok) {
        if (activeAudioPlayback && activeAudioPlayback.playbackId === playbackId) {
          activeAudioPlayback = null;
        }
        if (!result.stale) {
          showToast('⚠ Suara offline gagal: ' + (result.error || 'kesalahan layanan.'), 'error');
        }
      }
    } catch (_) {
      if (activeAudioPlayback && activeAudioPlayback.playbackId === playbackId) {
        activeAudioPlayback = null;
      }
      showToast('⚠ Layanan suara offline tidak aktif. Tutup halaman dan jalankan Buka_Mandarin_Offline.bat.', 'error');
    }
    return;
  }

  // Mode pembukaan HTML langsung: gunakan voice browser jika tersedia.
  if (!('speechSynthesis' in window)) {
    showToast('⚠ Browser tidak mendukung Text-to-Speech.', 'error');
    return;
  }

  const voice = AudioTTS.voice || pickMandarinVoice();
  if (!voice) {
    showToast('⚠ Voice Mandarin browser tidak tersedia. Buka aplikasi melalui Buka_Mandarin_Offline.bat untuk memakai Microsoft Huihui.', 'error');
    return;
  }

  window.speechSynthesis.cancel();
  const utter = new SpeechSynthesisUtterance(String(text));
  utter.lang = 'zh-CN';
  utter.rate = opts.rate || AudioTTS.rate;
  utter.voice = voice;
  activeAudioPlayback = { localServer: false, utterance: utter };
  utter.onend = () => {
    if (activeAudioPlayback && activeAudioPlayback.utterance === utter) {
      activeAudioPlayback = null;
    }
  };
  utter.onerror = event => {
    if (activeAudioPlayback && activeAudioPlayback.utterance === utter) {
      activeAudioPlayback = null;
    }
    if (event.error !== 'interrupted') showToast('⚠ Gagal memutar suara.', 'error');
  };
  window.speechSynthesis.speak(utter);
}

function toggleAudioRate() {
  AudioTTS.rate = AudioTTS.rate === AudioTTS.RATE_SLOW
    ? AudioTTS.RATE_NORMAL
    : AudioTTS.RATE_SLOW;
  try { localStorage.setItem('mandarin_audio_rate_v1', String(AudioTTS.rate)); } catch (_) {}

  document.querySelectorAll('.audio-speed-btn').forEach(btn => {
    const isSlow = AudioTTS.rate === AudioTTS.RATE_SLOW;
    btn.textContent = isSlow ? '🐢' : '🐇';
    btn.title = isSlow
      ? 'Kecepatan: Lambat (klik untuk normal)'
      : 'Kecepatan: Normal (klik untuk lambat)';
  });
}

// Perpindahan dokumen menghentikan bacaan panjang, termasuk navigasi navbar.
window.addEventListener('pagehide', () => {
  stopAudio({ keepalive: true, silent: true });
});

document.addEventListener('DOMContentLoaded', initAudioVoices);
