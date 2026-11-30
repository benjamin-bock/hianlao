'use client';

// Lesson screens: feedback banner (fixed bottom action bar), fail screen and
// the victory / practice summaries with the achievements grid. Mirrors legacy
// lesson.js markup and class names.
import Link from 'next/link';
import { useEffect, useRef } from 'react';
import { useT } from '@/lib/i18n';
import { pop, shake, tweenNumber } from '@/lib/fx';
import { speakItem } from '@/lib/speech';
import { VOCAB_BY_ID } from '@/data/vocab.ts';
import { BadgeIcon } from '@/components/Icons';
import { Elephant } from '@/components/Elephant';
import { CircleCheck, CircleX, HeartCrack, ShieldCheck, Trophy, Volume2 } from 'lucide-react';

export const esc = (s: string): string =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// Fixed action-bar feedback shown after every answer. CONTINUE is always
// enabled; when hearts run out it relabels to "See results".
export function Feedback({ ok, correctText, audioId, explain, practice, hearts, onContinue }: {
  ok: boolean;
  correctText: string;
  /** vocab id of the correct answer, when it has one — replay it on a miss */
  audioId?: string;
  explain?: string;
  practice: boolean;
  hearts: number;
  onContinue: () => void;
}) {
  const { t, pickVariant } = useT();
  const xp = practice ? 5 : 10;
  const audioItem = !ok && audioId ? VOCAB_BY_ID[audioId] : undefined;
  return (
    <div className={`feedback ${ok ? 'ok' : 'bad'}`}>
      <div className="feedback-icon" aria-hidden="true">{ok ? <CircleCheck /> : <CircleX />}</div>
      <div>
        <strong>{ok ? pickVariant(t('fb_ok_variants')) : t('fb_bad')}</strong>
        {ok
          ? <p>+{xp} XP · {pickVariant(t('fb_praise'))}</p>
          : (
            <p
              dangerouslySetInnerHTML={{
                // fb_correct_answer contains intentional <b> markup — escape
                // only the interpolated correct answer text
                __html: t('fb_correct_answer').replace('{x}', esc(correctText)),
              }}
            />
          )}
        {!ok && explain ? <p className="feedback-note">{explain}</p> : null}
        {!ok && audioItem ? (
          <button
            type="button"
            className="btn btn-ghost btn-sm feedback-replay"
            onClick={() => { void speakItem(audioItem); }}
          >
            <Volume2 /> {t('title_play_audio')}
          </button>
        ) : null}
      </div>
      <button type="button" className="btn btn-continue btn-lg" onClick={onContinue}>
        {hearts <= 0 && !practice ? t('see_result') : t('cont')}
      </button>
    </div>
  );
}

export function FailScreen({ correct, total, lessonHref }: { correct: number; total: number; lessonHref: string }) {
  const { t } = useT();
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => { shake(ref.current); }, []);
  return (
    <div className="lesson-stage fx-stage" ref={ref}>
      <div className="summary card fail">
        <div className="summary-icon"><HeartCrack /></div>
        <h1>{t('fail_title')}</h1>
        <p
          dangerouslySetInnerHTML={{
            // fail_sub may contain intentional markup — escape nothing in the template
            __html: t('fail_sub').replace('{x}', String(correct)).replace('{y}', String(total)),
          }}
        />
        <div className="summary-actions">
          <Link className="btn btn-primary btn-lg" href={lessonHref}>{t('try_again')}</Link>
          <Link className="btn btn-ghost" href="/learn">{t('back_path')}</Link>
        </div>
      </div>
    </div>
  );
}

interface Stat { strong: string; span: string }
export interface Badge { id: string; icon: string; name: string; desc: string }
export interface XpBreakdown { base: number; completion: number; perfect: number; mult: number; total: number }

