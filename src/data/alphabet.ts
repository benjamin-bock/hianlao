// The Lao script, taught the way Duolingo teaches kana: small groups of
// glyphs, each glyph paired with its sound, repeated in both directions
// (shape → sound and sound → shape) until it sticks.
//
// Data model:
//   - Consonants carry their bare initial sound (k, kh, s, …).
//   - Vowel signs are never shown alone (many wrap around the consonant), so
//     every vowel is stored attached to ກ as a carrier: ກາ = "kaa".
//   - `roman` follows the site-wide karaoke convention: lowercase, hyphens
//     between syllables; single sounds have no hyphen.
//
// Consonant notes follow the standard Vientiane tone classes (high / mid / low):
// double letters (kh, s, th, ph, f, h) share the same sound but belong to
// different classes, so they give the syllable a different tone. Each note
// gives an example word; vowels are shown on the ກ carrier.

export interface AlphaLetter {
  /** the glyph (consonant) or carrier syllable (vowel-set letter) */
  lao: string;
  /** sound / karaoke romanization of the glyph or syllable */
  roman: string;
  /** tone class for consonants — distinguishes homophone letters (ຂ/ຄ both "kh") */
  class?: 'high' | 'mid' | 'low';
  /** optional learner hint, shown on the intro card */
  note?: string;
  noteFr?: string;
}

/** tone class display metadata: label + color */
export const CLASS_META: Record<string, { en: string; fr: string; lao: string; color: string }> = {
  high: { en: 'High', fr: 'Haute', lao: 'ສູງ', color: '#ff4b4b' },
  mid: { en: 'Mid', fr: 'Moyenne', lao: 'ກາງ', color: '#58cc02' },
  low: { en: 'Low', fr: 'Basse', lao: 'ຕໍ່າ', color: '#1cb0f6' },
};

/**
 * Display romanization that disambiguates homophone consonants.
 * When two letters share the same `roman` (e.g. ຂ/ຄ both "kh"), the tone
 * class is appended so learners can tell them apart: "kh · high" vs "kh · low".
 */
export function displayRoman(letter: AlphaLetter, allLetters: AlphaLetter[]): string {
  if (!letter.class) return letter.roman;
  const duplicates = allLetters.filter((l) => l.roman === letter.roman && l.lao !== letter.lao);
  if (duplicates.length === 0) return letter.roman;
  const meta = CLASS_META[letter.class];
  return `${letter.roman} · ${meta.en.toLowerCase()}`;
}

export interface AlphaGroup {
  id: string;
  kind: 'consonants' | 'vowels';
  letters: AlphaLetter[];
}

