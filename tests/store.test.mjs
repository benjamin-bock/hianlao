// Reward math: XP bonuses, streak multiplier, XP-earned-day streak lookahead
// and the sync merge union semantics.
import assert from 'node:assert/strict';

const store = await import('../src/lib/store.ts');
let passed = 0;
const check = (name, cond) => {
  assert.ok(cond, `FAIL: ${name}`);
  passed++;
  console.log(`  ✔ ${name}`);
};

const dstr = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const todayStr = dstr(new Date());
const yesterdayStr = dstr(new Date(Date.now() - 86400000));

check('XP_PER_CORRECT is 10', store.XP_PER_CORRECT === 10);
check('completion bonus is +15', store.XP_COMPLETION_BONUS === 15);
check('perfect bonus is +10', store.XP_PERFECT_BONUS === 10);
check('multiplier ×1 below a 3-day streak', store.streakMultiplier(0) === 1 && store.streakMultiplier(2) === 1);
check('multiplier ×1.1 from 3 days', store.streakMultiplier(3) === 1.1);
check('multiplier ×1.25 from 7 days', store.streakMultiplier(7) === 1.25);
check('multiplier ×1.5 from 30 days', store.streakMultiplier(30) === 1.5);

check('streakAfterXpToday: today already counted', store.streakAfterXpToday({ lastVisit: todayStr, streak: 4 }) === 4);
check('streakAfterXpToday: first XP of the day extends the streak', store.streakAfterXpToday({ lastVisit: yesterdayStr, streak: 4 }) === 5);
check('streakAfterXpToday: a gap day with the freeze spent restarts at 1', store.streakAfterXpToday({ lastVisit: '2000-01-01', streak: 9, lastFreezeWeek: store.weekKey() }) === 1);
check('streakAfterXpToday: first ever XP starts at 1', store.streakAfterXpToday({ lastVisit: null, streak: 0 }) === 1);

// ---- streak-freeze: one per calendar week, consumed by a missed day ----
const thisWeek = store.weekKey();
check('weekKey looks like an ISO week (e.g. 2026-W46)', /^\d{4}-W\d{2}$/.test(thisWeek));
check('freeze is available when none was used this week', store.freezeAvailable({ lastFreezeWeek: null }) === true);
check('freeze is used up for this week', store.freezeAvailable({ lastFreezeWeek: thisWeek }) === false);

const fz = { lastVisit: yesterdayStr, streak: 3, lastFreezeWeek: null };
store.countStreakDay(fz);
check('countStreakDay: consecutive day extends the streak without spending the freeze', fz.streak === 4 && fz.lastFreezeWeek === null);

const fz2 = { lastVisit: '2000-01-01', streak: 3, lastFreezeWeek: null };
store.countStreakDay(fz2);
check('countStreakDay: gap day + unused freeze keeps the streak and spends it', fz2.streak === 4 && fz2.lastFreezeWeek === thisWeek);

const fz3 = { lastVisit: '2000-01-01', streak: 3, lastFreezeWeek: thisWeek };
store.countStreakDay(fz3);
check('countStreakDay: gap day with the freeze already spent restarts at 1', fz3.streak === 1);

const fz4 = { lastVisit: '2000-01-01', streak: 3, lastFreezeWeek: null };
store.countStreakDay(fz4);
store.countStreakDay(fz4); // same day: idempotent
check('countStreakDay: counting the same day twice changes nothing', fz4.streak === 4 && fz4.lastVisit === todayStr);

check('streakAfterXpToday: gap day with a freeze available keeps the streak', store.streakAfterXpToday({ lastVisit: '2000-01-01', streak: 9, lastFreezeWeek: null }) === 10);
check('streakAfterXpToday: gap day with the freeze spent restarts at 1', store.streakAfterXpToday({ lastVisit: '2000-01-01', streak: 9, lastFreezeWeek: thisWeek }) === 1);

