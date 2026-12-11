/* ═══════════════════════════════════════════════════════════════
   shared/audio.js — Mandarin Interaktif
   Prioritas offline: Windows SAPI melalui server lokal yang dijalankan
   oleh Buka_Mandarin_Offline.bat. Jika halaman dibuka langsung dari
   file://, gunakan SpeechSynthesis browser (jika tersedia).

   Urutan script:
     1) shared/core.js
     2) shared/pinyin.js
     3) shared/audio.js
═══════════════════════════════════════════════════════════════ */

const AudioTTS = {
  RATE_SLOW: 0.8,
  RATE_NORMAL: 1.0,
  rate: 0.8,
  voice: null,
  mode: 'auto',
};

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

async function speak(text, opts = {}) {
  if (!text) return;

  // Saat dibuka melalui peluncur, gunakan Microsoft Huihui via Windows SAPI.
  // Ini menghindari ketergantungan pada voice Google Chrome yang online.
  if (isMandarinLocalServer()) {
    try {
      const response = await fetch('/__tts/speak', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: String(text),
          rate: opts.rate || AudioTTS.rate
        })
      });
      const result = await response.json();
      if (!response.ok || !result.ok) {
        showToast('⚠ Suara offline gagal: ' + (result.error || 'kesalahan layanan.'), 'error');
      }
    } catch (error) {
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
  utter.onerror = event => {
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

document.addEventListener('DOMContentLoaded', initAudioVoices);
