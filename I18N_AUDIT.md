# I18N Audit — French & Lao content (HianLao)

Full audit of every user-visible string in English, French and Lao, with corrections.
Branch: `feat/native-audio`. Everything below landed in this branch; before/after shows
the **pre-audit** state vs **current** state.

## 1. Romanization convention ("karaoke" reading)

One convention, documented in `assets/js/data/vocab.js` and applied site-wide:

- Field name: **`romanization`** (renamed from the old `tr` field — `"tr"` collided
  conceptually with Turkish and read as "translation").
- Lowercase Latin letters; **hyphens between syllables**, spaces between words,
  `?`/`…` punctuation kept (`sa-bai-dii baw?`).
- Learner-friendly quasi-phonetic style reflecting **Vientiane pronunciation**,
  not a strict academic system. BGN/PCGN romanization of Lao is the fallback
  reference for ambiguous syllables.
- **No tone diacritics or numbers** — tone is taught with audio (🔊), not spelling.
- One consistent rendering per syllable across the whole site (e.g. `-ai` always
  spelled `ai`, `hiao` not `hiaw`, `x` never used for a consonant).

### Where romanization is displayed

| Location | Display | Rule |
|---|---|---|
| Words page (cards, weak-words notebook) | under the Lao word, muted `.word-romanization` | always |
| Home hero / brand / footer | `.lao-roman` / subtitle | always |
| Lesson MC en→lao options (`.opt-sub`) | under each Lao option | always (doesn't reveal which option is correct) |
| Lesson match cards (Lao side) | `.opt-sub` under card | always |
| Lesson listen exercise | **not shown** with answer options | never — would leak the answer |
| Lesson tiles exercise | **not shown** near sentence tiles | never — would leak the answer; shown in result/feedback |
| Lesson lao→en typing | big card shows it as reading aid | always (typed answer is the *meaning*, not the reading) |
| en→lao typing | **not shown** (typed answer IS the romanization/Lao) | never |
| Grammar & culture `ex` rows | `.ex-romanization` between Lao and meaning | always |
| Grammar tables | Lao + romanization inline in the Example column | always |
| Audio fallback (speech.js) | spoken/whispered romanization when no Lao voice is available | automatic |

Romanization is also used by the TTS fallback (`speech.js`) and the `api/tts.js`
route, so every syllable is voiced the same way it is displayed.

## 2. Data-model changes (backfilled for all content)

| File | Change | Count |
|---|---|---|
| `assets/js/data/vocab.js` | `tr` → `romanization` on every entry | 282 |
| `assets/js/data/vocab.js` | new `fr` (French meaning) on every entry | 282 |
| `assets/js/data/vocab.js` | new `noteFr` (French word-note) everywhere a `note` exists | 34 |
| `assets/js/data/vocab.js` | new `CATEGORIES_FR` export (16 categories) | 16 |
| `assets/js/data/units.js` | `titleFr`/`descFr` on every unit, `titleFr`/`blurbFr` on every lesson | 13 + 39 |
| `assets/js/data/units.js` | new 5th `enFr` argument on every `tiles()` exercise | 24 unique sentences |
| `assets/js/data/grammar.js` | `titleFr` + per-block `htmlFr` / `enFr` / `headFr` + `rowsFr` | 14 topics |
| `assets/js/data/culture.js` | `titleFr` + per-block `htmlFr` / `itemsFr` / `enFr` | 7 stories |
| `assets/js/ui.js` | exports `pf(obj, field)` / `def(word)` / `noteOf(word)`; dict parity en=fr=la | 74 keys × 3 |

Consumers that now localize: `words.js` (defs, notes, category chips, search matches
French too), `lesson.js` (prompts, options, match cards, feedback, typing accepts
both the French *and* English meaning in fr mode), `learn.js`, `review.js`,
`grammarpage.js`, `culturepage.js`, `achievements.js` (name/desc triples), `main.js`.

## 3. Lao script audit

Method: scanned every Lao string (vocab, units tiles, grammar, culture, ui.js) for
invalid characters (`ຉ ຘ ເຣີ ຂ່ອຢ ຫມ ຫນ ຫລ ໃຫມ` etc.), wrong vowels, missing tone
marks and semantic mismatches against the English/French meaning. ~184 vocab
entries corrected (spelling, vowel length, tone marks), plus:

| Item | Before | After | Reason |
|---|---|---|---|
| Brand/hero "learn Lao" | ເຣີຢນລາວ | ຮຽນລາວ | non-word; hian is ຮຽນ |
| "dictionary" (words page) | ພຈະນຸກົມ | ພຈະນານຸກົມ | standard spelling |
| "temple" | ວັດ tex-consistency | ວັດ | unit tiles match vocab |
| "health/hospital queue" | ນ້ຳຂຶ້ນ tokens in tiles | ນ້ຳຂຶ້ນ (trailing space preserved) | tiles validator requires words.join('') === lao |
| grammar tables | stale lao after `tr` rename | re-anchored | romanization column lookup was broken (`el('tr')`) |
| culture strings | mixed/lao typos | corrected | see below |
| ui.js la dict | mixed En↔Lao wording | native Lao rewrite (45+ keys) | was half-empty, fell back to English |

**Needs native review** (second pass done against Lao dictionary usage — most items
now *verified*; still worth one native-speaker sign-off before calling them final):

*Verified during second pass (kept as-is):*

- `ຖືກ` (thuuk, "cheap") — standard Lao "inexpensive"; also the passive marker elsewhere, context disambiguates.
- `ກົວ` (kua, "afraid") — standard.
- `ໂກດ` (kot, "angry") — standard (colloquial alt. ຮື້ອ).
- `ເບື່ອ` (buea, "bored") — standard.
- `ໂດດດ່ຽວ` (dot diao, "lonely") — standard; ດຽວ = alone.
- `ນັດໝາຍ` (nat maai, "appointment") — standard.
- `ອີເມວ` (i-meu, "email") — accepted loanword spelling.
- `ລົດຖີບ` (lot thip, "bicycle") — standard.
- `ຫາຍ` (hai, "lost") — standard (ຫາຍທາງ = to lose one's way).
- `ຄິດຮອດ` (khit hot, "to miss someone") — standard idiom (think-reach).
- `ໃກ້` (kai, "near") — standard.
- `ຮິວ` (hiao, "hungry") — standard.
- `ແຄ່` (khae, "only") — standard.

*Corrected during second pass:*

| Item | Before | After | Reason |
|---|---|---|---|
| `tired` (vocab) | ໜື້ຍ | ໜື່ອຍ | standard three-part vowel orthography; matches `nueai` |
| female polite particle (grammar prose) | ຄະ | ຄ່ະ | particle carries mai ek (ສະບາຍດີຄ່ະ); some example lines already had it |

## 4. French audit (headline fixes from the rewrite)

Full rewrite of `ui.js` fr dict (~73 keys, tutoiement, no anglicisms) + all data
mirrors authored natively in this pass. Representative before/after:

| Key / file | Before (BT-style or literal) | After | Reason |
|---|---|---|---|
| `drill` | "Driller sur tes mots" | "S'entraîner sur tes mots difficiles" | anglicism |
| `scores` | "Tes scores" | "Tes points" | anglicism |
| `words_search` | "cherchable", "en anglais…" | "Rechercher en lao, en romanisation, en français ou en anglais…" | literal + now accurate |
| `hint_match` | "…à son sens anglais." | "…à sa traduction." | in FR mode the target is French |
| `grammar_sub` | "romanisation et anglais" | "romanisation et français" | same |
| `goal line` | "XP aujourd'hui:" | "XP aujourd'hui :" | French typography (espace before colon) |
| `cta_start` | "c'est gratuit" straight apostrophe | "c'est gratuit" | typographic apostrophe |
| hero | "du ລ້ານຊ້າງ (laan saang — le royaume au million d'éléphants)" | "du ປະເທດລາວ (pa-thet lao — le Laos)" | affirmation « pays des éléphants » supprimée : plus personne ne dit ça |
| all vocab defs | (English-only) | 282 native French meanings | full fr coverage |
| vocab notes | (English-only) | 34 French notes | fr learners see fr explanations |
| unit/lesson titles+blurbs | (English-only, 52) | native French | no fr fallback |
| tiles sentences | (English-only, 24) | native French | translated sentences to build |
| grammar bible | (English-only, ~7.4k chars) | fully authored French incl. table headers & rows | no fr fallback |
| culture stories | (English-only, 7) | fully authored French | no fr fallback |
| categories | (English-only, 16) | `CATEGORIES_FR` | chips + count lines localized |
| `ph_type_en` | "Tape en anglais…" | "Tape la traduction…" | accepts fr or en now |

## 5. Locale-fallback guarantees

- `ui.js` dictionary parity verified: **74 keys in en = 74 in fr = 74 in la**, so no
  raw key or English leakage in the UI chrome.
- French data mirrors are complete for: vocab meanings + notes, categories, unit and
  lesson titles/blurbs, tiles sentences, grammar topics, culture stories,
  achievements names/descriptions.
- The `la` locale intentionally keeps the **teaching content** (meanings, definitions,
  grammar prose) in English while the UI chrome is Lao. Rationale: the audience for
  a Lao UI is diaspora/heritage learners whose learning material is English-based;
  producing native-grade Lao pedagogical prose risks error introductions the owner
  would have to certify. Flagged for a future native-content pass.

## 6. Known follow-ups

1. ~~Regenerate bundled audio~~ — **done in this branch**: all 282 MP3s re-synthesized
   with `npm run audio` (edge provider, `lo-LA-KeomanyNeural`) from the corrected Lao
   script; manifest rebuilt (282 ids, no strays/missing).
2. The verified-but-not-certified items in §3 would still benefit from a Lao native
   speaker sign-off.
3. New locale? Add the dict block in `ui.js` plus optional `fr`-style mirrors
   (the `pf`/`def` helpers fall back to English automatically).
4. Post-audit correction (word-bank exercise pass): `tomorrow` and
   `see_you_tomorrow` used **ມື້ອື່ນ** (mueun = "the other day", past) with two
   conflicting romanizations (`phuk ni` / `mue nyuen`). Corrected to
   **ມື້ໜ້າ** (`mue-nao`) in vocab, the §grammar example and both tiles
   exercises (u8l3, u13); both audio files re-voiced. Tiles exercises now also
   carry a per-token `wordRoman` array so every bank tile shows its own
   karaoke reading (vocab lookup + curated particle table in `units.js`).
5. Native-review correction pass: hero « pays du million d'éléphants » claim
   removed (hero, FAQ, culture); « frère aîné » = **aai** and « sœur aînée » =
   **ueai** (the previous **phi** was Thai); romanizations de-thaified
   (saang, saa, sok, sa, kheun, deum, peut, hoi, si som, mue naa, mue waan,
   thuay); « bol » = **thuay** (not khuap); alphabet notes rewritten around the
   high/mid/low tone classes with example words, and a listen button added on
   every letter of the reference grid; number converter: zero = **sun**
   (was a garbled glyph) and 10 000 = **muean** (misspelt). Audio re-voiced for
   older_sib, older_sister (new), hungry, orange, one_noodles. Note: `mue-nao`
   in item 4 above is now romanized `mue naa`.