export const CONSONANT_GROUPS: AlphaGroup[] = [
  {
    id: 'c1', kind: 'consonants',
    letters: [
      { lao: 'ກ', roman: 'k', class: 'mid', note: 'Like the k in "skip" — no puff of air. Mid class.', noteFr: 'Comme le k de « ski » — sans souffle. Classe moyenne.' },
      { lao: 'ຂ', roman: 'kh', class: 'high', note: 'A k with a puff of air (aspirated). High class — ex. ຂາ "leg" (rising tone).', noteFr: 'Un k aspiré, avec un souffle. Classe haute — ex. ຂາ « jambe » (ton montant).' },
      { lao: 'ຄ', roman: 'kh', class: 'low', note: 'Same "kh" sound as ຂ, but low class: ຄາ "stuck" (high tone) vs ຂາ "leg" (rising).', noteFr: 'Même son « kh » que ຂ, mais classe basse : ຄາ « coincé » (ton haut) vs ຂາ « jambe » (montant).' },
      { lao: 'ງ', roman: 'ng', class: 'low', note: 'Like "ng" in "sing", but at the start of a syllable. Low class.', noteFr: 'Le « ng » de « parking », en début de syllabe. Classe basse.' },
      { lao: 'ຈ', roman: 'ch', class: 'mid', note: 'Like "ch" in "chair" with no puff of air. Mid class.', noteFr: 'Comme le j de « jam » dans la prononciation de Vientiane. Classe moyenne.' },
    ],
  },
  {
    id: 'c2', kind: 'consonants',
    letters: [
      { lao: 'ສ', roman: 's', class: 'high', note: 'The everyday s. High class — ex. ສາມ "three".', noteFr: 'Le s du quotidien. Classe haute — ex. ສາມ « trois ».' },
      { lao: 'ຊ', roman: 's', class: 'low', note: 'Same /s/ sound as ສ, but low class — ex. ຊ້າງ "elephant" (saang).', noteFr: 'Même son /s/ que ສ, mais classe basse — ex. ຊ້າງ « éléphant » (saang).' },
      { lao: 'ຍ', roman: 'ny', class: 'low', note: 'Like ny in "canyon". Low class.', noteFr: 'Comme « gn » dans « montagne ». Classe basse.' },
      { lao: 'ດ', roman: 'd', class: 'mid', note: 'Like d in "door". Mid class.', noteFr: 'Comme le d de « dame ». Classe moyenne.' },
      { lao: 'ຕ', roman: 't', class: 'mid', note: 'A plain t — no puff of air. Mid class.', noteFr: 'Un t simple — sans souffle. Classe moyenne.' },
    ],
  },
  {
    id: 'c3', kind: 'consonants',
    letters: [
      { lao: 'ຖ', roman: 'th', class: 'high', note: 'A t with a puff of air (aspirated). High class — ex. ຖືກ "cheap".', noteFr: 'Un t aspiré, avec un souffle. Classe haute — ex. ຖືກ « pas cher ».' },
      { lao: 'ທ', roman: 'th', class: 'low', note: 'Same /th/ sound as ຖ, but low class — ex. ທຸງ "flag".', noteFr: 'Même son /th/ que ຖ, mais classe basse — ex. ທຸງ « drapeau ».' },
      { lao: 'ນ', roman: 'n', class: 'low', note: 'Like n in "no". Low class.', noteFr: 'Comme le n de « non ». Classe basse.' },
      { lao: 'ບ', roman: 'b', class: 'mid', note: 'Like b in "be". Mid class.', noteFr: 'Comme le b de « bon ». Classe moyenne.' },
      { lao: 'ປ', roman: 'p', class: 'mid', note: 'A plain p — no puff of air. Mid class.', noteFr: 'Un p simple — sans souffle. Classe moyenne.' },
    ],
  },
  {
    id: 'c4', kind: 'consonants',
    letters: [
      { lao: 'ຜ', roman: 'ph', class: 'high', note: 'A p with a puff of air — never like "phone". High class — ex. ຜັກ "vegetable".', noteFr: 'Un p avec un souffle — jamais le f de « photo ». Classe haute — ex. ຜັກ « légume ».' },
      { lao: 'ຝ', roman: 'f', class: 'high', note: 'Like f in "fan". High class — ex. ຝັນ "rain".', noteFr: 'Comme le f de « fan ». Classe haute — ex. ຝັນ « pluie ».' },
      { lao: 'ພ', roman: 'ph', class: 'low', note: 'Same /ph/ sound as ຜ, but low class — ex. ພູ "mountain".', noteFr: 'Même son /ph/ que ຜ, mais classe basse — ex. ພູ « montagne ».' },
      { lao: 'ຟ', roman: 'f', class: 'low', note: 'Same /f/ sound as ຝ, but low class — ex. ໄຟ "fire".', noteFr: 'Même son /f/ que ຝ, mais classe basse — ex. ໄຟ « feu ».' },
      { lao: 'ມ', roman: 'm', class: 'low', note: 'Like m in "moon". Low class.', noteFr: 'Comme le m de « lune ». Classe basse.' },
    ],
  },
  {
    id: 'c5', kind: 'consonants',
    letters: [
      { lao: 'ຢ', roman: 'y', class: 'mid', note: 'Like y in "yes". Mid class.', noteFr: 'Comme le y de « yes ». Classe moyenne.' },
      { lao: 'ຣ', roman: 'r', class: 'low', note: 'Rare — loans and foreign names. Said "r" or "l": most Lao say "l" (ໂຣກ "disease" = "lok"). Low class.', noteFr: 'Rare — emprunts et noms étrangers. Se dit « r » ou « l » : la plupart des Lao disent « l » (ໂຣກ « maladie » = « lok »). Classe basse.' },
      { lao: 'ລ', roman: 'l', class: 'low', note: 'A clear "l" (some speakers slide towards "r"). Low class.', noteFr: 'Un « l » clair (parfois proche du « r »). Classe basse.' },
      { lao: 'ຫ', roman: 'h', class: 'high', note: 'Like h in "hat". High class. Before another consonant it goes silent and raises its class: ໝາ "dog" is said "maa".', noteFr: 'Comme le h de « hat ». Classe haute. Devant une consonne, il devient muet et change sa classe : ໝາ « chien » se dit « maa ».' },
      { lao: 'ອ', roman: 'o', class: 'mid', note: 'The vowel carrier: a glottal stop that holds vowels (ອາ = "aa"). Mid class.', noteFr: 'Le porteur de voyelle : un petit coup de glotte qui soutient les voyelles (ອາ = « aa »). Classe moyenne.' },
    ],
  },
  {
    id: 'c6', kind: 'consonants',
    letters: [
      { lao: 'ຮ', roman: 'h', class: 'low', note: 'Same /h/ sound as ຫ, but low class — ex. ຮັກ "to love".', noteFr: 'Même son /h/ que ຫ, mais classe basse — ex. ຮັກ « aimer ».' },
      { lao: 'ວ', roman: 'w', class: 'low', note: 'Like w in "we". Low class.', noteFr: 'Comme le w de « ouate ». Classe basse.' },
    ],
  },
];