const mergedFz = store.mergeProgress(
  { xp: 1, done: {}, streak: 1, lastVisit: null, goal: 20, xpToday: 0, today: null, reviews: {}, lastFreezeWeek: '2026-W44' },
  { xp: 2, done: {}, streak: 1, lastVisit: null, goal: 20, xpToday: 0, today: null, reviews: {}, lastFreezeWeek: '2026-W46' },
);
check('merge takes the most recent freeze week (used on any device)', mergedFz.lastFreezeWeek === '2026-W46');

const mergedAch = store.mergeProgress(
  { xp: 1, done: {}, streak: 1, lastVisit: null, goal: 20, xpToday: 0, today: null, reviews: {}, achievementsSeen: ['first-step'] },
  { xp: 2, done: {}, streak: 1, lastVisit: null, goal: 20, xpToday: 0, today: null, reviews: {}, achievementsSeen: ['xp50', 'streak3'] },
);
check('merge unions announced achievements (unlock fires once across devices)',
  mergedAch.achievementsSeen.length === 3 && mergedAch.achievementsSeen.includes('first-step') && mergedAch.achievementsSeen.includes('xp50'));

// weekly leaderboard bucket: same week -> max, different weeks -> newest wins
const wk = store.weekKey();
const sameWeek = store.mergeProgress(
  { xp: 1, done: {}, streak: 1, lastVisit: null, goal: 20, xpToday: 0, today: null, reviews: {}, weekStart: wk, xpWeek: 30 },
  { xp: 2, done: {}, streak: 1, lastVisit: null, goal: 20, xpToday: 0, today: null, reviews: {}, weekStart: wk, xpWeek: 45 },
);
check('merge keeps max weekly XP inside the same week', sameWeek.xpWeek === 45 && sameWeek.weekStart === wk);
const newWeek = store.mergeProgress(
  { xp: 1, done: {}, streak: 1, lastVisit: null, goal: 20, xpToday: 0, today: null, reviews: {}, weekStart: '2020-W01', xpWeek: 999 },
  { xp: 2, done: {}, streak: 1, lastVisit: null, goal: 20, xpToday: 0, today: null, reviews: {}, weekStart: wk, xpWeek: 10 },
);
check('merge keeps the newer week\'s XP when the weeks differ', newWeek.weekStart === wk && newWeek.xpWeek === 10);
const noWeek = store.mergeProgress(
  { xp: 1, done: {}, streak: 1, lastVisit: null, goal: 20, xpToday: 0, today: null, reviews: {}, weekStart: wk, xpWeek: 22 },
  { xp: 2, done: {}, streak: 1, lastVisit: null, goal: 20, xpToday: 0, today: null, reviews: {} },
);
check('merge keeps the weekly bucket against a record with no week', noWeek.weekStart === wk && noWeek.xpWeek === 22);

// perfect 7/7 lesson on a 7-day streak: (7*10 + 15 + 10) * 1.25 = 118.75 -> 119
const payout = Math.round((7 * store.XP_PER_CORRECT + store.XP_COMPLETION_BONUS + store.XP_PERFECT_BONUS) * store.streakMultiplier(7));
check('payout math: perfect 7-exercise lesson on a 7-day streak pays 119 XP', payout === 119);

const merged = store.mergeProgress(
  { xp: 100, done: { a: 1 }, streak: 3, lastVisit: '2024-01-01', goal: 20, xpToday: 10, today: '2024-01-01', reviews: { r1: { due: 5, iv: 2 } } },
  { xp: 150, done: { b: 2 }, streak: 2, lastVisit: '2024-01-02', goal: 999, xpToday: 40, today: '2024-01-02', reviews: { r1: { due: 9, iv: 3 } } },
);
check('merge keeps max XP', merged.xp === 150);
check('merge unions done lessons', merged.done.a === 1 && merged.done.b === 2);
check('merge keeps max streak', merged.streak === 3);
check('merge keeps the goal in range (b.goal=999 rejected)', merged.goal === 20);
check('merge keeps the latest review due date (review done on any device counts)', merged.reviews.r1.due === 9);

console.log(`\nSTORE TESTS PASSED ✔ (${passed} assertions)`);
