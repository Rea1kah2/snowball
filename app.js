import {
  activeDays,
  addNote,
  deleteNote,
  emptyDoc,
  filterNotes,
  getReview,
  isoWeekKey,
  localDateKey,
  merge,
  normalizeDoc,
  notesByDate,
  notesInWeek,
  parseDateKey,
  shiftWeek,
  totalNotes,
  updateNote,
  upsertReview,
  visibleNotes,
  weekBounds
} from './lib/store.js';
import { getPrinciple, PRINCIPLES } from './lib/principles.js';

const STORAGE_KEY = 'snowball:v1';
const PASSCODE_KEY = 'snowball:passcode';

const TYPE_META = {
  learned: {
    label: 'Belajar',
    title: 'Belajar apa hari ini?',
    prompt: 'Insight baru, bacaan, obrolan, atau pelajaran kecil yang nempel hari ini.'
  },
  good: {
    label: 'Kebaikan',
    title: 'Udah berbuat baik apa?',
    prompt: 'Kebaikan kecil buat orang lain atau buat dirimu sendiri.'
  },
  better: {
    label: '1% lebih baik',
    title: '1% lebih baik di mana?',
    prompt: 'Satu langkah kecil yang bikin hari ini sedikit lebih baik dari kemarin.'
  },
  deeper: {
    label: 'Go deeper',
    title: 'Refleksi prinsip',
    prompt: 'Tulis refleksi jujur sesuai standarmu sendiri.'
  }
};

const ID_DAYS = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
const ID_MONTHS = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
];
const ID_MONTHS_SHORT = [
  'Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun',
  'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'
];

const state = {
  doc: loadDoc(),
  tab: 'today',
  jejakMode: 'timeline',
  calYear: new Date().getFullYear(),
  calMonth: new Date().getMonth(),
  selectedDate: null,
  searchQuery: '',
  weekKey: isoWeekKey(new Date()),
  activeSheet: null,
  editingNote: null,
  composingType: null,
  composingPrincipleId: null,
  activePrincipleId: null,
  syncStatus: getPasscode() ? 'idle' : 'local',
  syncTimer: null,
  toastTimer: null
};

const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => Array.from(document.querySelectorAll(sel));

function loadDoc() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? normalizeDoc(JSON.parse(raw)) : emptyDoc();
  } catch {
    return emptyDoc();
  }
}

function saveDoc(doc, { triggerSync = true, pulse = false } = {}) {
  state.doc = normalizeDoc(doc);
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state.doc));
  } catch (err) {
    showToast('Gagal menyimpan ke penyimpanan HP.');
    console.error(err);
  }
  render();
  if (pulse) pulseSnowball();
  if (triggerSync && getPasscode()) {
    scheduleSync();
  }
}

function getPasscode() {
  try {
    return localStorage.getItem(PASSCODE_KEY) || '';
  } catch {
    return '';
  }
}

function setPasscode(code) {
  try {
    if (code) localStorage.setItem(PASSCODE_KEY, code);
    else localStorage.removeItem(PASSCODE_KEY);
  } catch {}
}

function formatDateFull(dateKey) {
  const d = parseDateKey(dateKey);
  return `${ID_DAYS[d.getDay()]}, ${d.getDate()} ${ID_MONTHS_SHORT[d.getMonth()]} ${d.getFullYear()}`;
}

function formatDateHeading(dateKey) {
  const today = localDateKey();
  if (dateKey === today) return `Hari ini, ${formatDateShort(dateKey)}`;
  const yesterday = parseDateKey(today);
  yesterday.setDate(yesterday.getDate() - 1);
  if (dateKey === localDateKey(yesterday)) return `Kemarin, ${formatDateShort(dateKey)}`;
  return formatDateFull(dateKey);
}

function formatDateShort(dateKey) {
  const d = parseDateKey(dateKey);
  return `${d.getDate()} ${ID_MONTHS_SHORT[d.getMonth()]}`;
}