// Vowel sets, each sign shown on the carrier ກ. Displayed syllables are what
// the learner drills; the vowel sign itself is highlighted by position.
export const VOWEL_GROUPS: AlphaGroup[] = [
  {
    id: 'v1', kind: 'vowels',
    letters: [
      { lao: 'ກະ', roman: 'ka', note: 'Short a, as in "ah!".', noteFr: 'a bref, comme dans « ah ! ».' },
      { lao: 'ກາ', roman: 'kaa', note: 'Long aa, held twice as long.', noteFr: 'aa long, tenu deux fois plus longtemps.' },
      { lao: 'ກິ', roman: 'ki', note: 'Short i, as in "ship".', noteFr: 'i bref, comme dans « ship ».' },
      { lao: 'ກີ', roman: 'kii', note: 'Long ii, as in "see".', noteFr: 'ii long, comme dans « see ».' },
      { lao: 'ກຸ', roman: 'ku', note: 'Short u, as in "book".', noteFr: 'ou bref, comme dans « bout ».' },
      { lao: 'ກູ', roman: 'kuu', note: 'Long uu, as in "school".', noteFr: 'ou long, comme dans « boue ».' },
    ],
  },
  {
    id: 'v2', kind: 'vowels',
    letters: [
      { lao: 'ເກ', roman: 'ke', note: 'The e sign sits BEFORE its consonant.', noteFr: 'Le signe e se place AVANT la consonne.' },
      { lao: 'ແກ', roman: 'kae', note: 'Double e sign — a long open "eh", as in "air".', noteFr: 'Double signe e — un è long, comme dans « maître ».' },
      { lao: 'ໂກ', roman: 'ko', note: 'The o sign sits BEFORE its consonant.', noteFr: 'Le signe o se place AVANT la consonne.' },
      { lao: 'ກອ', roman: 'kor', note: 'Written with ອ after the consonant; a rounder aw than ໂກ.', noteFr: 'Écrit avec ອ après la consonne ; un « aw » plus rond que ໂກ.' },
      { lao: 'ໄກ', roman: 'kai', note: 'ai — as in ໄກ່ (kai, chicken).', noteFr: 'aï — comme dans ໄກ່ (kai, poulet).' },
      { lao: 'ໃກ', roman: 'kai', note: 'Said the same as ໄກ today; you will meet it inside words.', noteFr: 'Prononcé comme ໄກ aujourd’hui ; présent dans de nombreux mots.' },
    ],
  },
  {
    id: 'v3', kind: 'vowels',
    letters: [
      { lao: 'ກາມ', roman: 'kam', note: 'Syllables can end in m: kam.', noteFr: 'Une syllabe peut finir par m : kam.' },
      { lao: 'ການ', roman: 'kan', note: '…or in n: kan.', noteFr: '…ou par n : kan.' },
      { lao: 'ກອງ', roman: 'kong', note: '…or in ng: kong.', noteFr: '…ou par ng : kong.' },
      { lao: 'ກາຍ', roman: 'kai', note: '…or in y: kai.', noteFr: '…ou par y : kai.' },
      { lao: 'ກາວ', roman: 'kao', note: '…or in w, heard as ao: kao.', noteFr: '…ou par w, entendu « ao » : kao.' },
    ],
  },
];

export const ALPHA_GROUPS: AlphaGroup[] = [...CONSONANT_GROUPS, ...VOWEL_GROUPS];

export function groupById(id: string): AlphaGroup | undefined {
  return ALPHA_GROUPS.find((g) => g.id === id);
}

export const ALL_LETTERS: AlphaLetter[] = ALPHA_GROUPS.flatMap((g) => g.letters);
