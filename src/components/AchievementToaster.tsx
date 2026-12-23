'use client';

// Achievement unlock toasts: whenever progress changes (page mount, lesson
// payout, review drill…), diff unlockedAchievements() against the persisted
// seen-set and celebrate each new badge exactly once — toast with icon, name
// and description, levelup sfx and a confetti burst.
import { useEffect, useRef, useState } from 'react';
import { freshAchievements, type LocalizedAchievement } from '@/lib/achievements';
import { sfx, confettiBurst, pop } from '@/lib/fx';
import { useT } from '@/lib/i18n';
import { BadgeIcon } from '@/components/Icons';

interface Toast extends LocalizedAchievement { key: number }

export function AchievementToaster({ trigger }: { trigger: number }) {
  const { t } = useT();
  const [toasts, setToasts] = useState<Toast[]>([]);
  const keyRef = useRef(0);

  useEffect(() => {
    const fresh = freshAchievements();
    if (!fresh.length) return;
    sfx('levelup');
    confettiBurst(50);
    setToasts((prev) => [...prev, ...fresh.map((a) => ({ ...a, key: keyRef.current++ }))]);
  }, [trigger]);

  // auto-dismiss each toast on its own timer
  useEffect(() => {
    if (!toasts.length) return;
    const id = window.setTimeout(() => setToasts((ts) => ts.slice(1)), 4600);
    return () => window.clearTimeout(id);
  }, [toasts]);

  if (!toasts.length) return null;
  return (
    <div className="ach-toasts" role="status" aria-live="polite">
      {toasts.map((a) => (
        <div className="ach-toast" key={a.key} ref={(el) => { if (el) pop(el); }}>
          <span className="ach-toast-icon"><BadgeIcon id={a.id} /></span>
          <div>
            <strong>{t('ach_toast_title')}</strong>
            <span className="ach-toast-name">{a.icon} {a.name}</span>
            <p>{a.desc}</p>
          </div>
        </div>
      ))}
    </div>
  );
}