function formatTime(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

function showToast(msg) {
  const el = $('#toast');
  el.textContent = msg;
  el.hidden = false;
  clearTimeout(state.toastTimer);
  state.toastTimer = setTimeout(() => {
    el.hidden = true;
  }, 2400);
}

function pulseSnowball() {
  const wrap = document.querySelector('.snowball-visual');
  if (!wrap) return;
  wrap.classList.remove('pulse');
  void wrap.offsetWidth;
  wrap.classList.add('pulse');
}

/* ---------- Sync ---------- */

function setSyncStatus(mode, label) {
  state.syncStatus = mode;
  const el = $('#sync-status');
  el.dataset.state = mode;
  el.textContent = label;
}

function scheduleSync() {
  clearTimeout(state.syncTimer);
  state.syncTimer = setTimeout(() => {
    syncNow({ silent: true });
  }, 1500);
}

async function syncNow({ passcodeOverride, silent = false } = {}) {
  const code = passcodeOverride ?? getPasscode();
  if (!code) {
    setSyncStatus('local', 'Lokal aja');
    return { ok: false, reason: 'no-passcode' };
  }
  setSyncStatus('syncing', 'Menyinkronkan...');
  const headers = { Authorization: `Bearer ${code}` };

  try {
    const getRes = await fetch('/api/journal', { method: 'GET', headers });
    if (getRes.status === 401) {
      setPasscode('');
      setSyncStatus('local', 'Lokal aja');
      return { ok: false, status: 401, error: 'Passcode salah. Cek lagi atau lanjut pakai mode lokal.' };
    }
    if (!getRes.ok) {
      const errBody = await getRes.json().catch(() => ({}));
      throw new Error(errBody.error || `HTTP ${getRes.status}`);
    }
    const remoteDoc = await getRes.json();
    const merged = merge(state.doc, remoteDoc);

    const putRes = await fetch('/api/journal', {
      method: 'PUT',
      headers: { ...headers, 'Content-Type': 'application/json' },
      body: JSON.stringify(merged)
    });
    if (putRes.status === 401) {
      setPasscode('');
      setSyncStatus('local', 'Lokal aja');
      return { ok: false, status: 401, error: 'Passcode salah.' };
    }
    if (!putRes.ok) {
      const errBody = await putRes.json().catch(() => ({}));
      throw new Error(errBody.error || `HTTP ${putRes.status}`);
    }

    if (passcodeOverride) setPasscode(passcodeOverride);
    saveDoc(merged, { triggerSync: false });
    setSyncStatus('synced', 'Tersinkron');
    if (!silent) showToast('Catatan tersinkron ke cloud.');
    return { ok: true };
  } catch (err) {
    setSyncStatus('error', 'Gagal sync');
    if (!silent) showToast('Gagal sync. Catatan tetap aman di HP.');
    return { ok: false, error: err.message || 'Gagal menghubungi server.' };
  }
}

/* ---------- Rendering ---------- */

function render() {
  renderHeader();
  renderTabs();
  if (state.tab === 'today') renderToday();
  if (state.tab === 'jejak') renderJejak();
  if (state.tab === 'prinsip') renderPrinsip();
  renderSettingsSyncState();
}

function renderHeader() {
  const titleEl = $('#screen-title');
  const subEl = $('#screen-subtitle');
  if (state.tab === 'today') {
    titleEl.textContent = 'Hari ini';
    subEl.textContent = formatDateFull(localDateKey());
  } else if (state.tab === 'jejak') {
    titleEl.textContent = 'Jejak';
    const days = activeDays(state.doc).size;
    const total = totalNotes(state.doc);
    subEl.textContent =
      total === 0
        ? 'Belum ada jejak catatan.'
        : `${total} catatan terkumpul di ${days} hari aktif.`;
  } else {
    titleEl.textContent = 'Prinsip';
    subEl.textContent = '6 prinsip Warren Buffett buat pegangan sehari-hari.';
  }
}

function renderTabs() {
  for (const panel of $$('.tab-panel')) {
    panel.hidden = panel.id !== `tab-${state.tab}`;
  }
  for (const btn of $$('.tab-btn')) {
    const active = btn.dataset.tab === state.tab;
    btn.classList.toggle('active', active);
    if (active) btn.setAttribute('aria-current', 'page');
    else btn.removeAttribute('aria-current');
  }
}

function renderToday() {
  const total = totalNotes(state.doc);
  const days = activeDays(state.doc).size;

  $('#snowball-count').textContent = String(total);
  $('#snowball-days').textContent = `${days} hari aktif`;

  const copyEl = $('#snowball-copy');
  if (total === 0) {
    copyEl.textContent = 'Mulai dari satu catatan kecil hari ini.';
  } else if (total < 7) {
    copyEl.textContent = 'Bola saljumu mulai menggelinding.';
  } else if (total < 30) {
    copyEl.textContent = 'Bola saljumu makin gede.';
  } else {
    copyEl.textContent = 'Karaktermu lagi nge-compound pelan-pelan.';
  }

  // Snowball visual radius grows smoothly from 9 (0 notes) up to 34
  const radius = Math.min(34, 9 + Math.round(Math.log2(total + 1) * 4.5));
  $('#snowball-core').setAttribute('r', String(radius));

  const todayKey = localDateKey();
  const todayList = notesByDate(state.doc).get(todayKey) || [];
  $('#today-count-badge').textContent = String(todayList.length);

  const container = $('#today-notes');
  if (todayList.length === 0) {
    container.innerHTML =
      '<p class="empty-state">Belum ada catatan hari ini. Pilih salah satu di atas, satu aja udah kehitung.</p>';
  } else {
    container.innerHTML = '';
    for (const note of todayList) {
      container.appendChild(buildNoteElement(note));
    }
  }
}

function buildNoteElement(note) {
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'note-item';
  btn.dataset.noteId = note.id;

  const meta = document.createElement('div');
  meta.className = 'note-meta';

  const tag = document.createElement('span');
  tag.className = note.type === 'deeper' ? 'note-tag deeper' : 'note-tag';
  if (note.type === 'deeper' && note.principleId) {
    const p = getPrinciple(note.principleId);
    tag.textContent = p ? p.title : 'Go deeper';
  } else {
    tag.textContent = TYPE_META[note.type]?.label || note.type;
  }

  const metaRight = document.createElement('span');
  metaRight.className = 'note-meta-right';

  const time = document.createElement('span');
  time.className = 'note-time num';
  time.textContent = formatTime(note.createdAt || note.updatedAt);

  const editHint = document.createElement('span');
  editHint.className = 'note-edit-hint';
  editHint.innerHTML =
    '<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 1 1 3 3L7 19l-4 1 1-4Z"/></svg><span>Edit</span>';

  metaRight.append(time, editHint);
  meta.append(tag, metaRight);

  const body = document.createElement('p');
  body.className = 'note-text';
  body.textContent = note.text;

  btn.append(meta, body);
  btn.addEventListener('click', () => openEditSheet(note));
  return btn;
}

function renderJejak() {
  const isTimeline = state.jejakMode === 'timeline';
  $('#jejak-timeline').hidden = !isTimeline;
  $('#jejak-weekly').hidden = isTimeline;
  $('#seg-timeline').classList.toggle('active', isTimeline);
  $('#seg-timeline').setAttribute('aria-selected', String(isTimeline));
  $('#seg-weekly').classList.toggle('active', !isTimeline);
  $('#seg-weekly').setAttribute('aria-selected', String(!isTimeline));

  if (isTimeline) renderTimeline();
  else renderWeekly();
}

function renderTimeline() {
  const year = state.calYear;
  const month = state.calMonth;
  const daysSet = activeDays(state.doc);
  const todayKey = localDateKey();

  $('#cal-month-label').textContent = `${ID_MONTHS[month]} ${year}`;

  const firstDay = new Date(year, month, 1, 12, 0, 0, 0);
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const startOffset = (firstDay.getDay() + 6) % 7; // Mon=0 .. Sun=6

  let activeInMonth = 0;
  const grid = $('#cal-grid');
  grid.innerHTML = '';

  for (let i = 0; i < startOffset; i++) {
    const spacer = document.createElement('span');
    spacer.className = 'cal-cell outside';
    grid.appendChild(spacer);
  }

  for (let day = 1; day <= daysInMonth; day++) {
    const key = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    const hasNotes = daysSet.has(key);
    if (hasNotes) activeInMonth++;

    const cell = document.createElement('button');
    cell.type = 'button';
    cell.className = 'cal-cell num';
    if (hasNotes) cell.classList.add('has-notes');
    if (key === todayKey) cell.classList.add('today');
    if (key === state.selectedDate) cell.classList.add('selected');
    cell.setAttribute(
      'aria-label',
      `${day} ${ID_MONTHS[month]} ${year}${hasNotes ? ', ada catatan' : ''}`
    );

    const numSpan = document.createElement('span');
    numSpan.textContent = String(day);
    const dot = document.createElement('span');
    dot.className = 'cal-dot';
    cell.append(numSpan, dot);

    cell.addEventListener('click', () => {
      state.selectedDate = state.selectedDate === key ? null : key;
      renderTimeline();
    });

    grid.appendChild(cell);
  }

  $('#cal-month-summary').textContent = `${activeInMonth} hari aktif bulan ini`;

  const query = state.searchQuery.trim();
  const isSearching = query.length > 0;
  $('#calendar-panel').hidden = isSearching;
  $('#timeline-search-clear').hidden = !isSearching;

  const filterBar = $('#cal-filter-bar');
  if (isSearching) {
    filterBar.hidden = true;
  } else if (state.selectedDate) {
    filterBar.hidden = false;
    $('#cal-filter-label').textContent = `Menampilkan ${formatDateFull(state.selectedDate)}`;
  } else {
    filterBar.hidden = true;
  }

  const list = $('#timeline-list');
  list.innerHTML = '';

  const matched = isSearching
    ? filterNotes(state.doc, query, (n) => {
        const typeLabel = TYPE_META[n.type]?.label || '';
        const p = n.principleId ? getPrinciple(n.principleId) : null;
        return `${typeLabel} ${p ? `${p.title} ${p.shortLabel}` : ''}`;
      })
    : visibleNotes(state.doc);

  const grouped = new Map();
  for (const n of matched) {
    if (!grouped.has(n.date)) grouped.set(n.date, []);
    grouped.get(n.date).push(n);
  }

  const dates = !isSearching && state.selectedDate
    ? grouped.has(state.selectedDate)
      ? [state.selectedDate]
      : []
    : Array.from(grouped.keys());

  if (dates.length === 0) {
    const emptyPanel = document.createElement('div');
    emptyPanel.className = 'panel';
    const msg = isSearching
      ? `Tidak ada catatan yang cocok dengan "${query}".`
      : state.selectedDate
      ? 'Belum ada catatan di tanggal ini.'
      : 'Belum ada catatan tersimpan. Mulai dari tab Hari ini.';
    const p = document.createElement('p');
    p.className = 'empty-state';
    p.textContent = msg;
    emptyPanel.appendChild(p);
    list.appendChild(emptyPanel);
    return;
  }

  for (const dateKey of dates) {
    const group = document.createElement('div');
    const heading = document.createElement('h3');
    heading.className = 'day-group-title';
    heading.textContent = formatDateHeading(dateKey);

    const panel = document.createElement('div');
    panel.className = 'panel notes-panel';
    for (const note of grouped.get(dateKey)) {
      panel.appendChild(buildNoteElement(note));
    }

    group.append(heading, panel);
    list.appendChild(group);
  }
}

function renderWeekly() {
  const { start, end } = weekBounds(state.weekKey);
  const startDate = parseDateKey(start);
  const endDate = parseDateKey(end);
  const sameYear = startDate.getFullYear() === endDate.getFullYear();
  const label = sameYear
    ? `${formatDateShort(start)} – ${formatDateShort(end)} ${endDate.getFullYear()}`
    : `${formatDateShort(start)} ${startDate.getFullYear()} – ${formatDateShort(end)} ${endDate.getFullYear()}`;
  $('#week-range-label').textContent = label;

  const weekNotes = notesInWeek(state.doc, state.weekKey);
  const uniqueDays = new Set(weekNotes.map((n) => n.date)).size;
  $('#week-stats-label').textContent = `${weekNotes.length} catatan · ${uniqueDays} hari aktif`;

  const existingReview = getReview(state.doc, state.weekKey);
  const textarea = $('#weekly-reflection');
  if (textarea.dataset.weekKey !== state.weekKey) {
    textarea.value = existingReview ? existingReview.text : '';
    textarea.dataset.weekKey = state.weekKey;
    $('#weekly-save-status').textContent = existingReview?.text ? 'Tersimpan' : '';
  }

  const container = $('#week-notes');
  if (weekNotes.length === 0) {
    container.innerHTML = '<p class="empty-state">Belum ada catatan di minggu ini.</p>';
  } else {
    container.innerHTML = '';
    for (const note of weekNotes) {
      const el = buildNoteElement(note);
      const timeEl = el.querySelector('.note-time');
      if (timeEl) timeEl.textContent = formatDateShort(note.date);
      container.appendChild(el);
    }
  }
}

function renderPrinsip() {
  const container = $('#principles-list');
  if (container.childElementCount > 0) return;

  for (const p of PRINCIPLES) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'principle-row';
    btn.innerHTML = `
      <span class="principle-row-copy">
        <span class="principle-row-title"></span>
        <span class="principle-row-sub"></span>
      </span>
      <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="9 18 15 12 9 6"/></svg>
    `;
    btn.querySelector('.principle-row-title').textContent = p.title;
    btn.querySelector('.principle-row-sub').textContent = p.shortLabel;
    btn.addEventListener('click', () => openPrincipleDetail(p.id));
    container.appendChild(btn);
  }
}

