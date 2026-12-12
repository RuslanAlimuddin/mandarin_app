/* Pengaturan global Mandarin Interaktif.
   Dipasang pada navbar utama dan header halaman latihan.
   Menggunakan kembali kunci localStorage yang sudah dipakai aplikasi.
*/
(() => {
  'use strict';
  const FONT_KEY = 'mandarin_hanzi_font_v1';
  const SIZE_KEY = 'mandarin_hanzi_scale_v1';
  const RATE_KEY = 'mandarin_audio_rate_v1';
  const FONTS = ['sans', 'serif', 'kai', 'brush'];
  const SIZES = ['normal', 'large', 'larger'];
  const RATES = ['0.8', '1'];

  function readPreference(key, allowed, fallback) {
    try {
      const value = localStorage.getItem(key);
      return allowed.includes(value) ? value : fallback;
    } catch (_) { return fallback; }
  }

  function buildMenu() {
    const menu = document.createElement('details');
    menu.className = 'settings-menu';
    menu.id = 'global-settings';
    menu.innerHTML = `
      <summary class="settings-trigger" aria-label="Buka Pengaturan" title="Pengaturan"><span aria-hidden="true">⚙</span></summary>
      <div class="settings-panel" aria-label="Pengaturan global">
        <h2>Pengaturan</h2>
        <label for="global-hanzi-font">Jenis huruf Hanzi</label>
        <select id="global-hanzi-font">
          <option value="sans">Sans modern</option><option value="serif">Serif klasik</option>
          <option value="kai">Kai — tulisan tegak</option><option value="brush">Brush — kuas</option>
        </select>
        <label for="global-hanzi-size">Ukuran tampilan Hanzi</label>
        <select id="global-hanzi-size">
          <option value="normal">Normal</option><option value="large">Besar</option>
          <option value="larger">Lebih besar</option>
        </select>
        <label for="global-audio-rate">Kecepatan audio Mandarin</label>
        <select id="global-audio-rate">
          <option value="0.8">Lambat</option><option value="1">Normal</option>
        </select>
        <p class="settings-note">Pengaturan tersimpan di perangkat ini.</p>
      </div>`;
    return menu;
  }

  function initSettings() {
    if (document.getElementById('global-settings')) return;
    const nav = document.querySelector('.app-nav');
    const practiceHeader = document.querySelector('.practice-top');
    if (!nav && !practiceHeader) return;

    const menu = buildMenu();
    if (nav) {
      const links = nav.querySelector('.nav-links');
      if (links) links.insertAdjacentElement('afterend', menu);
      else nav.appendChild(menu);
    } else {
      menu.classList.add('settings-menu-practice');
      practiceHeader.appendChild(menu);
    }

    const fontSelect = menu.querySelector('#global-hanzi-font');
    const sizeSelect = menu.querySelector('#global-hanzi-size');
    const rateSelect = menu.querySelector('#global-audio-rate');
    const font = readPreference(FONT_KEY, FONTS, 'sans');
    let size = readPreference(SIZE_KEY, SIZES, 'normal');
    if (size === 'small') {
      size = 'normal';
      try { localStorage.setItem(SIZE_KEY, size); } catch (_) {}
    }
    const rate = readPreference(RATE_KEY, RATES, '0.8');

    fontSelect.value = font;
    sizeSelect.value = size;
    rateSelect.value = rate;
    document.documentElement.dataset.hanziFont = font;
    document.documentElement.dataset.hanziSize = size;
    if (typeof AudioTTS !== 'undefined') AudioTTS.rate = Number(rate);

    fontSelect.addEventListener('change', () => {
      if (!FONTS.includes(fontSelect.value)) return;
      document.documentElement.dataset.hanziFont = fontSelect.value;
      try { localStorage.setItem(FONT_KEY, fontSelect.value); } catch (_) {}
    });
    sizeSelect.addEventListener('change', () => {
      if (!SIZES.includes(sizeSelect.value)) return;
      document.documentElement.dataset.hanziSize = sizeSelect.value;
      try { localStorage.setItem(SIZE_KEY, sizeSelect.value); } catch (_) {}
    });
    rateSelect.addEventListener('change', () => {
      if (!RATES.includes(rateSelect.value)) return;
      if (typeof AudioTTS !== 'undefined') AudioTTS.rate = Number(rateSelect.value);
      try { localStorage.setItem(RATE_KEY, rateSelect.value); } catch (_) {}
    });

    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && menu.open) {
        menu.open = false;
        menu.querySelector('summary').focus();
      }
    });
    document.addEventListener('click', event => {
      if (menu.open && !menu.contains(event.target)) menu.open = false;
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initSettings, { once: true });
  } else {
    initSettings();
  }
})();
