// Seed 10 catatan contoh selama ~2 minggu terakhir untuk skenario riwayat (t4) dan edit typo (t5).
// Dijalankan oleh ut-drive.mjs di dalam context halaman sebelum reload.
function localDateKey(d) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function addDays(base, delta) {
  const d = new Date(base.getFullYear(), base.getMonth(), base.getDate(), 12, 0, 0, 0);
  d.setDate(d.getDate() + delta);
  return d;
}

function makeNote({ id, dateObj, hour, minute, type, principleId, text }) {
  const iso = new Date(
    dateObj.getFullYear(),
    dateObj.getMonth(),
    dateObj.getDate(),
    hour,
    minute,
    0,
    0
  ).toISOString();
  const note = {
    id,
    date: localDateKey(dateObj),
    type,
    text,
    createdAt: iso,
    updatedAt: iso
  };
  if (type === 'deeper' && principleId != null) {
    note.principleId = Number(principleId);
  }
  return note;
}

const now = new Date();
const today = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 12, 0, 0, 0);
const dow = today.getDay() || 7; // Mon=1 .. Sun=7
const thisWeekMon = addDays(today, -(dow - 1));
const prevWeekMon = addDays(thisWeekMon, -7);

const notes = [
  makeNote({
    id: 'seed_10',
    dateObj: addDays(today, 0),
    hour: 8,
    minute: 30,
    type: 'better',
    text: 'Pagi ini sempat jalan kaki 20 menit sebelum buka laptop, badan terasa jauh lebih segar.'
  }),
  makeNote({
    id: 'seed_09',
    dateObj: addDays(today, -1),
    hour: 19,
    minute: 40,
    type: 'learned',
    text: 'Eksperimen bikin kopi pour-over pakai rasio 1:15 di rumah, ternyata suhu air sangta berpengaruh ke rasa.'
  }),
  makeNote({
    id: 'seed_08',
    dateObj: addDays(today, -2),
    hour: 21,
    minute: 10,
    type: 'good',
    text: 'Bantu ibu beresin file foto lama di HP-nya dan pindahin ke album rapi biar gampang dicari.'
  }),
  makeNote({
    id: 'seed_07',
    dateObj: addDays(today, -3),
    hour: 13,
    minute: 20,
    type: 'deeper',
    principleId: 4,
    text: 'Daripada maksain rombak seluruh slide presentasi semalaman, aku fokus rapihin 3 slide inti dulu yang paling ditanya klien.'
  }),
  makeNote({
    id: 'seed_06',
    dateObj: addDays(today, -4),
    hour: 20,
    minute: 15,
    type: 'better',
    text: 'Mulai kebiasaan taruh HP di luar kamar tidur 30 menit sebelum tidur biar gak scroll kebablasan.'
  }),
  makeNote({
    id: 'seed_05',
    dateObj: addDays(prevWeekMon, 6),
    hour: 17,
    minute: 45,
    type: 'good',
    text: 'Masakin sup hangat buat tetangga sebelah yang lagi flu dan nitip buah di depan pintunya.'
  }),
  makeNote({
    id: 'seed_04',
    dateObj: addDays(prevWeekMon, 3),
    hour: 20,
    minute: 30,
    type: 'learned',
    text: 'Obrolan bareng Raka soal buku The Psychology of Money: menabung tanpa tujuan spesifik tetap penting buat beli fleksibilitas waktu.'
  }),
  makeNote({
    id: 'seed_03',
    dateObj: addDays(prevWeekMon, 3),
    hour: 11,
    minute: 15,
    type: 'deeper',
    principleId: 3,
    text: 'Nolak ikut patungan bisnis kuliner dari grup alumni karena beneran belum paham operasional dapur dan hitung-hitungan marginnya.'
  }),
  makeNote({
    id: 'seed_02',
    dateObj: addDays(prevWeekMon, 1),
    hour: 18,
    minute: 50,
    type: 'better',
    text: 'Berhasil menahan diri gak langsung balas pesan kerjaan bernada kesal, nunggu 15 menit dulu biar responnya lebih tenang.'
  }),
  makeNote({
    id: 'seed_01',
    dateObj: addDays(prevWeekMon, 0),
    hour: 21,
    minute: 5,
    type: 'deeper',
    principleId: 1,
    text: 'Lebih puas ngerjain proyek kecil yang beneran aku banggakan hasilnya daripada ngejar pujian di rapat besar.'
  })
];

localStorage.removeItem('snowball:passcode');
localStorage.setItem(
  'snowball:v1',
  JSON.stringify({
    version: 1,
    notes,
    reviews: []
  })
);
