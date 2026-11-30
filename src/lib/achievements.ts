// Achievements (badges) computed from local progress state.
// name/desc are {en, fr, la} triples, resolved by the current UI language.
'use client';

import { getState, totalDone, markAchievementsSeen, type Progress } from '@/lib/store';
import { getLang } from '@/lib/i18n';
import { UNITS } from '@/data/units.ts';

const totalLessons = UNITS.reduce((n, u) => n + u.lessons.length, 0);
const L = (en: string, fr: string, la: string) => ({ en, fr, la });

export interface Achievement {
  id: string;
  icon: string;
  name: { en: string; fr: string; la: string };
  desc: { en: string; fr: string; la: string };
  check: (s: Progress) => boolean;
}

export const ACHIEVEMENTS: Achievement[] = [
  { id: 'first-step', icon: '👣', name: L('First step', 'Premier pas', 'ກ້າວທຳອິດ'), desc: L('Complete your first lesson', 'Termine ta première leçon', 'ຮຽນບົດຮຽນທຳອິດສຳເລັດ'), check: () => totalDone() >= 1 },
  { id: 'hello-lao', icon: '🙏', name: L('Sabaidee!', 'Sabaidee !', 'ສະບາຍດີ!'), desc: L('Finish Unit 1', 'Termine l’unité 1', 'ເຮັດໜ່ວຍ 1 ຈົນສໍາເລັດ'), check: (s) => UNITS[0].lessons.every((l) => s.done[l.id]) },
  { id: 'xp50', icon: '⚡', name: L('Warming up', 'Ça chauffe', 'ລະອຸ້ມຂຶ້ນ'), desc: L('Earn 50 XP', 'Gagne 50 XP', 'ສະສົມ 50 XP'), check: (s) => s.xp >= 50 },
  { id: 'xp200', icon: '🔥', name: L('On fire', 'En feu', 'ມື້ບໍ່ຢຸດ'), desc: L('Earn 200 XP', 'Gagne 200 XP', 'ສະສົມ 200 XP'), check: (s) => s.xp >= 200 },
  { id: 'xp500', icon: '💎', name: L('Lao scholar', 'Érudit lao', 'ນັກປະລັນລາວ'), desc: L('Earn 500 XP', 'Gagne 500 XP', 'ສະສົມ 500 XP'), check: (s) => s.xp >= 500 },
  { id: 'xp1000', icon: '🏆', name: L('HianLao master', 'Maître HianLao', 'ຊາວຄອບຄຸມ HianLao'), desc: L('Earn 1,000 XP', 'Gagne 1 000 XP', 'ສະສົມ 1,000 XP'), check: (s) => s.xp >= 1000 },
  { id: 'streak3', icon: '📅', name: L('3-day streak', 'Série de 3 jours', '3 ວັນຕິດຕໍ່'), desc: L('Practice 3 days in a row', 'Pratique 3 jours d’affilée', 'ຝຶກ 3 ວັນຕິດຕໍ່ກັນ'), check: (s) => s.streak >= 3 },
  { id: 'streak7', icon: '🗓️', name: L('Week warrior', 'Guerrier de la semaine', 'ນັກຝຶກປະຈຳອາທິດ'), desc: L('Practice 7 days in a row', 'Pratique 7 jours d’affilée', 'ຝຶກ 7 ວັນຕິດຕໍ່ກັນ'), check: (s) => s.streak >= 7 },
  { id: 'streak30', icon: '🌟', name: L('Unstoppable', 'Implacable', 'ໝັ້ນແທ້ໆ'), desc: L('Practice 30 days in a row', 'Pratique 30 jours d’affilée', 'ຝຶກ 30 ວັນຕິດຕໍ່ກັນ'), check: (s) => s.streak >= 30 },
  { id: 'lessons10', icon: '📚', name: L('Bookworm', 'Rat de bibliothèque', 'ມັກອ່ານ'), desc: L('Complete 10 lessons', 'Termine 10 leçons', 'ຮຽນຄົບ 10 ບົດຮຽນ'), check: () => totalDone() >= 10 },
  { id: 'lessons-all', icon: '🎓', name: L('Graduated!', 'Diplômé·e !', 'ຈົບການຮຽນແລ້ວ!'), desc: L(`Complete all ${totalLessons} lessons`, `Termine les ${totalLessons} leçons`, `ຮຽນຄົບທຸກ ${totalLessons} ບົດຮຽນ`), check: () => totalDone() >= totalLessons },
];

export interface LocalizedAchievement {
  id: string;
  icon: string;
  name: string;
  desc: string;
}

// Resolve the {en, fr, la} triple for the current locale (English fallback).
export function localizeAch(a: Achievement): LocalizedAchievement {
  const lang = getLang();
  return { ...a, name: a.name[lang] || a.name.en, desc: a.desc[lang] || a.desc.en };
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
