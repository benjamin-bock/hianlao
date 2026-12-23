'use client';

// Tone trainer: 6-tone reference with pitch contours + minimal pairs +
// a listen-and-identify ear-training quiz with XP.
import { useMemo, useRef, useState } from 'react';
import { useT } from '@/lib/i18n';
import { speak } from '@/lib/speech';
import { shuffle } from '@/lib/shuffle';
import { addXp } from '@/lib/store';
import { useShell } from '@/components/SiteShell';
import { SpeakButton } from '@/components/SpeakButton';
import { sfx, burstAt } from '@/lib/fx';
import { VOCAB_BY_ID } from '@/data/vocab.ts';
import { TONES, TONE_QUIZ_POOL, MINIMAL_PAIRS, type ToneExample, type ToneId } from '@/data/tones.ts';
import type { VocabEntry } from '@/data/types';
import { Play, Volume2 } from 'lucide-react';

const QUIZ_LEN = 10;
const XP_PER_HIT = 2;

function Contour({ points, color }: { points: number[]; color: string }) {
  const { t } = useT();
  const w = 96, h = 48, pad = 4;
  const path = points
    .map((p, i) => {
      const x = pad + (i * (w - 2 * pad)) / (points.length - 1);
      const y = h - pad - p * (h - 2 * pad);
      return `${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');
  return (
    <svg className="tone-contour" viewBox={`0 0 ${w} ${h}`} role="img" aria-label={t('label_pitch_contour')}>
      <line x1={pad} y1={h - pad} x2={w - pad} y2={h - pad} className="tone-axis" />
      <path d={path} fill="none" stroke={color} strokeWidth={3} strokeLinecap="round" />
    </svg>
  );
}

function PlayWord({ ex, size = 18 }: { ex: ToneExample; size?: number }) {
  const { t } = useT();
  const [playing, setPlaying] = useState(false);
  const v = ex.vocabId ? (VOCAB_BY_ID[ex.vocabId] as VocabEntry | undefined) : undefined;
  const speakIt = async () => {
    setPlaying(true);
    try {
      if (v) {
        const { speakItem } = await import('@/lib/speech');
        await speakItem(v);
      } else {
        await speak(ex.lao);
      }
    } finally {
      setPlaying(false);
    }
  };
  return (
    <button
      className={`icon-btn speak-btn${playing ? ' playing' : ''}`}
      title={t('title_play_audio')}
      aria-label={`${t('title_play_audio')}: ${ex.lao}`}
      onClick={speakIt}
    >
      <Play size={size} />
    </button>
  );
}

function ToneQuiz() {
  const { t, def, lang } = useT();
  const { pingStats } = useShell();
  const [round, setRound] = useState(0);
  const [qIndex, setQIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [picked, setPicked] = useState<ToneId | null>(null);
  const [done, setDone] = useState(false);
  const askRef = useRef<ToneExample & { tone: ToneId } | null>(null);

  const questions = useMemo(
    () => shuffle(TONE_QUIZ_POOL).slice(0, QUIZ_LEN),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [round],
  );
  const q = questions[qIndex] ?? null;
  askRef.current = q;

  const options = useMemo(() => shuffle(TONES.map((x) => x.id)), [qIndex, round]); // eslint-disable-line react-hooks/exhaustive-deps

  const label = (id: ToneId) => {
    const tone = TONES.find((x) => x.id === id)!;
    return lang === 'fr' ? tone.labelFr : tone.label;
  };

  const pick = (id: ToneId, e: React.MouseEvent<HTMLButtonElement>) => {
    if (picked || !q) return;
    setPicked(id);
    const right = id === q.tone;
    if (right) {
      sfx('correct');
      popFx(e.currentTarget);
      setScore((s) => s + 1);
      void addXp(XP_PER_HIT).then(pingStats);
    } else {
      sfx('wrong');
    }
    setTimeout(() => {
      if (qIndex + 1 >= QUIZ_LEN) {
        setDone(true);
        sfx('fanfare');
      } else {
        setQIndex((i) => i + 1);
        setPicked(null);
      }
    }, 900);
  };

  const popFx = (el: HTMLElement) => {
    const r = el.getBoundingClientRect();
    burstAt(r.left + r.width / 2, r.top + r.height / 2, 14);
  };

  if (done) {
    return (
      <div className="card done-card">
        <h3>{t('tones_done_title')}</h3>
        <p className="section-sub">
          {t('tones_done_sub').replace('{x}', String(score)).replace('{y}', String(QUIZ_LEN))} — {t('alpha_xp_earned').replace('{x}', String(score * XP_PER_HIT))}
        </p>
        <button
          className="btn btn-primary"
          onClick={() => { setRound((r) => r + 1); setQIndex(0); setScore(0); setPicked(null); setDone(false); sfx('click'); }}
        >
          {t('alpha_again')}
        </button>
      </div>
    );
  }

  return (
    <div className="card tone-quiz">
      <div className="tone-quiz-head">
        <span className="pill">{qIndex + 1} / {QUIZ_LEN}</span>
        <span className="pill">{t('alpha_mistakes').replace('{x}', String(qIndex - score))}</span>
      </div>
      {q ? (
        <>
          <div className="big-word card tone-quiz-word">
            <div className="word-lao lao">{q.lao}</div>
            <div className="word-romanization">{q.roman}</div>
            <PlayWord ex={q} />
          </div>
          <div className="options tone-options">
            {options.map((id) => {
              let cls = 'option-card tone-option';
              if (picked) {
                if (id === q.tone) cls += ' correct';
                else if (id === picked) cls += ' wrong';
              }
              return (
                <button key={id} type="button" className={cls} disabled={!!picked} onClick={(e) => pick(id, e)}>
                  <span>{label(id)}</span>
                </button>
              );
            })}
          </div>
          {picked && picked !== q.tone ? (
            <p className="feedback bad">
              {t('tones_fb_wrong').replace('{w}', defOr(q))} — {t('tones_answer_is')} <strong>{label(q.tone)}</strong>
            </p>
          ) : null}
        </>
      ) : null}
    </div>
  );

  function defOr(ex: ToneExample) {
    const v = ex.vocabId ? VOCAB_BY_ID[ex.vocabId] : undefined;
    return (v ? (lang === 'fr' ? v.fr : v.en) : lang === 'fr' ? ex.fr : ex.en) ?? ex.en;
  }
}

export default function TonesPage() {
  const { t, lang } = useT();
  return (
    <>
      <div className="page-head">
        <h1>{t('tones_title')}</h1>
        <p className="section-sub">{t('tones_sub')}</p>
      </div>

      <section className="unit-section">
        <h2>{t('tones_ref_title')}</h2>
        <div className="tone-grid">
          {TONES.map((tone) => (
            <div key={tone.id} className="card tone-card">
              <div className="tone-card-head">
                <Contour points={tone.contour} color={tone.num <= 2 ? '#5b8def' : tone.num <= 4 ? '#e07b00' : '#c0392b'} />
                <div>
                  <div className="tone-name">
                    {lang === 'fr' ? tone.labelFr : tone.label}
                    <span className="tone-mark lao">{tone.mark || '—'}</span>
                  </div>
                  <div className="tone-hint">{lang === 'fr' ? tone.hintFr : tone.hint}</div>
                </div>
              </div>
              <ul className="tone-examples">
                {tone.examples.map((ex) => (
                  <li key={ex.lao}>
                    <span className="lao tone-ex-lao">{ex.lao}</span>
                    <span className="tone-ex-roman">{ex.roman}</span>
                    <span className="tone-ex-en">{lang === 'fr' ? ex.fr : ex.en}</span>
                    <PlayWord ex={ex} size={15} />
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      <section className="unit-section">
        <h2>{t('tones_minimal_title')}</h2>
        <p className="section-sub">{t('tones_minimal_sub')}</p>
        <div className="word-grid">
          {MINIMAL_PAIRS.map((w) => {
            const v = w.vocabId ? (VOCAB_BY_ID[w.vocabId] as VocabEntry | undefined) : undefined;
            return (
              <div key={w.lao + w.roman} className="word-card card">
                <div className="word-card-top">
                  <div>
                    <div className="word-lao lao">{w.lao}</div>
                    <div className="word-romanization">{w.roman}</div>
                    <div className="word-en">{lang === 'fr' ? w.fr : w.en}</div>
                  </div>
                  {v ? <SpeakButton item={v} /> : <Volume2 aria-hidden="true" />}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <section className="unit-section">
        <h2>{t('tones_quiz_title')}</h2>
        <p className="section-sub">{t('tones_quiz_sub')}</p>
        <ToneQuiz />
      </section>
    </>
  );
}
