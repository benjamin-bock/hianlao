// Achievement catalog integrity + unlock logic with synthetic progress.
import assert from 'node:assert/strict';

const { ACHIEVEMENTS } = await import('../src/lib/achievements.ts');
const { UNITS } = await import('../src/data/units.ts');
let passed = 0;
const check = (name, cond) => {
  assert.ok(cond, `FAIL: ${name}`);
  passed++;
  console.log(`  ✔ ${name}`);
};
const hasLao = (s) => [...String(s)].some((ch) => { const c = ch.codePointAt(0); return c >= 0x0E80 && c <= 0x0EFF; });
const base = { done: {}, xp: 0, streak: 0, lastVisit: null, goal: 20, xpToday: 0, today: null, reviews: {} };

check('at least 20 achievements', ACHIEVEMENTS.length >= 20);
check(`every badge has a unique id (${ACHIEVEMENTS.length} badges)`, new Set(ACHIEVEMENTS.map((a) => a.id)).size === ACHIEVEMENTS.length);
check('every badge names EN/FR/LAO', ACHIEVEMENTS.every((a) => a.name.en && a.name.fr && a.name.la));
check('every badge descs EN/FR/LAO', ACHIEVEMENTS.every((a) => a.desc.en && a.desc.fr && a.desc.la));
check('every Lao badge name is Lao script', ACHIEVEMENTS.every((a) => hasLao(a.name.la)));
check('every badge exposes progress (have/need)', ACHIEVEMENTS.every((a) => a.progress && a.progress(base).need >= 1));
check('every badge has an icon', ACHIEVEMENTS.every((a) => a.icon.length > 0));

// per-unit badges: one per unit after unit 1, unlocked only when its unit is done
const unitBadges = ACHIEVEMENTS.filter((a) => a.id.startsWith('unit-'));
check('12 per-unit badges (unit 1 keeps hello-lao)', unitBadges.length === UNITS.length - 1);
const u2 = UNITS.find((u) => u.num === 2);
const doneU2 = { done: Object.fromEntries(u2.lessons.map((l) => [l.id, 1])), xp: 0, streak: 0, lastVisit: null, goal: 20, xpToday: 0, today: null, reviews: {} };
check('unit-2 badge unlocks when unit 2 is complete', ACHIEVEMENTS.find((a) => a.id === 'unit-2').check(doneU2));
check('unit-3 badge stays locked when only unit 2 is done', !ACHIEVEMENTS.find((a) => a.id === 'unit-3').check(doneU2));
const partialU2 = { ...doneU2, done: { [u2.lessons[0].id]: 1 } };
const p = ACHIEVEMENTS.find((a) => a.id === 'unit-2').progress(partialU2);
check('unit badge progress counts lessons done (1/3)', p.have === 1 && p.need === u2.lessons.length);

// xp / streak / perfect-lesson badges with synthetic state
check('xp50 locked at 49 XP', !ACHIEVEMENTS.find((a) => a.id === 'xp50').check({ ...base, xp: 49 }));
check('xp50 unlocked at 50 XP', ACHIEVEMENTS.find((a) => a.id === 'xp50').check({ ...base, xp: 50 }));
check('streak7 unlocked at 7 days', ACHIEVEMENTS.find((a) => a.id === 'streak7').check({ ...base, streak: 7 }));
check('perfect10 locked at 9 perfect lessons', !ACHIEVEMENTS.find((a) => a.id === 'perfect10').check({ ...base, perfectLessons: 9 }));
check('perfect10 unlocked at 10 perfect lessons', ACHIEVEMENTS.find((a) => a.id === 'perfect10').check({ ...base, perfectLessons: 10 }));
check('perfect10 progress reports 9/10', ACHIEVEMENTS.find((a) => a.id === 'perfect10').progress({ ...base, perfectLessons: 9 }).have === 9);

// alphabet badges read the separate alphabet store (empty in Node -> locked, no crash)
check('alpha-start does not crash with an empty alphabet store', !ACHIEVEMENTS.find((a) => a.id === 'alpha-start').check(base));
check('alphabet-master does not crash with an empty alphabet store', !ACHIEVEMENTS.find((a) => a.id === 'alphabet-master').check(base));
check('alphabet-master needs every letter (44)', ACHIEVEMENTS.find((a) => a.id === 'alphabet-master').progress(base).need === 44);

console.log(`\nACHIEVEMENT TESTS PASSED ✔ (${passed} assertions)`);
