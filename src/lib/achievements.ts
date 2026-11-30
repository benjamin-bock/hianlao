// Achievements (badges) computed from local progress state.
// name/desc are {en, fr, la} triples, resolved by the current UI language.
// Every badge also exposes progress {have, need} so locked ones can hint how
// far away they are ("7/10 lessons toward…").
'use client';

// relative imports (not '@/') so node test runners can import this module too
import { getState, totalDone, markAchievementsSeen, type Progress } from './store.ts';
import { getLang } from './i18n.ts';
import { UNITS } from '../data/units.ts';
import { ALPHA_GROUPS } from '../data/alphabet.ts';
import { loadStore, knownCount, totalLetters, letterLevel, MAX_LV } from './alpha-progress.ts';

const totalLessons = UNITS.reduce((n, u) => n + u.lessons.length, 0);
const L = (en: string, fr: string, la: string) => ({ en, fr, la });

export interface Achievement {
  id: string;
  icon: string;
  name: { en: string; fr: string; la: string };
  desc: { en: string; fr: string; la: string };
  check: (s: Progress) => boolean;
  /** how far the learner is toward the badge (locked hints) */
  progress?: (s: Progress) => { have: number; need: number };
}

// letters met / mastered in the alphabet trainer (separate localStorage store)
const knownAlpha = () => knownCount(loadStore());
const masteredAlpha = () => {
  const store = loadStore();
  return ALPHA_GROUPS.reduce(
    (n, g) => n + g.letters.filter((_, i) => letterLevel(store, g.id, i + 1) >= MAX_LV).length,
    0,
  );
};

// one badge per unit (unit 1 keeps its hello-lao badge) — emoji stays the unit's
const unitBadges: Achievement[] = UNITS.slice(1).map((u) => ({
  id: `unit-${u.num}`,
  icon: u.icon,
  name: L(`Unit ${u.num} cleared`, `Unité ${u.num} terminée`, `ຈົບໜ່ວຍ ${u.num} ແລ້ວ`),
  desc: L(
    `Finish every lesson of Unit ${u.num}`,
    `Termine toutes les leçons de l’unité ${u.num}`,
    `ຈົບທຸກບົດຮຽນໃນໜ່ວຍທີ ${u.num}`,
  ),
  check: (s) => u.lessons.every((l) => s.done[l.id]),
  progress: (s) => ({ have: u.lessons.filter((l) => s.done[l.id]).length, need: u.lessons.length }),
}));

const alphabetBadges: Achievement[] = [
  {
    id: 'alpha-start', icon: '🔤',
    name: L('First letters', 'Premières lettres', 'ຕົວອັກສອນທຳອິດ'),
    desc: L('Meet 10 letters of the Lao alphabet', 'Fais connaissance de 10 lettres de l’alphabet lao', 'ຮູ້ຈັກ 10 ຕົວອັກສອນລາວ'),
    check: () => knownAlpha() >= 10,
    progress: () => ({ have: knownAlpha(), need: 10 }),
  },
  {
    id: 'alphabet-master', icon: '🏅',
    name: L('Script master', 'Maître de l’écriture', 'ຊຳນານອັກສອນ'),
    desc: L('Master every letter of the Lao script', 'Maîtrise toutes les lettres de l’alphabet lao', 'ຊຳນານຕົວອັກສອນລາວທຸກຕົວ'),
    check: () => masteredAlpha() >= totalLetters(),
    progress: () => ({ have: masteredAlpha(), need: totalLetters() }),
  },
];

