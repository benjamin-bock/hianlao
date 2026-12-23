// Shared site shell: sticky header (brand, nav, XP/streak pills, auth chip,
// theme + language switches), footer and the mobile bottom navigation.
// Mirrors legacy main.js renderShell(). Pages change body classes as needed.
'use client';

import Link from 'next/link';
import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { useT, setLang, LANGS, type Lang } from '@/lib/i18n';
import { applyTheme, getTheme, toggleTheme } from '@/lib/theme';
import { fxEnabled, setFxEnabled, sfx, tweenNumber, bump } from '@/lib/fx';
import { FxLayer } from '@/components/FxLayer';
import { AchievementToaster } from '@/components/AchievementToaster';
import { NAV_ICONS } from '@/components/Icons';
import { getState, touchDay, getUser, initAuth, type ApiUser } from '@/lib/store';
import { VOCAB } from '@/data/vocab.ts';
import { UNITS, LESSON_BY_ID } from '@/data/units.ts';
import { GRAMMAR } from '@/data/grammar.ts';
import { Flame, Heart, Moon, Sun, UserRound, Volume2, VolumeX, Zap } from 'lucide-react';
import { FaGithub } from 'react-icons/fa';

const NAV = [
  { page: 'home', href: '/', key: 'nav_home' },
  { page: 'learn', href: '/learn', key: 'nav_learn' },
  { page: 'alphabet', href: '/alphabet', key: 'nav_alphabet' },
  { page: 'review', href: '/review', key: 'nav_review' },
  { page: 'words', href: '/words', key: 'nav_words' },
  { page: 'grammar', href: '/grammar', key: 'nav_grammar' },
  { page: 'culture', href: '/culture', key: 'nav_culture' },
  { page: 'tones', href: '/tones', key: 'nav_tones' },
  { page: 'numbers', href: '/numbers', key: 'nav_numbers' },
];

interface ShellCtx {
  user: ApiUser | null;
  setUser: (u: ApiUser | null) => void;
  /** bump the XP/streak pills (call after addXp etc.) */
  pingStats: () => void;
}
export const ShellContext = createContext<ShellCtx>({ user: null, setUser: () => { /* noop */ }, pingStats: () => { /* noop */ } });
export const useShell = () => useContext(ShellContext);

function activeFromPath(path: string): string {
  const base = path.split('?')[0].split('/')[1] || 'home';
  if (base === 'lesson' || base === 'account') return base === 'lesson' ? 'learn' : 'home';
  return base;
}

