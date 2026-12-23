import { audioUrl } from '../src/lib/speech.ts';
import { AUDIO_INFO } from '../src/data/audio-manifest.ts';

let failures = 0;
const ok = (cond, msg) => {
  if (cond) console.log(`  ✔ ${msg}`);
  else { failures++; console.error(`  ✘ ${msg}`); }
};

const version = encodeURIComponent(AUDIO_INFO.generatedAt);

ok(
  audioUrl({ id: 'older_sib' }) === `/audio/older_sib.mp3?v=${version}`,
  'generated vocab audio URLs carry the manifest generation version',
);
ok(
  audioUrl({ id: 'alpha-c1-1' }) === `/audio/alpha-c1-1.mp3?v=${version}`,
  'alphabet audio URLs carry the manifest generation version',
);
ok(
  audioUrl({ audio: 'custom.mp3' }) === `/audio/custom.mp3?v=${version}`,
  'explicit audio overrides are versioned too',
);
ok(audioUrl({ id: 'not-in-the-manifest' }) === null, 'unknown ids still return null');

if (failures) {
  console.error(`\n${failures} speech test(s) FAILED`);
  process.exit(1);
}
console.log('\nAll speech tests passed');
