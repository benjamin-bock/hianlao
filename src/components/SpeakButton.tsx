// 🔊 button — plays the native/generated Lao audio for a vocab entry.
'use client';

import { useState } from 'react';
import { Volume2 } from 'lucide-react';
import { speakItem } from '@/lib/speech';
import { useT } from '@/lib/i18n';
import type { VocabEntry } from '@/data/types';

export function SpeakButton({ item, className = '' }: { item: VocabEntry; className?: string }) {
  const { t } = useT();
  const [playing, setPlaying] = useState(false);
  return (
    <button
      className={`icon-btn speak-btn ${playing ? 'playing' : ''} ${className}`}
      title={t('title_play_audio')}
      aria-label={t('title_play_audio')}
      onClick={async () => {
        setPlaying(true);
        await speakItem(item);
        setPlaying(false);
      }}
    >
      <Volume2 />
    </button>
  );
}
