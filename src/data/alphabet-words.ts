export interface AlphaExampleWord {
  lao: string;
  roman: string;
  en: string;
  fr: string;
  note?: string;
  noteFr?: string;
}

export const ALPHA_EXAMPLE_WORDS: Record<string, AlphaExampleWord> = {
  'ກ': { lao: 'ໄກ່', roman: 'kai', en: 'chicken', fr: 'poulet' },
  'ຂ': { lao: 'ໄຂ່', roman: 'khai', en: 'egg', fr: 'œuf' },
  'ຄ': { lao: 'ຄວາຍ', roman: 'khwai', en: 'water buffalo', fr: 'buffle d’eau' },
  'ງ': { lao: 'ງົວ', roman: 'ngua', en: 'ox', fr: 'bœuf' },
  'ຈ': { lao: 'ຈອກ', roman: 'chok', en: 'glass', fr: 'verre' },
  'ສ': { lao: 'ເສືອ', roman: 'suea', en: 'tiger', fr: 'tigre' },
  'ຊ': { lao: 'ຊ້າງ', roman: 'saang', en: 'elephant', fr: 'éléphant' },
  'ຍ': { lao: 'ຍຸງ', roman: 'nyung', en: 'mosquito', fr: 'moustique' },
  'ດ': { lao: 'ເດັກ', roman: 'dek', en: 'child', fr: 'enfant' },
  'ຕ': { lao: 'ຕາ', roman: 'ta', en: 'eye', fr: 'œil' },
  'ຖ': { lao: 'ຖົງ', roman: 'thong', en: 'bag', fr: 'sac' },
  'ທ': { lao: 'ທຸງ', roman: 'thung', en: 'flag', fr: 'drapeau' },
  'ນ': { lao: 'ນົກ', roman: 'nok', en: 'bird', fr: 'oiseau' },
  'ບ': { lao: 'ແບ້', roman: 'bae', en: 'goat', fr: 'chèvre' },
  'ປ': { lao: 'ປາ', roman: 'paa', en: 'fish', fr: 'poisson' },
  'ຜ': { lao: 'ເຜິ້ງ', roman: 'pheung', en: 'bee', fr: 'abeille' },
  'ຝ': { lao: 'ຝົນ', roman: 'fon', en: 'rain', fr: 'pluie' },
  'ພ': { lao: 'ພູ', roman: 'phu', en: 'mountain', fr: 'montagne' },
  'ຟ': { lao: 'ໄຟ', roman: 'fai', en: 'fire', fr: 'feu' },
  'ມ': { lao: 'ແມວ', roman: 'maeo', en: 'cat', fr: 'chat' },
  'ຢ': { lao: 'ຢາ', roman: 'ya', en: 'medicine', fr: 'médicament' },
  'ຣ': { lao: 'ໂຣກ', roman: 'lok', en: 'disease', fr: 'maladie', note: 'In "lok" (disease), ຣ is usually pronounced "l" in everyday Lao rather than "r". Listen to the full word to hear this special case.', noteFr: 'Dans « lok » (maladie), ຣ se prononce généralement « l » en lao courant, plutôt que « r ». Écoute le mot complet pour entendre ce cas particulier.' },
  'ລ': { lao: 'ລີງ', roman: 'ling', en: 'monkey', fr: 'singe' },
  'ຫ': { lao: 'ຫ່ານ', roman: 'han', en: 'goose', fr: 'oie' },
  'ອ': { lao: 'ໂອ', roman: 'o', en: 'bowl', fr: 'bol', note: 'In "o" (bowl), ອ carries the vowel: you hear "o" with a light glottal attack, not the letter in isolation.', noteFr: 'Dans « o » (bol), ອ porte la voyelle : on entend « o » avec une légère attaque glottale, pas la lettre isolément.' },
  'ຮ': { lao: 'ເຮືອນ', roman: 'huean', en: 'house', fr: 'maison' },
  'ວ': { lao: 'ວີ', roman: 'wi', en: 'fan', fr: 'ventilateur' },
};