function renderSettingsSyncState() {
  const connected = Boolean(getPasscode());
  $('#sync-disconnected-box').hidden = connected;
  $('#sync-connected-box').hidden = !connected;
  $('#settings-sync-desc').textContent = connected
    ? 'Cloud sync aktif. Catatan otomatis disinkronkan tiap ada perubahan.'
    : 'Catatanmu tersimpan lokal di HP ini. Masukkan passcode kalau mau sync ke server pribadimu.';
}

/* ---------- Sheets ---------- */

function openSheet(id) {
  closeSheets();
  state.activeSheet = id;
  $('#sheet-backdrop').hidden = false;
  const el = $(`#${id}`);
  el.hidden = false;
}

function closeSheets() {
  state.activeSheet = null;
  state.editingNote = null;
  state.composingType = null;
  state.composingPrincipleId = null;
  $('#sheet-backdrop').hidden = true;
  for (const s of $$('.sheet')) s.hidden = true;
  $('#delete-confirm-box').hidden = true;
  $('#note-error').hidden = true;
  $('#sync-error').hidden = true;
}

function openComposeSheet(type, principleId = null) {
  openSheet('sheet-note');
  state.editingNote = null;
  state.composingType = type;
  state.composingPrincipleId = principleId;

  if (type === 'deeper' && principleId) {
    const p = getPrinciple(principleId);
    $('#sheet-note-title').textContent = p ? p.title : 'Go deeper';
    $('#sheet-note-prompt').textContent = p ? p.prompt : TYPE_META.deeper.prompt;
  } else {
    $('#sheet-note-title').textContent = TYPE_META[type].title;
    $('#sheet-note-prompt').textContent = TYPE_META[type].prompt;
  }

  $('#input-note-text').value = '';
  $('#btn-delete-note').hidden = true;
  $('#btn-save-note').textContent = 'Simpan';
  $('#input-note-text').focus();
}