export function SiteShell({ children }: { children: React.ReactNode }) {
  const [dark, setDark] = useState(false);
  const [fxOn, setFxOn] = useState(true);
  const [stats, setStats] = useState({ xp: 0, streak: 0 });
  const [user, setUserState] = useState<ApiUser | null>(null);
  // bumps whenever progress changes — drives the achievement-unlock check
  const [achTick, setAchTick] = useState(0);
  const prevStats = useRef({ xp: 0, streak: 0 });
  const xpNumRef = useRef<HTMLSpanElement>(null);
  const streakNumRef = useRef<HTMLSpanElement>(null);

  // update the header pills: tween-count the numbers and bump them on change
  const applyStats = useCallback((next: { xp: number; streak: number }) => {
    const prev = prevStats.current;
    prevStats.current = next;
    setStats(next);
    if (next.xp !== prev.xp) { tweenNumber(xpNumRef.current, prev.xp, next.xp); bump(xpNumRef.current); }
    if (next.streak !== prev.streak) { tweenNumber(streakNumRef.current, prev.streak, next.streak); bump(streakNumRef.current); }
  }, []);

  useEffect(() => {
    applyTheme();
    setDark(getTheme() === 'dark');
    setFxOn(fxEnabled());
    applyStats(getState());
    // PWA: register the service worker (only over http(s), not file://).
    if ('serviceWorker' in navigator && /^https?:$/.test(window.location.protocol)) {
      navigator.serviceWorker.register('/sw.js').catch(() => { /* offline dev: fine */ });
    }
    initAuth().then((u) => { setUserState(u); }).catch(() => { /* guest mode */ });
  }, []);

  useEffect(() => {
    // Roll the daily-XP counter once per page visit. The streak is NOT
    // extended here — only earning XP counts a day (countStreakDay in addXp).
    applyStats(touchDay());
  }, []);

  const setUser = (u: ApiUser | null) => setUserState(u);
  const pingStats = () => { applyStats(getState()); setAchTick((n) => n + 1); };
  const { t, lang: langNow } = useT();
  const active = activeFromPath(usePathname() || '/');

  useEffect(() => {
    document.documentElement.lang = langNow === 'fr' ? 'fr' : langNow === 'la' ? 'lo' : 'en';
  }, [langNow]);

  return (
    <ShellContext.Provider value={{ user, setUser, pingStats }}>
      <FxLayer />
      <AchievementToaster trigger={achTick} />
      <header id="header">
        <div className="header-inner">
          <Link className="brand" href="/">
            <img src="/img/logo.svg" alt="HianLao" className="brand-logo" />
            <span className="brand-name">HianLao</span>
            <span className="brand-lao lao">ຮຽນລາວ</span>
            <span className="brand-lao-sub">hian lao</span>
          </Link>
          <nav className="nav">
            {NAV.map((n) => (
              <Link key={n.page} href={n.href} className={`nav-link${n.page === active ? ' active' : ''}`}>
                {t(n.key)}
              </Link>
            ))}
          </nav>
          <div className="header-stats">
            <span className="pill xp-pill" title={t('title_xp')}><Zap size={14} strokeWidth={2.6} /> <span className="stat-num" ref={xpNumRef}>{stats.xp}</span></span>
            <span className="pill streak-pill" title={t('title_streak')}><Flame size={14} strokeWidth={2.4} /> <span className="stat-num" ref={streakNumRef}>{stats.streak}</span></span>
            <Link id="auth-chip" className={`pill auth-chip${user ? ' signed-in' : ''}`} href="/account" title={t('title_account')}>
              <UserRound size={15} strokeWidth={2.4} /> <span className="auth-label">{user ? (user.displayName || user.username) : t('sign_in')}</span>
            </Link>
            <button
              id="sound-toggle"
              className="icon-btn"
              title={t('snd_toggle')}
              aria-label={t('snd_toggle')}
              aria-pressed={fxOn}
              onClick={() => { const on = !fxEnabled(); setFxEnabled(on); setFxOn(on); if (on) sfx('click'); }}
            >
              {fxOn ? <Volume2 /> : <VolumeX />}
            </button>
            <button
              id="theme-toggle"
              className="icon-btn"
              title={t('title_theme')}
              aria-label={t('title_theme')}
              onClick={() => setDark(toggleTheme() === 'dark')}
            >
              {dark ? <Sun /> : <Moon />}
            </button>
            <div className="lang-switch" role="group" aria-label={t('label_language')}>
              {(Object.entries(LANGS) as Array<[Lang, string]>).map(([code, label]) => (
                <button key={code} className={`lang-btn${langNow === code ? ' active' : ''}`} data-lang={code} onClick={() => setLang(code)}>
                  {label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </header>

      <main id="app">{children}</main>

      <footer id="footer">
        <div className="footer-inner">
          <div className="footer-brand">
            <img src="/img/logo.svg" alt="" className="brand-logo small" />
            <div>
              <strong>HianLao</strong>
              <p>
                {t('footer_tagline')}{' '}
                <span className="lao">ຮຽນພາສາລາວ ຟຣີ</span>
                <span className="lao-roman"> hian pha-sa Lao</span> {t('footer_everyone')}
              </p>
            </div>
          </div>
          <div className="footer-links">
            {NAV.map((n) => <Link key={n.page} href={n.href}>{t(n.key)}</Link>)}
            <a href="https://github.com/benjamin-bock/hianlao" target="_blank" rel="noopener"><FaGithub style={{ verticalAlign: '-.12em', marginRight: '.25em' }} />GitHub</a>
          </div>
          <p className="footer-note">
            {t('footer_mit')} · {VOCAB.length}+ {t('footer_words')} · {Object.keys(LESSON_BY_ID).length} {t('footer_lessons')} · {GRAMMAR.length} {t('footer_grammar_guides')} · {t('footer_made')} <Heart size={13} style={{ verticalAlign: '-.1em', color: 'var(--lao-red)', fill: 'var(--lao-red)' }} /> {t('footer_for')}{' '}
            <span className="lao">ຄົນລາວ</span> <span className="lao-roman">khon Lao</span> {t('footer_worldwide')}
          </p>
        </div>
      </footer>

      {/* Mobile bottom navigation (shown by CSS below 980px, hidden during lessons). */}
      <nav className="bottom-nav" aria-label={t('label_main_menu')}>
        {NAV.map((n) => (
          <Link
            key={n.page}
            href={n.href}
            className={`bn-item${n.page === active ? ' active' : ''}`}
            aria-current={n.page === active ? 'page' : undefined}
          >
            <span className="bn-icon" aria-hidden="true">{(() => { const I = NAV_ICONS[n.page]; return I ? <I /> : null; })()}</span>
            <span className="bn-label">{t(n.key)}</span>
          </Link>
        ))}
      </nav>
    </ShellContext.Provider>
  );
}
