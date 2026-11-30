// Tone reference + ear-training data (Vientiane pronunciation).
// Contours are normalized pitch samples (0 = lowest, 1 = highest) drawn as a
// polyline on a small SVG chart on the /tones page.

export type ToneId = 'mid' | 'low' | 'high' | 'rising' | 'falling' | 'checked';

export interface ToneExample {
  lao: string;
  roman: string;
  en: string;
  fr: string;
  /** vocab id with native audio (served from public/audio), when we have one */
  vocabId?: string;
}

export interface Tone {
  id: ToneId;
  num: number;
  label: string;
  labelFr: string;
  /** the tone mark that most often writes this tone ('' = none needed) */
  mark: string;
  hint: string;
  hintFr: string;
  /** pitch contour samples, 0 (low) .. 1 (high) */
  contour: number[];
  examples: ToneExample[];
}

export const TONES: Tone[] = [
  {
    id: 'mid',
    num: 1,
    label: 'Mid',
    labelFr: 'Médian',
    mark: '',
    hint: 'A steady, calm pitch — like saying "ma" in English with no emotion.',
    hintFr: 'Une hauteur stable et calme — comme « ma » en français, sans émotion.',
    contour: [0.55, 0.55, 0.55, 0.55, 0.55, 0.55],
    examples: [
      { lao: 'ຂາວ', roman: 'khao', en: 'white', fr: 'blanc', vocabId: 'white' },
      { lao: 'ເກົ່າ', roman: 'kao', en: 'old', fr: 'vieux', vocabId: 'old' },
      { lao: 'ປາ', roman: 'pa', en: 'fish', fr: 'poisson', vocabId: 'fish' },
    ],
  },
  {
    id: 'low',
    num: 2,
    label: 'Low',
    labelFr: 'Bas',
    mark: '່',
    hint: 'Spoken lower than your normal voice — often written with ່ (mai ek).',
    hintFr: 'Prononcé plus bas que votre voix normale — souvent écrit avec ່ (mai ek).',
    contour: [0.34, 0.32, 0.3, 0.28, 0.26, 0.25],
    examples: [
      { lao: 'ໃໝ່', roman: 'mai', en: 'new', fr: 'nouveau', vocabId: 'new' },
      { lao: 'ຄົນ', roman: 'khon', en: 'person', fr: 'personne', vocabId: 'person' },
    ],
  },
  {
    id: 'high',
    num: 3,
    label: 'High',
    labelFr: 'Haut',
    mark: '້',
    hint: 'Spoken higher than normal, without stress or emotion.',
    hintFr: 'Prononcé plus haut que la normale, sans insistance ni émotion.',
    contour: [0.78, 0.8, 0.8, 0.79, 0.78, 0.78],
    examples: [
      { lao: 'ເຂົ້າ', roman: 'khao', en: 'rice', fr: 'riz', vocabId: 'rice' },
    ],
  },
  {
    id: 'rising',
    num: 4,
    label: 'Rising',
    labelFr: 'Montant',
    mark: '໊',
    hint: 'Starts low and rises — like an English "huh?" asking a question.',
    hintFr: 'Commence bas et monte — comme « hein ? » en français.',
    contour: [0.3, 0.36, 0.45, 0.55, 0.66, 0.78],
    examples: [
      { lao: 'ບໍ່', roman: 'baw', en: 'no / not', fr: 'non / ne pas', vocabId: 'no' },
    ],
  },
  {
    id: 'falling',
    num: 5,
    label: 'Falling',
    labelFr: 'Descendant',
    mark: '໋',
    hint: 'Starts high and falls — like calling out "No!" to someone far away.',
    hintFr: 'Commence haut et descend — comme « Non ! » crié de loin.',
    contour: [0.8, 0.76, 0.68, 0.56, 0.44, 0.32],
    examples: [
      { lao: 'ເກົ້າ', roman: 'kao', en: 'nine', fr: 'neuf', vocabId: 'n9' },
      { lao: 'ເຈົ້າ', roman: 'jao', en: 'you (polite)', fr: 'vous (poli)', vocabId: 'you' },
    ],
  },
  {
    id: 'checked',
    num: 6,
    label: 'Checked (short & sharp)',
    labelFr: 'Bloqué (bref et sec)',
    mark: '',
    hint: 'Dead syllables (ending in -k/-t/-p or a short vowel) — cut off abruptly, slightly high.',
    hintFr: 'Syllabes mortes (finissant en -k/-t/-p ou voyelle brève) — coupées net, un peu hautes.',
    contour: [0.85, 0.82, 0.76, 0.66, 0.5, 0.3],
    examples: [
      { lao: 'ຈັກ', roman: 'chak', en: 'small quantity / a bit', fr: 'un peu' },
      { lao: 'ຕັດ', roman: 'tat', en: 'to cut', fr: 'couper' },
      { lao: 'ບັດ', roman: 'bat', en: 'card / ticket', fr: 'carte / billet' },
    ],
  },
];

export const TONE_BY_ID: Record<ToneId, Tone> = Object.fromEntries(
  TONES.map((t) => [t.id, t]),
) as Record<ToneId, Tone>;

/** All examples flattened, tagged with their tone — the quiz pool. */
export const TONE_QUIZ_POOL: Array<ToneExample & { tone: ToneId }> = TONES.flatMap((t) =>
  t.examples.map((e) => ({ ...e, tone: t.id })),
);

/** The famous "same letters, different tone" family used in the grammar guide. */
export const MINIMAL_PAIRS: Array<{ lao: string; roman: string; en: string; fr: string; tone: ToneId; vocabId?: string }> = [
  { lao: 'ເຂົ້າ', roman: 'khao', en: 'rice', fr: 'riz', tone: 'high', vocabId: 'rice' },
  { lao: 'ຂາວ', roman: 'khao', en: 'white', fr: 'blanc', tone: 'mid', vocabId: 'white' },
  { lao: 'ເກົ່າ', roman: 'kao', en: 'old', fr: 'vieux', tone: 'mid', vocabId: 'old' },
  { lao: 'ເກົ້າ', roman: 'kao', en: 'nine', fr: 'neuf', tone: 'falling', vocabId: 'n9' },
  { lao: 'ໃໝ່', roman: 'mai', en: 'new', fr: 'nouveau', tone: 'low', vocabId: 'new' },
  { lao: 'ບໍ່', roman: 'baw', en: 'no / not', fr: 'non / ne pas', tone: 'rising', vocabId: 'no' },
];