export const ACHIEVEMENTS: Achievement[] = [
  // the journey, roughly in the order a learner reaches them
  {
    id: 'first-step', icon: '👣', name: L('First step', 'Premier pas', 'ກ້າວທຳອິດ'),
    desc: L('Complete your first lesson', 'Termine ta première leçon', 'ຮຽນບົດຮຽນທຳອິດສຳເລັດ'),
    check: () => totalDone() >= 1,
    progress: () => ({ have: Math.min(totalDone(), 1), need: 1 }),
  },
  {
    id: 'hello-lao', icon: '🙏', name: L('Sabaidee!', 'Sabaidee !', 'ສະບາຍດີ!'),
    desc: L('Finish Unit 1', 'Termine l’unité 1', 'ເຮັດໜ່ວຍ 1 ຈົນສຳເລັດ'),
    check: (s) => UNITS[0].lessons.every((l) => s.done[l.id]),
    progress: (s) => ({ have: UNITS[0].lessons.filter((l) => s.done[l.id]).length, need: UNITS[0].lessons.length }),
  },
  {
    id: 'xp50', icon: '⚡', name: L('Warming up', 'Ça chauffe', 'ລະອຸ້ມຂຶ້ນ'),
    desc: L('Earn 50 XP', 'Gagne 50 XP', 'ສະສົມ 50 XP'),
    check: (s) => s.xp >= 50,
    progress: (s) => ({ have: Math.min(s.xp, 50), need: 50 }),
  },
  {
    id: 'streak3', icon: '📅', name: L('3-day streak', 'Série de 3 jours', '3 ວັນຕິດຕໍ່'),
    desc: L('Practice 3 days in a row', 'Pratique 3 jours d’affilée', 'ຝຶກ 3 ວັນຕິດຕໍ່ກັນ'),
    check: (s) => s.streak >= 3,
    progress: (s) => ({ have: Math.min(s.streak, 3), need: 3 }),
  },
  ...unitBadges,
  ...alphabetBadges,
  {
    id: 'lessons10', icon: '📚', name: L('Bookworm', 'Rat de bibliothèque', 'ມັກອ່ານ'),
    desc: L('Complete 10 lessons', 'Termine 10 leçons', 'ຮຽນຄົບ 10 ບົດຮຽນ'),
    check: () => totalDone() >= 10,
    progress: () => ({ have: Math.min(totalDone(), 10), need: 10 }),
  },
  {
    id: 'xp200', icon: '🔥', name: L('On fire', 'En feu', 'ມື້ບໍ່ຢຸດ'),
    desc: L('Earn 200 XP', 'Gagne 200 XP', 'ສະສົມ 200 XP'),
    check: (s) => s.xp >= 200,
    progress: (s) => ({ have: Math.min(s.xp, 200), need: 200 }),
  },
  {
    id: 'streak7', icon: '🗓️', name: L('Week warrior', 'Guerrier de la semaine', 'ນັກຝຶກປະຈຳອາທິດ'),
    desc: L('Practice 7 days in a row', 'Pratique 7 jours d’affilée', 'ຝຶກ 7 ວັນຕິດຕໍ່ກັນ'),
    check: (s) => s.streak >= 7,
    progress: (s) => ({ have: Math.min(s.streak, 7), need: 7 }),
  },
  {
    id: 'perfect10', icon: '✨', name: L('Flawless ten', 'Dix sans faute', 'ສິບບົດບໍ່ພາດ'),
    desc: L('Complete 10 perfect lessons (no mistakes)', 'Termine 10 leçons parfaites (sans faute)', 'ຈົບ 10 ບົດຮຽນຢ່າງບໍ່ພາດ'),
    check: (s) => (s.perfectLessons || 0) >= 10,
    progress: (s) => ({ have: Math.min(s.perfectLessons || 0, 10), need: 10 }),
  },
  {
    id: 'xp500', icon: '💎', name: L('Lao scholar', 'Érudit lao', 'ນັກປະລັນລາວ'),
    desc: L('Earn 500 XP', 'Gagne 500 XP', 'ສະສົມ 500 XP'),
    check: (s) => s.xp >= 500,
    progress: (s) => ({ have: Math.min(s.xp, 500), need: 500 }),
  },
  {
    id: 'xp1000', icon: '🏆', name: L('HianLao master', 'Maître HianLao', 'ຊາວຄອບຄົມ HianLao'),
    desc: L('Earn 1,000 XP', 'Gagne 1 000 XP', 'ສະສົມ 1,000 XP'),
    check: (s) => s.xp >= 1000,
    progress: (s) => ({ have: Math.min(s.xp, 1000), need: 1000 }),
  },
  {
    id: 'streak30', icon: '🌟', name: L('Unstoppable', 'Implacable', 'ໝັ້ນແທ້ໆ'),
    desc: L('Practice 30 days in a row', 'Pratique 30 jours d’affilée', 'ຝຶກ 30 ວັນຕິດຕໍ່ກັນ'),
    check: (s) => s.streak >= 30,
    progress: (s) => ({ have: Math.min(s.streak, 30), need: 30 }),
  },
  {
    id: 'lessons-all', icon: '🎓', name: L('Graduated!', 'Diplômé·e !', 'ຈົບການຮຽນແລ້ວ!'),
    desc: L(`Complete all ${totalLessons} lessons`, `Termine les ${totalLessons} leçons`, `ຮຽນຄົບທຸກ ${totalLessons} ບົດຮຽນ`),
    check: () => totalDone() >= totalLessons,
    progress: () => ({ have: Math.min(totalDone(), totalLessons), need: totalLessons }),
  },
];

export interface LocalizedAchievement {
  id: string;
  icon: string;
  name: string;
  desc: string;
  /** null when the badge has no measurable progress */
  progress?: { have: number; need: number } | null;
}

// Resolve the {en, fr, la} triple for the current locale (English fallback).
export function localizeAch(a: Achievement): LocalizedAchievement {
  const lang = getLang();
  const s = getState();
  return {
    ...a,
    name: a.name[lang] || a.name.en,
    desc: a.desc[lang] || a.desc.en,
    progress: a.progress ? a.progress(s) : null,
  };
}

export function unlockedAchievements(): LocalizedAchievement[] {
  const s = getState();
  return ACHIEVEMENTS.filter((a) => a.check(s)).map(localizeAch);
}

export function lockedAchievements(): LocalizedAchievement[] {
  const s = getState();
  return ACHIEVEMENTS.filter((a) => !a.check(s)).map(localizeAch);
}

/**
 * Achievements newly unlocked since the last announcement: diffed against the
 * persisted seen-set and persisted right away, so each unlock toasts exactly
 * once per learner (even across pages and sessions).
 */
export function freshAchievements(): LocalizedAchievement[] {
  const s = getState();
  const seen = new Set(s.achievementsSeen || []);
  const fresh = ACHIEVEMENTS.filter((a) => !seen.has(a.id) && a.check(s)).map(localizeAch);
  if (fresh.length) markAchievementsSeen(fresh.map((a) => a.id));
  return fresh;
}
