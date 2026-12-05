import test from 'node:test';
import assert from 'node:assert/strict';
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
  notesByDate,
  notesInWeek,
  shiftWeek,
  totalNotes,
  updateNote,
  upsertReview,
  visibleNotes,
  weekBounds
} from '../lib/store.js';

test('add, update, and delete (tombstone) notes', () => {
  let doc = emptyDoc();
  doc = addNote(doc, {
    id: 'n1',
    date: '2026-12-05',
    type: 'learned',
    text: 'Belajar margin of safety',
    now: '2026-12-05T10:00:00.000Z'
  });
  doc = addNote(doc, {
    id: 'n2',
    date: '2026-12-05',
    type: 'deeper',
    principleId: 3,
    text: 'Skip topik yang belum paham',
    now: '2026-12-05T11:00:00.000Z'
  });

  assert.equal(totalNotes(doc), 2);
  assert.deepEqual(Array.from(activeDays(doc)), ['2026-12-05']);

  doc = updateNote(doc, 'n1', { text: 'Belajar margin of safety & circle of competence' }, '2026-12-05T12:00:00.000Z');
  assert.equal(visibleNotes(doc).find((n) => n.id === 'n1').text, 'Belajar margin of safety & circle of competence');

  doc = deleteNote(doc, 'n2', '2026-12-05T13:00:00.000Z');
  assert.equal(totalNotes(doc), 1);
  // Tombstone preserved in raw doc
  const rawDeleted = doc.notes.find((n) => n.id === 'n2');
  assert.equal(rawDeleted.deleted, true);
  assert.equal(visibleNotes(doc).length, 1);
});

test('totals, activeDays, and notesByDate count multiple notes on same day as 1 active day', () => {
  let doc = emptyDoc();
  doc = addNote(doc, { id: 'a', date: '2026-12-01', type: 'learned', text: 'Satu' });
  doc = addNote(doc, { id: 'b', date: '2026-12-01', type: 'good', text: 'Dua' });
  doc = addNote(doc, { id: 'c', date: '2026-12-03', type: 'better', text: 'Tiga' });

  assert.equal(totalNotes(doc), 3);
  assert.equal(activeDays(doc).size, 2);
  const grouped = notesByDate(doc);
  assert.equal(grouped.get('2026-12-01').length, 2);
  assert.equal(grouped.get('2026-12-03').length, 1);
});

test('isoWeekKey, weekBounds, shiftWeek, and notesInWeek across year boundary', () => {
  // 2026-12-31 is Thursday -> ISO week 2026-W53
  assert.equal(isoWeekKey('2026-12-31'), '2026-W53');
  // 2027-01-01 is Friday -> still ISO week 2026-W53
  assert.equal(isoWeekKey('2027-01-01'), '2026-W53');
  // 2027-01-04 is Monday -> ISO week 2027-W01
  assert.equal(isoWeekKey('2027-01-04'), '2027-W01');

  assert.deepEqual(weekBounds('2026-W53'), { start: '2026-12-28', end: '2027-01-03' });
  assert.equal(shiftWeek('2026-W53', 1), '2027-W01');
  assert.equal(shiftWeek('2027-01-04' ? '2027-W01' : '', -1), '2026-W53');

  let doc = emptyDoc();
  doc = addNote(doc, { id: 'y1', date: '2026-12-31', type: 'learned', text: 'Akhir tahun' });
  doc = addNote(doc, { id: 'y2', date: '2027-01-02', type: 'good', text: 'Awal tahun masih W53' });
  doc = addNote(doc, { id: 'y3', date: '2027-01-04', type: 'better', text: 'Minggu pertama 2027' });

  assert.equal(notesInWeek(doc, '2026-W53').length, 2);
  assert.equal(notesInWeek(doc, '2027-W01').length, 1);
});

test('merge: newer updatedAt wins both ways, tombstone beats older edit, disjoint union', () => {
  let local = emptyDoc();
  local = addNote(local, { id: 'same-local-newer', date: '2026-12-01', type: 'learned', text: 'Local baru', now: '2026-12-01T12:00:00Z' });
  local = addNote(local, { id: 'same-remote-newer', date: '2026-12-01', type: 'learned', text: 'Local lama', now: '2026-12-01T08:00:00Z' });
  local = addNote(local, { id: 'tombstone-case', date: '2026-12-01', type: 'good', text: 'Edit lama', now: '2026-12-01T09:00:00Z' });
  local = addNote(local, { id: 'local-only', date: '2026-12-02', type: 'better', text: 'Cuma lokal', now: '2026-12-02T10:00:00Z' });

  let remote = emptyDoc();
  remote = addNote(remote, { id: 'same-local-newer', date: '2026-12-01', type: 'learned', text: 'Remote lama', now: '2026-12-01T07:00:00Z' });
  remote = addNote(remote, { id: 'same-remote-newer', date: '2026-12-01', type: 'learned', text: 'Remote baru', now: '2026-12-01T15:00:00Z' });
  remote = addNote(remote, { id: 'tombstone-case', date: '2026-12-01', type: 'good', text: 'Edit lama', now: '2026-12-01T09:00:00Z' });
  remote = deleteNote(remote, 'tombstone-case', '2026-12-01T14:00:00Z');
  remote = addNote(remote, { id: 'remote-only', date: '2026-12-03', type: 'learned', text: 'Cuma remote', now: '2026-12-03T10:00:00Z' });

  const merged = merge(local, remote);
  const byId = new Map(merged.notes.map((n) => [n.id, n]));

  assert.equal(byId.get('same-local-newer').text, 'Local baru');
  assert.equal(byId.get('same-remote-newer').text, 'Remote baru');
  assert.equal(byId.get('tombstone-case').deleted, true);
  assert.equal(byId.get('local-only').text, 'Cuma lokal');
  assert.equal(byId.get('remote-only').text, 'Cuma remote');
  assert.equal(visibleNotes(merged).length, 4);
});

test('upsertReview stores and merges weekly reviews', () => {
  let local = upsertReview(emptyDoc(), '2026-W49', 'Refleksi lokal lama', '2026-12-05T08:00:00Z');
  let remote = upsertReview(emptyDoc(), '2026-W49', 'Refleksi remote baru', '2026-12-05T10:00:00Z');
  remote = upsertReview(remote, '2026-W48', 'Minggu lalu', '2026-11-29T10:00:00Z');

  const merged = merge(local, remote);
  assert.equal(getReview(merged, '2026-W49').text, 'Refleksi remote baru');
  assert.equal(getReview(merged, '2026-W48').text, 'Minggu lalu');
});

test('localDateKey formats local date without UTC shift', () => {
  const d = new Date(2026, 11, 5, 0, 15, 0); // Dec 5, 2026 00:15 local
  assert.equal(localDateKey(d), '2026-12-05');
});

test('filterNotes matches note text and optional metadata case-insensitively', () => {
  let doc = emptyDoc();
  doc = addNote(doc, { id: 'f1', date: '2026-11-26', type: 'learned', text: 'Obrolan bareng Raka soal buku keuangan' });
  doc = addNote(doc, { id: 'f2', date: '2026-12-04', type: 'deeper', principleId: 6, text: 'Ambil proyek sampingan dengan batas aman' });

  assert.equal(filterNotes(doc, '').length, 2);
  assert.deepEqual(filterNotes(doc, 'raka').map((n) => n.id), ['f1']);
  assert.deepEqual(
    filterNotes(doc, 'risiko', (n) => (n.principleId === 6 ? 'Risiko terukur' : '')).map((n) => n.id),
    ['f2']
  );
});
