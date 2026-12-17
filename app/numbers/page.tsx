'use client';

// Numbers trainer: live converter (Arabic -> Lao numerals + Lao words, with
// audio), a reference table of the digits and a read-the-number quiz.
import { useMemo, useState } from 'react';
import { useT } from '@/lib/i18n';
import { speak } from '@/lib/speech';
import { shuffle } from '@/lib/shuffle';
import { addXp } from '@/lib/store';
import { useShell } from '@/components/SiteShell';
import { sfx, burstAt } from '@/lib/fx';
import { LAO_DIGITS, LAO_UNITS, NUM_MAX, toLaoDigitsGrouped, toLaoWords } from '@/data/numbers.ts';
import { Play } from 'lucide-react';

const QUIZ_LEN = 10;
const XP_PER_HIT = 2;

function Converter() {
  const { t } = useT();
  const [raw, setRaw] = useState('42');
  const n = Math.min(Math.max(parseInt(raw.replace(/[^\d]/g, ''), 10) || 0, 0), NUM_MAX);
  const words = toLaoWords(n);
  return (
    <div className="card num-converter">
      <label className="num-label" htmlFor="num-input">{t('numbers_enter', { x: NUM_MAX.toLocaleString('en-US') })}</label>
      <input
        id="num-input"
        className="search-input num-input"
        type="text"
        inputMode="numeric"
        autoComplete="off"
        value={raw}
        onChange={(e) => setRaw(e.target.value.slice(0, 12))}
      />
      <div className="num-out">
        <div>
          <div className="num-caption">{t('numbers_lao_numerals')}</div>
          <div className="num-value lao">{toLaoDigitsGrouped(n)}</div>
        </div>
        <div>
          <div className="num-caption">{t('numbers_words')}</div>
          <div className="num-value lao">{words}</div>
        </div>
        <button
          className="icon-btn speak-btn num-play"
          title={t('title_play_audio')}
          aria-label={t('title_play_audio')}
          onClick={() => { void speak(words || LAO_UNITS[0]); }}
        >
          <Play size={18} />
        </button>
      </div>
      <p className="num-max-hint">{t('numbers_range').replace('{x}', NUM_MAX.toLocaleString('en-US'))}</p>
    </div>
  );
}

function DigitTable() {
  const { t } = useT();
  return (
    <div className="card num-digits">
      <table>
        <tbody>
          <tr>
            <th className="lao">{t('numbers_arabic')}</th>
            {Array.from({ length: 10 }, (_, i) => <td key={i}>{i}</td>)}
          </tr>
          <tr>
            <th className="lao">{t('numbers_lao')}</th>
            {LAO_DIGITS.map((d, i) => <td key={i} className="lao">{d}</td>)}
          </tr>
          <tr>
            <th className="lao">{t('numbers_words')}</th>
            {LAO_UNITS.map((u, i) => <td key={i} className="lao">{u}</td>)}
          </tr>
        </tbody>
      </table>
    </div>
  );
}

function NumQuiz() {
  const { t } = useT();
  const { pingStats } = useShell();
  const [round, setRound] = useState(0);
  const [qIndex, setQIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [done, setDone] = useState(false);

  const questions = useMemo(() => {
    const rng = (seed: number) => {
      let s = seed * 2654435761 % 4294967296;
      return () => { s = (1103515245 * s + 12345) % 2147483648; return s / 2147483648; };
    };
    const r = rng(round + 1);
    const tiers = [10, 100, 1000, 10_000, 1_000_000];
    return Array.from({ length: QUIZ_LEN }, () => {
      const max = tiers[Math.min(tiers.length - 1, Math.floor(r() * tiers.length))];
      return Math.max(0, Math.floor(r() * max));
    });
  }, [round]); // eslint-disable-line react-hooks/exhaustive-deps

  const q = questions[qIndex] ?? 0;
  const options = useMemo(() => {
    const set = new Set<number>([q]);
    while (set.size < 4) {
      const delta = Math.max(1, Math.floor(Math.random() * Math.max(10, q * 2)));
      const cand = Math.random() < 0.5 ? Math.min(NUM_MAX, q + delta) : Math.max(0, q - delta);
      set.add(cand);
    }
    return shuffle(Array.from(set));
  }, [qIndex, round]); // eslint-disable-line react-hooks/exhaustive-deps

  const pick = (v: number, e: React.MouseEvent<HTMLButtonElement>) => {
    if (picked !== null) return;
    setPicked(v);
    if (v === q) {
      sfx('correct');
      const r = e.currentTarget.getBoundingClientRect();
      burstAt(r.left + r.width / 2, r.top + r.height / 2, 14);
      setScore((s) => s + 1);
      void addXp(XP_PER_HIT).then(pingStats);
    } else {
      sfx('wrong');
    }
    setTimeout(() => {
      if (qIndex + 1 >= QUIZ_LEN) { setDone(true); sfx('fanfare'); }
      else { setQIndex((i) => i + 1); setPicked(null); }
    }, 900);
  };

  if (done) {
    return (
      <div className="card done-card">
        <h3>{t('numbers_done_title')}</h3>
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
      <div className="big-word card tone-quiz-word">
        <div className="num-value lao num-quiz-value">{toLaoDigitsGrouped(q)}</div>
        <div className="word-romanization lao num-quiz-words">{toLaoWords(q)}</div>
        <button className="icon-btn speak-btn" title={t('title_play_audio')} aria-label={t('title_play_audio')} onClick={() => { void speak(toLaoWords(q)); }}>
          <Play size={18} />
        </button>
      </div>
      <div className="options">
        {options.map((v) => {
          let cls = 'option-card';
          if (picked !== null) {
            if (v === q) cls += ' correct';
            else if (v === picked) cls += ' wrong';
          }
          return (
            <button key={v} type="button" className={cls} disabled={picked !== null} onClick={(e) => pick(v, e)}>
              <span>{v.toLocaleString('en-US')}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default function NumbersPage() {
  const { t } = useT();
  return (
    <>
      <div className="page-head">
        <h1>{t('numbers_title')}</h1>
        <p className="section-sub">{t('numbers_sub')}</p>
      </div>

      <section className="unit-section">
        <h2>{t('numbers_converter_title')}</h2>
        <Converter />
      </section>

      <section className="unit-section">
        <h2>{t('numbers_ref_title')}</h2>
        <DigitTable />
      </section>

      <section className="unit-section">
        <h2>{t('numbers_quiz_title')}</h2>
        <p className="section-sub">{t('numbers_quiz_sub')}</p>
        <NumQuiz />
      </section>
    </>
  );
}