function openEditSheet(note) {
  openSheet('sheet-note');
  state.editingNote = note;
  state.composingType = note.type;
  state.composingPrincipleId = note.principleId ?? null;

  if (note.type === 'deeper' && note.principleId) {
    const p = getPrinciple(note.principleId);
    $('#sheet-note-title').textContent = `Edit · ${p ? p.title : 'Go deeper'}`;
    $('#sheet-note-prompt').textContent = `${formatDateFull(note.date)}. ${p ? p.prompt : ''}`;
  } else {
    $('#sheet-note-title').textContent = `Edit catatan`;
    $('#sheet-note-prompt').textContent = `${formatDateFull(note.date)}. ${TYPE_META[note.type]?.title || ''}`;
  }

  $('#input-note-text').value = note.text;
  $('#btn-delete-note').hidden = false;
  $('#btn-save-note').textContent = 'Simpan perubahan';
  $('#input-note-text').focus();
}

function openDeeperPicker() {
  openSheet('sheet-deeper');
  const list = $('#deeper-picker-list');
  if (list.childElementCount === 0) {
    for (const p of PRINCIPLES) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'picker-item';
      const head = document.createElement('span');
      head.className = 'picker-head';
      const title = document.createElement('span');
      title.className = 'picker-title';
      title.textContent = p.title;
      const sub = document.createElement('span');
      sub.className = 'picker-sub';
      sub.textContent = p.shortLabel;
      head.append(title, sub);
      const prompt = document.createElement('span');
      prompt.className = 'picker-prompt';
      prompt.textContent = p.prompt;
      btn.append(head, prompt);
      btn.addEventListener('click', () => openComposeSheet('deeper', p.id));
      list.appendChild(btn);
    }
  }
}

