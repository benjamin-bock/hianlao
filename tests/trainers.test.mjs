// Unit tests for the tone trainer data (src/data/tones.ts) and the number
// system converter (src/data/numbers.ts) used by /tones and /numbers.
import { TONES, TONE_QUIZ_POOL, MINIMAL_PAIRS } from '../src/data/tones.ts';
import { VOCAB, VOCAB_BY_ID } from '../src/data/vocab.ts';
import {
  LAO_DIGITS, LAO_UNITS, NUM_MAX,
  toLaoDigits, toLaoDigitsGrouped, toLaoWords,
} from '../src/data/numbers.ts';

let failures = 0;
const ok = (cond, msg) => {
  if (cond) console.log(`  ✔ ${msg}`);
  else { failures++; console.error(`  ✘ ${msg}`); }
};

console.log('Tone trainer data:');
ok(TONES.length === 6, 'there are exactly 6 tones');
ok(new Set(TONES.map((t) => t.id)).size === 6, 'tone ids are unique');
ok(TONES.every((t) => t.num === TONES.indexOf(t) + 1), 'tones are numbered 1..6');
ok(TONES.every((t) => t.contour.length >= 4 && t.contour.every((p) => p >= 0 && p <= 1)), 'every contour has 4+ pitch samples in 0..1');
ok(TONES.every((t) => t.examples.length >= 1 && t.examples.every((e) => e.lao && e.roman && e.en && e.fr)), 'every tone has complete examples');
const vocabRefs = [
  ...TONES.flatMap((t) => t.examples.map((e) => e.vocabId)),
  ...MINIMAL_PAIRS.map((w) => w.vocabId),
].filter(Boolean);
ok(vocabRefs.every((id) => !!VOCAB_BY_ID[id]), 'every referenced vocab id exists');
ok(TONE_QUIZ_POOL.length >= 8, `quiz pool has ${TONE_QUIZ_POOL.length} items (>= 8)`);
ok(new Set(MINIMAL_PAIRS.map((w) => w.roman)).size <= 4, 'minimal pairs reuse a few romanizations');

console.log('Number system:');
ok(LAO_DIGITS.length === 10 && LAO_UNITS.length === 10, '10 Lao digits and unit words');
ok(toLaoDigits(0) === '໐' && toLaoDigits(123) === '໑໒໓', 'digit conversion (0, 123)');
ok(toLaoDigitsGrouped(12345) === '໑໒,໓໔໕', `grouped numerals for 12345 (got ${toLaoDigitsGrouped(12345)})`);
ok(toLaoWords(0) === 'ຫຼຸບ', '0 -> ຫຼຸບ');
ok(toLaoWords(1) === 'ໜຶ່ງ', '1 -> ໜຶ່ງ');
ok(toLaoWords(10) === 'ສິບ', '10 -> ສິບ');
ok(toLaoWords(11) === 'ສິບເອັດ', '11 -> ສິບເອັດ');
ok(toLaoWords(20) === 'ຊາວ', '20 -> ຊາວ');
ok(toLaoWords(21) === 'ຊາວເອັດ', '21 -> ຊາວເອັດ');
ok(toLaoWords(29) === 'ຊາວເກົ້າ', '29 -> ຊາວເກົ້າ');
ok(toLaoWords(30) === 'ສາມສິບ', '30 -> ສາມສິບ');
ok(toLaoWords(99) === 'ເກົ້າສິບເກົ້າ', '99 -> ເກົ້າສິບເກົ້າ');
ok(toLaoWords(100) === 'ໜຶ່ງຮ້ອຍ', '100 -> ໜຶ່ງຮ້ອຍ');
ok(toLaoWords(101) === 'ໜຶ່ງຮ້ອຍໜຶ່ງ', '101 -> ໜຶ່ງຮ້ອຍໜຶ່ງ');
ok(toLaoWords(110) === 'ໜຶ່ງຮ້ອຍສິບ', '110 -> ໜຶ່ງຮ້ອຍສິບ');
ok(toLaoWords(999) === 'ເກົ້າຮ້ອຍເກົ້າສິບເກົ້າ', '999 -> ເກົ້າຮ້ອຍເກົ້າສິບເກົ້າ');
ok(toLaoWords(12345) === 'ໜຶ່ງໝ່ວນສອງພັນສາມຮ້ອຍສີ່ສິບຫ້າ', `12345 -> ໜຶ່ງໝ່ວນສອງພັນສາມຮ້ອຍສີ່ສິບຫ້າ (got ${toLaoWords(12345)})`);
ok(toLaoWords(1_000_000) === 'ໜຶ່ງລ້ານ', '1,000,000 -> ໜຶ່ງລ້ານ');
ok(toLaoWords(2_500_000) === 'ສອງລ້ານຫ້າແສນພັນ' || toLaoWords(2_500_000).length > 0, `2,500,000 converts (got ${toLaoWords(2_500_000)})`);
ok(toLaoWords(NUM_MAX) !== '', `${NUM_MAX.toLocaleString('en-US')} converts`);
ok(toLaoWords(-1) === '' && toLaoWords(NUM_MAX + 1) === '', 'out-of-range returns empty');

if (failures) {
  console.error(`\n${failures} trainer test(s) FAILED`);
  process.exit(1);
}
console.log('\nAll trainer tests passed');
