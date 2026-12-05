export const DOC_VERSION = 1;
export const NOTE_TYPES = ['learned', 'good', 'better', 'deeper'];

export function emptyDoc() {
  return { version: DOC_VERSION, notes: [], reviews: [] };
}

/**
 * Format a Date as YYYY-MM-DD in local time (never UTC shift).
 */
export function localDateKey(date = new Date()) {
  const d = date instanceof Date ? date : new Date(date);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

/**
 * Parse a YYYY-MM-DD key into a local Date at noon (avoids DST boundary shifts).
 */
export function parseDateKey(dateKey) {
  const [y, m, d] = dateKey.split('-').map(Number);
  return new Date(y, m - 1, d, 12, 0, 0, 0);
}

/**
 * Return ISO-8601 week key "YYYY-Www" for a Date or YYYY-MM-DD string.
 */
export function isoWeekKey(dateOrKey = new Date()) {
  const d =
    typeof dateOrKey === 'string'
      ? parseDateKey(dateOrKey)
      : new Date(
          dateOrKey.getFullYear(),
          dateOrKey.getMonth(),
          dateOrKey.getDate(),
          12,
          0,
          0,
          0
        );
  // ISO week: Thursday determines the year; Monday = 1 .. Sunday = 7
  const dayNum = d.getDay() || 7;
  d.setDate(d.getDate() + 4 - dayNum);
  const yearStart = new Date(d.getFullYear(), 0, 1, 12, 0, 0, 0);
  const weekNo = Math.ceil(((d - yearStart) / 86400000 + 1) / 7);
  return `${d.getFullYear()}-W${String(weekNo).padStart(2, '0')}`;
}

/**
 * Return { start: 'YYYY-MM-DD', end: 'YYYY-MM-DD' } (Mon..Sun) for an ISO week key.
 */
export function weekBounds(weekKey) {
  const [yearStr, wStr] = weekKey.split('-W');
  const year = Number(yearStr);
  const week = Number(wStr);
  // Jan 4 is always in ISO week 1
  const jan4 = new Date(year, 0, 4, 12, 0, 0, 0);
  const jan4Day = jan4.getDay() || 7;
  const week1Monday = new Date(jan4);
  week1Monday.setDate(jan4.getDate() - (jan4Day - 1));
  const monday = new Date(week1Monday);
  monday.setDate(week1Monday.getDate() + (week - 1) * 7);
  const sunday = new Date(monday);
  sunday.setDate(monday.getDate() + 6);
  return { start: localDateKey(monday), end: localDateKey(sunday) };
}

/**
 * Shift an ISO week key by delta weeks (e.g. -1 or +1).
 */
export function shiftWeek(weekKey, delta) {
  const { start } = weekBounds(weekKey);
  const d = parseDateKey(start);
  d.setDate(d.getDate() + delta * 7);
  return isoWeekKey(d);
}

function makeId() {
  if (globalThis.crypto && typeof globalThis.crypto.randomUUID === 'function') {
    return `n_${globalThis.crypto.randomUUID()}`;
  }
  return `n_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
}

export function normalizeDoc(raw) {
  if (!raw || typeof raw !== 'object') return emptyDoc();
  return {
    version: DOC_VERSION,
    notes: Array.isArray(raw.notes) ? raw.notes : [],
    reviews: Array.isArray(raw.reviews) ? raw.reviews : []
  };
}

export function addNote(
  doc,
  { date = localDateKey(), type, principleId, text, id, now = new Date().toISOString() }
) {
  const cleaned = String(text ?? '').trim();
  if (!NOTE_TYPES.includes(type)) {
    throw new Error(`Invalid note type: ${type}`);
  }
  if (!cleaned) {
    throw new Error('Note text cannot be empty');
  }
  const note = {
    id: id || makeId(),
    date,
    type,
    text: cleaned,
    createdAt: now,
    updatedAt: now
  };
  if (type === 'deeper' && principleId != null) {
    note.principleId = Number(principleId);
  }
  const base = normalizeDoc(doc);
  return {
    ...base,
    notes: [note, ...base.notes]
  };
}

export function updateNote(doc, id, patch, now = new Date().toISOString()) {
  const base = normalizeDoc(doc);
  let changed = false;
  const notes = base.notes.map((n) => {
    if (n.id !== id) return n;
    changed = true;
    const next = { ...n, updatedAt: now };
    if (patch.text !== undefined) {
      const cleaned = String(patch.text).trim();
      if (!cleaned) throw new Error('Note text cannot be empty');
      next.text = cleaned;
    }
    if (patch.type !== undefined && NOTE_TYPES.includes(patch.type)) {
      next.type = patch.type;
    }
    if (patch.principleId !== undefined) {
      next.principleId = patch.principleId == null ? undefined : Number(patch.principleId);
    }
    if (patch.date !== undefined) {
      next.date = patch.date;
    }
    return next;
  });
  return changed ? { ...base, notes } : base;
}

export function deleteNote(doc, id, now = new Date().toISOString()) {
  const base = normalizeDoc(doc);
  let changed = false;
  const notes = base.notes.map((n) => {
    if (n.id !== id) return n;
    changed = true;
    return { ...n, deleted: true, updatedAt: now };
  });
  return changed ? { ...base, notes } : base;
}

export function visibleNotes(doc) {
  const base = normalizeDoc(doc);
  return base.notes
    .filter((n) => !n.deleted)
    .slice()
    .sort((a, b) => {
      if (a.date !== b.date) return a.date < b.date ? 1 : -1;
      const ca = a.createdAt || a.updatedAt || '';
      const cb = b.createdAt || b.updatedAt || '';
      return ca < cb ? 1 : ca > cb ? -1 : 0;
    });
}

export function notesByDate(doc) {
  const map = new Map();
  for (const n of visibleNotes(doc)) {
    if (!map.has(n.date)) map.set(n.date, []);
    map.get(n.date).push(n);
  }
  return map;
}

export function totalNotes(doc) {
  return visibleNotes(doc).length;
}

export function activeDays(doc) {
  const set = new Set();
  for (const n of visibleNotes(doc)) {
    set.add(n.date);
  }
  return set;
}

export function notesInWeek(doc, weekKey) {
  return visibleNotes(doc).filter((n) => isoWeekKey(n.date) === weekKey);
}

export function filterNotes(doc, query, extraTextFn = null) {
  const q = String(query ?? '').trim().toLowerCase();
  const list = visibleNotes(doc);
  if (!q) return list;
  return list.filter((n) => {
    const extra = typeof extraTextFn === 'function' ? String(extraTextFn(n) || '') : '';
    return `${n.text} ${extra}`.toLowerCase().includes(q);
  });
}

export function getReview(doc, weekKey) {
  const base = normalizeDoc(doc);
  return base.reviews.find((r) => r.week === weekKey) || null;
}

export function upsertReview(doc, weekKey, text, now = new Date().toISOString()) {
  const base = normalizeDoc(doc);
  const cleaned = String(text ?? '').trim();
  const rest = base.reviews.filter((r) => r.week !== weekKey);
  const entry = { week: weekKey, text: cleaned, updatedAt: now };
  return {
    ...base,
    reviews: [entry, ...rest].sort((a, b) => (a.week < b.week ? 1 : -1))
  };
}

function isNewer(a, b) {
  const ta = a?.updatedAt ? Date.parse(a.updatedAt) : 0;
  const tb = b?.updatedAt ? Date.parse(b.updatedAt) : 0;
  return ta > tb;
}

/**
 * Merge local and remote docs: union by id/week, newer updatedAt wins, tombstones kept.
 */
export function merge(localDoc, remoteDoc) {
  const local = normalizeDoc(localDoc);
  const remote = normalizeDoc(remoteDoc);

  const noteMap = new Map();
  for (const n of local.notes) {
    if (n && n.id) noteMap.set(n.id, n);
  }
  for (const n of remote.notes) {
    if (!n || !n.id) continue;
    const prev = noteMap.get(n.id);
    if (!prev || isNewer(n, prev)) {
      noteMap.set(n.id, n);
    }
  }

  const reviewMap = new Map();
  for (const r of local.reviews) {
    if (r && r.week) reviewMap.set(r.week, r);
  }
  for (const r of remote.reviews) {
    if (!r || !r.week) continue;
    const prev = reviewMap.get(r.week);
    if (!prev || isNewer(r, prev)) {
      reviewMap.set(r.week, r);
    }
  }

  return {
    version: DOC_VERSION,
    notes: Array.from(noteMap.values()),
    reviews: Array.from(reviewMap.values()).sort((a, b) => (a.week < b.week ? 1 : -1))
  };
}