// Line-by-line payout: correct answers, completion bonus, perfect bonus and
// the streak multiplier — each row slides in a beat after the previous one and
// the total counts up, so the learner sees exactly where the XP came from.
function XpBreakdownCard({ bd }: { bd: XpBreakdown }) {
  const { t, lang } = useT();
  const totalRef = useRef<HTMLSpanElement>(null);
  useEffect(() => { tweenNumber(totalRef.current, bd.total - Math.round(bd.total * 0.4), bd.total, 900); }, [bd.total]);
  const fmtMult = new Intl.NumberFormat(lang === 'fr' ? 'fr-FR' : 'en-US').format(bd.mult);
  const rows: Array<{ key: string; label: string; value: string; cls?: string }> = [
    { key: 'base', label: t('xp_base'), value: `+${bd.base}` },
    { key: 'completion', label: t('xp_completion'), value: `+${bd.completion}` },
  ];
  if (bd.perfect > 0) rows.push({ key: 'perfect', label: t('xp_perfect'), value: `+${bd.perfect}`, cls: 'perfect' });
  if (bd.mult > 1) rows.push({ key: 'mult', label: t('xp_streak_mult'), value: `×${fmtMult}`, cls: 'mult' });
  return (
    <div className="xp-breakdown" role="list" aria-label={t('xp_breakdown_title')}>
      {rows.map((r, i) => (
        <div className={`xp-row${r.cls ? ` ${r.cls}` : ''}`} role="listitem" key={r.key} style={{ animationDelay: `${i * 140}ms` }}>
          <span>{r.label}</span>
          <strong>{r.value}</strong>
        </div>
      ))}
      <div className="xp-row total" style={{ animationDelay: `${rows.length * 140}ms` }}>
        <span>{t('xp_total')}</span>
        <strong><span ref={totalRef}>{bd.total}</span> XP</strong>
      </div>
    </div>
  );
}

export function SummaryScreen({ icon, laoHtml, body, stats, nextId, missedCount, lessonHref, showReplay, badges, breakdown, perfect, onStartPractice }: {
  icon: string;
  laoHtml?: string;
  body: string;
  stats: Stat[];
  nextId: string | null;
  missedCount: number;
  lessonHref: string;
  showReplay: boolean;
  breakdown: XpBreakdown | null;
  perfect?: boolean;
  badges: Badge[];
  onStartPractice: () => void;
}) {
  const { t } = useT();
  const iconRef = useRef<HTMLDivElement>(null);
  useEffect(() => { pop(iconRef.current); }, []);
  return (
    <div className="lesson-stage fx-stage">
      <div className={`summary card${perfect ? ' perfect' : ''}`}>
        <Elephant perfect={perfect} />
        <div className="summary-icon" ref={iconRef}>{icon === '🏆' ? <Trophy /> : <ShieldCheck />}</div>
        <h1>{perfect ? t('perfect_title') : t('done_title')}</h1>
        {laoHtml ? <p className="summary-lao" dangerouslySetInnerHTML={{ __html: laoHtml }} /> : null}
        <p>{body}</p>
        <div className="summary-stats">
          {stats.map((s) => (
            <div className="stat" key={s.span}><strong>{s.strong}</strong><span>{s.span}</span></div>
          ))}
        </div>
        {breakdown ? <XpBreakdownCard bd={breakdown} /> : null}
        <div className="summary-actions">
          {nextId
            ? <Link className="btn btn-primary btn-lg" href={`/lesson?id=${nextId}`}>{t('next_lesson')}</Link>
            : null}
          {missedCount > 0
            ? <button type="button" className="btn btn-ghost btn-lg" onClick={onStartPractice}>{t('practice_mistakes')} ({missedCount})</button>
            : null}
          <Link className="btn btn-ghost btn-lg" href="/learn">{t('back_path')}</Link>
          {showReplay ? <Link className="btn btn-ghost" href={lessonHref}>{t('replay')}</Link> : null}
        </div>
        {badges.length ? (
          <div className="summary-badges">
            <h3>{t('summary_achievements')}</h3>
            <div className="badge-grid">
              {badges.slice(-6).map((a) => (
                <div className="badge-card" key={a.id}>
                  <span className="badge-icon"><BadgeIcon id={a.id} /></span>
                  <div><strong>{a.name}</strong><p>{a.desc}</p></div>
                </div>
              ))}
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
