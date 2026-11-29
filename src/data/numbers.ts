// Lao number system: digits, spoken/written forms and conversion.
// Lao uses its own numeral glyphs (0-9) plus spoken words borrowed and native.
// Supports 0 .. 99,999,999. Vientiane standard forms.

export const LAO_DIGITS = ['໐', '໑', '໒', '໓', '໔', '໕', '໖', '໗', '໘', '໙'] as const;

export const LAO_UNITS = ['ຫຼຸບ', 'ໜຶ່ງ', 'ສອງ', 'ສາມ', 'ສີ່', 'ຫ້າ', 'ຫົກ', 'ເຈັດ', 'ແປດ', 'ເກົ້າ'] as const;
export const LAO_TEN = 'ສິບ';
export const LAO_ELEVEN = 'ສິບເອັດ';
export const LAO_TENS_PREFIX = 'ຊາວ'; // 2x..9x -> X + ສິບ (30 = ສາມສິບ), but 2x = ຊາວ..
export const LAO_HUNDRED = 'ຮ້ອຍ';
export const LAO_THOUSAND = 'ພັນ';
export const LAO_TEN_THOUSAND = 'ໝ່ວນ';
export const LAO_MILLION = 'ລ້ານ';

export const NUM_MAX = 99_999_999;

/** 4821 -> '໔໘໒໑' */
export function toLaoDigits(n: number): string {
  if (n < 0 || !Number.isInteger(n)) return '';
  if (n === 0) return LAO_DIGITS[0];
  let s = '';
  let v = n;
  while (v > 0) {
    s = LAO_DIGITS[v % 10] + s;
    v = Math.floor(v / 10);
  }
  return s;
}

/** spell 1..99 (no powers of ten) */
function spellSmall(n: number): string {
  if (n <= 0 || n >= 100) return '';
  if (n <= 9) return LAO_UNITS[n];
  if (n === 10) return LAO_TEN;
  if (n === 11) return LAO_ELEVEN;
  if (n <= 19) return LAO_TEN + LAO_UNITS[n - 10];
  const tens = Math.floor(n / 10);
  const ones = n % 10;
  if (tens === 2 && ones === 0) return LAO_TENS_PREFIX;
  if (tens === 2) return LAO_TENS_PREFIX + (ones === 1 ? 'ເອັດ' : LAO_UNITS[ones]);
  return LAO_UNITS[tens] + LAO_TEN + (ones ? LAO_UNITS[ones] : '');
}

/** spell 1..999 including hundreds */
function spellUnderThousand(n: number): string {
  if (n <= 0) return '';
  const hundreds = Math.floor(n / 100);
  const rest = n % 100;
  let s = '';
  if (hundreds) s += LAO_UNITS[hundreds] + LAO_HUNDRED;
  if (rest) s += spellSmall(rest);
  return s;
}

/**
 * 0 .. 99,999,999 -> spoken Lao words, e.g.
 * 12345 -> 'ສິບສອງໝ່ວນສາມພັນສີ່ຮ້ອຍຫ້າສິບຫ້າ'
 */
export function toLaoWords(n: number): string {
  if (!Number.isInteger(n) || n < 0 || n > NUM_MAX) return '';
  if (n === 0) return LAO_UNITS[0];
  let s = '';
  const millions = Math.floor(n / 1_000_000);
  const rest = n % 1_000_000;
  if (millions) s += spellUnderThousand(millions) + LAO_MILLION;
  const tenThousands = Math.floor(rest / 10_000) % 100;
  const thousands = Math.floor(rest / 1000) % 10;
  const underThousand = rest % 1000;
  if (tenThousands) s += spellSmall(tenThousands) + LAO_TEN_THOUSAND;
  if (thousands) s += LAO_UNITS[thousands] + LAO_THOUSAND;
  if (underThousand) s += spellUnderThousand(underThousand);
  return s;
}

/** 12345 -> '໑໒,໓໔໕' with thin separators (Lao uses the same grouping as English) */
export function toLaoDigitsGrouped(n: number): string {
  const raw = toLaoDigits(n);
  if (!raw) return '';
  const grouped = n.toLocaleString('en-US');
  return grouped.replace(/\d/g, (d) => LAO_DIGITS[Number(d)]);
}
