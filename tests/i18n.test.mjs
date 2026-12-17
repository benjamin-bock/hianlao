// pf()/def()/noteOf() language resolution — the multilingual data layer.
// EN uses the base fields, FR prefers *Fr, LAO prefers *La; both fall back to
// English when the localized field is missing (tiles prompts stay English in
// LAO mode because a Lao prompt would leak the answer).
import assert from 'node:assert/strict';

const { pf, def, noteOf, setLang, t, DICT } = await import('../src/lib/i18n.ts');

const lesson = { title: 'Hello & goodbye', titleFr: 'Bonjour et au revoir', titleLa: 'ສະບາຍດີ ແລະ ລາກ່ອນ' };
const word = { en: 'Hello', fr: 'Bonjour', la: 'ຄຳທັກທາຍ' };
const noted = { note: 'the greeting asks: are you well?', noteFr: 'la salutation demande : allez-vous bien ?', noteLa: 'ຄຳທັກທາຍນີ້ແປຄວາມວ່າ: ເຈົ້າສະບາຍສະພາບດີບໍ?' };
const tilesEx = { en: 'How are you?', enFr: 'Comment allez-vous ?' };

let passed = 0;
const check = (name, cond) => {
  assert.ok(cond, `FAIL: ${name}`);
  passed++;
  console.log(`  ✔ ${name}`);
};

setLang('fr');
check('pf fr resolves titleFr', pf(lesson, 'title') === 'Bonjour et au revoir');
check('def fr resolves the French meaning', def(word) === 'Bonjour');
check('noteOf fr resolves noteFr', noteOf(noted) === noted.noteFr);
check('tiles prompt uses the French sentence in FR mode', pf(tilesEx, 'en') === 'Comment allez-vous ?');

setLang('la');
check('pf la resolves titleLa', pf(lesson, 'title') === 'ສະບາຍດີ ແລະ ລາກ່ອນ');
check('def la resolves the Lao meaning', def(word) === 'ຄຳທັກທາຍ');
check('noteOf la resolves noteLa', noteOf(noted) === noted.noteLa);
check('pf la falls back to English without a La field', pf({ title: 'Only English', titleFr: 'Seulement français' }, 'title') === 'Only English');
check('def la falls back to English without la', def({ en: 'Only English', fr: 'Seulement français' }) === 'Only English');
check('tiles prompt stays English in LAO mode (no answer leak)', pf(tilesEx, 'en') === 'How are you?');

setLang('en');
check('pf en resolves the base field', pf(lesson, 'title') === 'Hello & goodbye');
check('def en resolves the English meaning', def(word) === 'Hello');
check('noteOf en resolves the English note', noteOf(noted) === noted.note);
check('t() returns the EN dict value', t('done_title') === 'Lesson complete!');

setLang('fr');
check('t() accepts an explicit locale without changing the active one', t('done_title', 'en') === 'Lesson complete!' && t('done_title') === 'Leçon terminée !');
check('pf() accepts an explicit locale', pf(lesson, 'title', 'en') === 'Hello & goodbye' && pf(lesson, 'title', 'fr') === 'Bonjour et au revoir');
check('def() accepts an explicit locale', def(word, 'en') === 'Hello' && def(word, 'fr') === 'Bonjour');
check('noteOf() accepts an explicit locale', noteOf(noted, 'en') === noted.note && noteOf(noted, 'fr') === noted.noteFr);
setLang('en');

// Every UI string must exist in all three languages — no missing FR/LAO keys.
const enKeys = Object.keys(DICT.en);
const missingFr = enKeys.filter((k) => !(k in DICT.fr));
const missingLa = enKeys.filter((k) => !(k in DICT.la));
check(`all ${enKeys.length} EN keys exist in FR (missing: ${missingFr.join(', ') || 'none'})`, missingFr.length === 0);
check(`all ${enKeys.length} EN keys exist in LAO (missing: ${missingLa.join(', ') || 'none'})`, missingLa.length === 0);
check('no empty-string translations', [...enKeys, ...Object.keys(DICT.fr), ...Object.keys(DICT.la)]
  .every((k) => DICT.en[k] !== '' && DICT.fr[k] !== '' && DICT.la[k] !== ''));

console.log(`\nI18N TESTS PASSED ✔ (${passed} assertions)`);
