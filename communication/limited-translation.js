(() => {
'use strict';

const normalize = value => String(value || '').normalize('NFKC').replace(/[。！？!?，,、；;：:「」『』（）()\s]/g, '').toLowerCase();
const entries = new Map();
let trie = { next: Object.create(null), entries: [] };
let ready = false;

function add(hanzi, pinyin, meaning) {
  const source = String(hanzi).trim();
  const key = normalize(source);
  if (!key || !meaning) return;
  // Jangan mengubah satu karakter yang kebetulan berasal dari kalimat berpungtuasi menjadi entri kata tunggal.
  if (Array.from(key).length === 1 && Array.from(source).length !== 1) return;
  const item = { hanzi: source, pinyin: String(pinyin || '').trim(), meaning: String(meaning).trim() };
  const existing = entries.get(key) || [];
  if (!existing.some(x => x.meaning === item.meaning && x.pinyin === item.pinyin)) existing.push(item);
  entries.set(key, existing);
}

function collect(value) {
  if (!value || typeof value !== 'object') return;
  if (Array.isArray(value)) { value.forEach(collect); return; }
  if (typeof value.hanzi === 'string' && typeof value.meaning === 'string') add(value.hanzi, value.pinyin, value.meaning);
  if (typeof value.prompt_hanzi === 'string' && typeof value.prompt_meaning === 'string') add(value.prompt_hanzi, value.prompt_pinyin, value.prompt_meaning);
  Object.keys(value).forEach(key => collect(value[key]));
}

function build(data) {
  entries.clear();
  Object.keys(data || {}).forEach(key => collect(data[key]));
  // Satuan penting yang muncul di materi belanja; definisi dibuat eksplisit agar tidak salah diterjemahkan.
  add('斤', 'jīn', 'Satuan berat Tiongkok daratan; 1 斤 = 500 gram.');
  add('一斤', 'yì jīn', 'Satu 斤 (500 gram di Tiongkok daratan).');
  add('两斤', 'liǎng jīn', 'Dua 斤 (1 kilogram di Tiongkok daratan).');
  trie = { next: Object.create(null), entries: [] };
  entries.forEach((values, key) => {
    let node = trie;
    Array.from(key).forEach(char => {
      if (!node.next[char]) node.next[char] = { next: Object.create(null), entries: [] };
      node = node.next[char];
    });
    node.entries = values;
  });
  ready = true;
  return { entryCount: entries.size };
}

function longestPhrases(text) {
  const wholeKey = normalize(text);
  const chars = Array.from(wholeKey);
  const found = [];
  for (let i = 0; i < chars.length;) {
    let node = trie, best = null, bestEnd = i, j = i;
    while (j < chars.length && node.next[chars[j]]) {
      node = node.next[chars[j]];
      j++;
      if (node.entries.length && chars.slice(i, j).join('') !== wholeKey) { best = node.entries; bestEnd = j; }
    }
    if (best) {
      const hanzi = chars.slice(i, bestEnd).join('');
      found.push({ hanzi, entries: best });
      i = bestEnd;
    } else i++;
  }
  return found;
}

function make(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function ensureDialog() {
  let dialog = document.getElementById('limited-translation-dialog');
  if (dialog) return dialog;
  dialog = make('section', 'limited-translation-dialog');
  dialog.id = 'limited-translation-dialog';
  dialog.hidden = true;
  dialog.setAttribute('role', 'dialog');
  dialog.setAttribute('aria-modal', 'true');
  dialog.setAttribute('aria-labelledby', 'limited-translation-title');
  const header = make('div', 'limited-translation-header');
  const title = make('h2', '', 'Terjemahan materi');
  title.id = 'limited-translation-title';
  const close = make('button', 'limited-translation-close', 'Tutup');
  close.type = 'button';
  close.addEventListener('click', () => { dialog.hidden = true; });
  header.append(title, close);
  const body = make('div', 'limited-translation-body');
  body.id = 'limited-translation-body';
  const footer = make('div', 'limited-translation-footer');
  const link = make('a', 'foundation-link', 'Cari detail di Kamus');
  link.id = 'limited-translation-dictionary-link';
  link.href = 'kamus.html';
  footer.append(link);
  dialog.append(header, body, footer);
  document.body.append(dialog);
  dialog.addEventListener('click', event => { if (event.target === dialog) dialog.hidden = true; });
  return dialog;
}

function localizeWeightUnits(meaning) {
  let text = String(meaning || '');

  text = text.replace(
    /Satuan berat Tiongkok daratan;\s*1\s*斤\s*=\s*500\s*gram\.?/gi,
    'Satuan berat Tiongkok daratan; satuan ini setara dengan 500 gram.'
  );

  const toMetric = (value) => {
    const grams = Number(String(value).replace(',', '.')) * 500;
    if (!Number.isFinite(grams)) return value + ' 斤';
    if (grams >= 1000) {
      const kg = grams / 1000;
      const formatted = Number.isInteger(kg) ? String(kg) : String(Number(kg.toFixed(3))).replace('.', ',');
      return formatted + ' kilogram';
    }
    return String(Number(grams.toFixed(3))).replace('.', ',') + ' gram';
  };

  text = text.replace(/(\d+(?:[.,]\d+)?)\s*(?:斤|jin)/gi, (_, amount) => toMetric(amount));
  text = text.replace(/\bper\s+斤/gi, 'per 500 gram');
  text = text.replace(/\b[Ss]atu\s+斤/g, '500 gram');
  text = text.replace(/\b[Dd]ua\s+斤/g, '1 kilogram');
  text = text.replace(/斤\s*\(\s*500 gram\s*\)/g, '500 gram');
  text = text.replace(/斤\s*\(\s*1 kilogram\s*\)/g, '1 kilogram');
  text = text.replace(/\s*\(\s*500 gram\s*\)/g, '');
  return text.replace(/斤/g, '500 gram');
}

let lastTrigger = null;

function closeDialog(restoreFocus = false) {
  const dialog = document.getElementById('limited-translation-dialog');
  if (!dialog || dialog.hidden) return;
  dialog.hidden = true;
  if (restoreFocus && lastTrigger && lastTrigger.isConnected) lastTrigger.focus();
}

// Klik di luar popup menutupnya; klik pada pemicu baru tetap dapat membuka popup berikutnya.
document.addEventListener('pointerdown', event => {
  const dialog = document.getElementById('limited-translation-dialog');
  if (!dialog || dialog.hidden || dialog.contains(event.target)) return;
  closeDialog(false);
});

document.addEventListener('keydown', event => {
  if (event.key === 'Escape') closeDialog(true);
});

function show(text, trigger = null) {
  if (!ready || !String(text || '').trim()) return;
  const key = normalize(text);
  const exact = entries.get(key) || [];
  const phrases = longestPhrases(text).filter(x => normalize(x.hanzi) !== key);
  const dialog = ensureDialog();
  lastTrigger = trigger;
  const body = document.getElementById('limited-translation-body');
  body.replaceChildren();

  const heading = make('p', 'limited-translation-source', String(text).trim());
  body.append(heading);

  if (exact.length) {
    exact.forEach(item => {
      if (item.pinyin) body.append(make('p', 'limited-translation-pinyin', item.pinyin));
      body.append(make('p', 'limited-translation-meaning', localizeWeightUnits(item.meaning)));
    });
  } else if (!phrases.length) {
    body.append(make('p', 'muted', 'Terjemahan untuk teks ini belum tersedia dalam materi latihan yang terkontrol.'));
  }

  if (phrases.length) {
    body.append(make('h3', 'limited-translation-subtitle', 'Frasa dan kata yang dikenali'));
    phrases.forEach(phrase => {
      const group = make('div', 'limited-translation-phrase');
      group.append(make('strong', '', phrase.hanzi));
      phrase.entries.forEach(item => {
        if (item.pinyin) group.append(make('span', 'limited-translation-pinyin', item.pinyin));
        group.append(make('span', 'limited-translation-meaning', localizeWeightUnits(item.meaning)));
      });
      body.append(group);
    });
  }

  const link = document.getElementById('limited-translation-dictionary-link');
  link.href = 'kamus.html#search=' + encodeURIComponent(String(text).trim().replace(/[。！？!?，,]/g, ''));
  dialog.hidden = false;
  const close = dialog.querySelector('.limited-translation-close');
  if (close) close.focus();
}

function init(root) {
  if (!root || root.dataset.translationBound === 'true') return;
  root.dataset.translationBound = 'true';
  const selector = '.hanzi:not(.user-entered), .formula, .hint, .example-answer';
  const prepare = node => {
    if (!node || node.nodeType !== 1) return;
    if (node.matches(selector) && !node.closest('.user-entered')) {
      node.tabIndex = 0;
      node.setAttribute('role', 'button');
      node.setAttribute('aria-label', 'Lihat terjemahan: ' + node.textContent.trim());
    }
    node.querySelectorAll(selector).forEach(item => {
      if (!item.closest('.user-entered')) {
        item.tabIndex = 0;
        item.setAttribute('role', 'button');
        item.setAttribute('aria-label', 'Lihat terjemahan: ' + item.textContent.trim());
      }
    });
  };
  prepare(root);
  if (typeof MutationObserver === 'function') {
    const observer = new MutationObserver(records => records.forEach(record => record.addedNodes.forEach(prepare)));
    observer.observe(root, { childList: true, subtree: true });
  }
  root.addEventListener('click', event => {
    const target = event.target.closest(selector);
    if (target && root.contains(target) && !target.closest('.user-entered')) show(target.textContent, target);
  });
  root.addEventListener('keydown', event => {
    const target = event.target.closest(selector);
    if (target && root.contains(target) && !target.closest('.user-entered') && (event.key === 'Enter' || event.key === ' ')) {
      event.preventDefault();
      show(target.textContent, target);
    }
  });
}

window.MandarinLimitedTranslation = { build, init, show };
})();