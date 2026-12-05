export const PRINCIPLES = [
  {
    id: 1,
    title: 'Inner Scorecard',
    shortLabel: 'Standar diri',
    practice:
      'Tiap malam tanya ke diri sendiri: "Kalau gak ada satu pun orang yang tahu, aku tetap bangga sama hariku gak?" Penilaian orang lain itu berisik dan berubah-ubah; standar pribadimu yang bikin keputusan tetap tenang.',
    prompt: 'Hari ini aku hidup sesuai standarku sendiri, walau gak ada yang lihat?',
    quote:
      "The big question about how people behave is whether they've got an Inner Scorecard or an Outer Scorecard.",
    source: 'The Snowball, Alice Schroeder'
  },
  {
    id: 2,
    title: 'Karakter itu compounding',
    shortLabel: 'Kebiasaan kecil',
    practice:
      'Fokus ke perbaikan kecil 1% tiap hari. Kebiasaan baik maupun buruk sama-sama menumpuk pelan-pelan sampai akhirnya membentuk siapa kamu. Yang bikin beda itu konsistensi, bukan sesekali semangat besar.',
    prompt: 'Kebiasaan kecil apa yang aku ulang hari ini?',
    quote:
      'Chains of habit are too light to be felt until they are too heavy to be broken.',
    source: 'Warren Buffett, mengutip Samuel Johnson'
  },
  {
    id: 3,
    title: 'Circle of Competence',
    shortLabel: 'Batas paham',
    practice:
      'Sebelum mutusin sesuatu, cek dulu: "Aku beneran paham ini, atau cuma merasa paham?" Gak masalah lingkaranmu belum besar, yang penting tahu persis batasnya. Hal di luar batas masuk ke tumpukan too-hard.',
    prompt: "Apa yang hari ini aku akui 'aku belum paham', terus aku gak ikut main?",
    quote:
      'The size of that circle is not very important; knowing its boundaries, however, is vital.',
    source: 'Berkshire Hathaway Shareholder Letter, 1996'
  },
  {
    id: 4,
    title: 'One-foot hurdles',
    shortLabel: 'Masalah gampang',
    practice:
      'Gak perlu sok jago ngelampaui rintangan 2 meter kalau ada langkah 30 cm yang jelas hasilnya. Dari daftar kerjaanmu, dahulukan yang dampaknya nyata tapi usahanya paling masuk akal.',
    prompt: 'Masalah gampang tapi berdampak apa yang aku pilih hari ini?',
    quote:
      '…we concentrated on identifying one-foot hurdles that we could step over rather than because we acquired any ability to clear seven-footers.',
    source: 'Berkshire Hathaway Shareholder Letter, 1989'
  },
  {
    id: 5,
    title: 'Never risk ruin',
    shortLabel: 'Jangan sampai hancur',
    practice:
      'Tentukan daftar hal yang gak boleh dipertaruhkan: kesehatan, dana darurat, reputasi, keluarga. Keputusan apa pun yang bisa bikin kamu "game over" otomatis ditolak, sebesar apa pun iming-imingnya.',
    prompt: 'Apa yang aku jaga biar gak aku pertaruhkan?',
    quote:
      "To make money they didn't have and didn't need, they risked what they did have and did need. That's foolish.",
    source: 'Warren Buffett tentang kasus LTCM'
  },
  {
    id: 6,
    title: 'Risiko terukur',
    shortLabel: 'Margin of safety',
    practice:
      'Ambil risiko yang kemungkinan terburuknya masih bisa kamu tanggung dan kamu pulihkan. Sisakan margin of safety kalau perkiraanmu meleset: rugi kecil kalau salah, dampak besar kalau benar.',
    prompt: 'Risiko apa yang aku ambil hari ini, dan kalau gagal aku masih aman gak?',
    quote: "Risk comes from not knowing what you're doing.",
    source: 'Warren Buffett'
  }
];

export function getPrinciple(id) {
  return PRINCIPLES.find((p) => p.id === Number(id)) || null;
}