function openPrincipleDetail(id) {
  const p = getPrinciple(id);
  if (!p) return;
  state.activePrincipleId = p.id;
  openSheet('sheet-principle');
  $('#sheet-principle-title').textContent = p.title;
  $('#sheet-principle-practice').textContent = p.practice;
  $('#sheet-principle-quote').textContent = `“${p.quote}”`;
  $('#sheet-principle-source').textContent = p.source;
}

/* ---------- Events ---------- */

function bindEvents() {
  // Tabs
  for (const btn of $$('.tab-btn')) {
    btn.addEventListener('click', () => {
      state.tab = btn.dataset.tab;
      render();
      window.scrollTo({ top: 0 });
    });
  }

  // Choice rows
  for (const btn of $$('.choice-row')) {
    btn.addEventListener('click', () => openComposeSheet(btn.dataset.noteType));
  }

  $('#btn-go-deeper').addEventListener('click', openDeeperPicker);
  $('#btn-settings').addEventListener('click', () => {
    renderSettingsSyncState();
    openSheet('sheet-settings');
  });

  // Close sheet triggers
  $('#sheet-backdrop').addEventListener('click', closeSheets);
  for (const btn of $$('[data-close-sheet]')) {
    btn.addEventListener('click', closeSheets);
  }
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && state.activeSheet) closeSheets();
  });

  // Save note form
  $('#form-note').addEventListener('submit', (e) => {
    e.preventDefault();
    const text = $('#input-note-text').value.trim();
    if (!text) {
      const err = $('#note-error');
      err.textContent = 'Tulis dulu catatannya sebelum disimpan.';
      err.hidden = false;
      return;
    }

    if (state.editingNote) {
      const next = updateNote(state.doc, state.editingNote.id, { text });
      closeSheets();
      saveDoc(next);
      showToast('Perubahan disimpan.');
    } else {
      const next = addNote(state.doc, {
        date: localDateKey(),
        type: state.composingType,
        principleId: state.composingPrincipleId,
        text
      });
      closeSheets();
      saveDoc(next, { pulse: true });
      showToast('Catatan tersimpan. Bola saljumu nambah!');
    }
  });

  // Delete note with inline confirmation
  $('#btn-delete-note').addEventListener('click', () => {
    $('#delete-confirm-box').hidden = false;
  });
  $('#btn-cancel-delete').addEventListener('click', () => {
    $('#delete-confirm-box').hidden = true;
  });
  $('#btn-confirm-delete').addEventListener('click', () => {
    if (!state.editingNote) return;
    const next = deleteNote(state.doc, state.editingNote.id);
    closeSheets();
    saveDoc(next);
    showToast('Catatan dihapus.');
  });

  // Reflect directly from principle detail
  $('#btn-reflect-principle').addEventListener('click', () => {
    const id = state.activePrincipleId;
    if (id) openComposeSheet('deeper', id);
  });

  // Jejak segmented control
  for (const btn of $$('.seg-btn')) {
    btn.addEventListener('click', () => {
      state.jejakMode = btn.dataset.jejakMode;
      renderJejak();
    });
  }

  // Calendar nav
  $('#cal-prev').addEventListener('click', () => {
    state.calMonth -= 1;
    if (state.calMonth < 0) {
      state.calMonth = 11;
      state.calYear -= 1;
    }
    renderTimeline();
  });
  $('#cal-next').addEventListener('click', () => {
    state.calMonth += 1;
    if (state.calMonth > 11) {
      state.calMonth = 0;
      state.calYear += 1;
    }
    renderTimeline();
  });
  $('#cal-filter-clear').addEventListener('click', () => {
    state.selectedDate = null;
    renderTimeline();
  });

  // Timeline search
  $('#timeline-search').addEventListener('input', (e) => {
    state.searchQuery = e.target.value;
    renderTimeline();
  });
  $('#timeline-search-clear').addEventListener('click', () => {
    state.searchQuery = '';
    $('#timeline-search').value = '';
    renderTimeline();
  });

  // Weekly nav + save
  $('#week-prev').addEventListener('click', () => {
    state.weekKey = shiftWeek(state.weekKey, -1);
    renderWeekly();
  });
  $('#week-next').addEventListener('click', () => {
    state.weekKey = shiftWeek(state.weekKey, 1);
    renderWeekly();
  });
  $('#weekly-reflection').addEventListener('input', () => {
    $('#weekly-save-status').textContent = 'Belum disimpan';
  });
  $('#btn-save-review').addEventListener('click', () => {
    const text = $('#weekly-reflection').value;
    const next = upsertReview(state.doc, state.weekKey, text);
    saveDoc(next);
    $('#weekly-save-status').textContent = 'Tersimpan';
    showToast('Refleksi mingguan tersimpan.');
  });

  // Cloud sync controls
  $('#btn-connect-sync').addEventListener('click', async () => {
    const input = $('#input-passcode');
    const code = input.value.trim();
    const errEl = $('#sync-error');
    if (!code) {
      errEl.textContent = 'Masukkan passcode dulu.';
      errEl.hidden = false;
      return;
    }
    errEl.hidden = true;
    const res = await syncNow({ passcodeOverride: code });
    if (res.ok) {
      input.value = '';
      renderSettingsSyncState();
    } else {
      errEl.textContent = res.error || 'Gagal menyambungkan ke cloud.';
      errEl.hidden = false;
      renderSettingsSyncState();
    }
  });

  $('#btn-sync-now').addEventListener('click', async () => {
    const errEl = $('#sync-error');
    errEl.hidden = true;
    const res = await syncNow();
    if (!res.ok) {
      errEl.textContent = res.error || 'Gagal menyinkronkan.';
      errEl.hidden = false;
      renderSettingsSyncState();
    }
  });

  $('#btn-disconnect-sync').addEventListener('click', () => {
    setPasscode('');
    setSyncStatus('local', 'Lokal aja');
    renderSettingsSyncState();
    showToast('Sync cloud diputus. Catatan tetap aman di HP.');
  });

  // Export / Import JSON
  $('#btn-export').addEventListener('click', () => {
    const blob = new Blob([JSON.stringify(state.doc, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `snowball-backup-${localDateKey()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Backup JSON diunduh.');
  });

  $('#btn-import').addEventListener('click', () => {
    $('#input-import-file').click();
  });

  $('#input-import-file').addEventListener('change', async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      if (!parsed || !Array.isArray(parsed.notes)) {
        throw new Error('Format file bukan backup Snowball.');
      }
      const merged = merge(state.doc, parsed);
      saveDoc(merged);
      showToast(`Backup digabung (${visibleNotes(merged).length} catatan).`);
    } catch (err) {
      showToast(err.message || 'Gagal membaca file backup.');
    }
  });
}

/* ---------- Boot ---------- */

bindEvents();
render();

if (getPasscode()) {
  syncNow({ silent: true });
}

if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
  navigator.serviceWorker.register('./sw.js').catch(() => {});
}
