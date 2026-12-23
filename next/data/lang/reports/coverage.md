# Coverage: what the engine holds (step 4b)

Built by `node build/lang/import_all.mjs`. The data check: 0 errors, 1 warnings.

## Lexicon

1270 entries (182 are fixed expressions made of other words).

| By part of speech | Entries |
|---|---|
| Phrase | 572 |
| N | 446 |
| V | 69 |
| A | 55 |
| Adv | 34 |
| Post | 28 |
| Num | 17 |
| PN | 16 |
| Pron | 10 |
| Q | 7 |
| Conj | 5 |
| Dem | 4 |
| Intj | 4 |
| Gen | 1 |
| Cop | 1 |
| Link | 1 |

| By status | Entries |
|---|---|
| to-record | 654 |
| confirmed | 451 |
| draft | 165 |

| By source (an entry can cite several) | Citations |
|---|---|
| grammar-notes | 595 |
| data/clinic* | 482 |
| other | 251 |
| parked modes | 166 |
| data/cook.json | 126 |
| lexicon.md §6 | 69 |
| data/content.json (handout) | 65 |
| conversations / story | 39 |
| decisions / rulebook | 11 |

## Grammar

5 word classes (paradigms); 168 meanings; 163 rules (43 confirmed, 27 draft, 93 unknown, asking Mum); 22 exceptions.

## Recordings

572 distinct recordings in data/family-audio.json (550 with a file). 740 rows in clips.json: 188 word forms, 291 fixed phrases, 261 sentences the rules build. 69 recordings are not linked (clash list § 6).

## Games

Game lines registered: 563 (cook 125, clinic 219, and 219 in the conversations, the story and the parked modes). Placeholders the engine can already answer: 78.

## Sources loaded, and sources deliberately not

Loaded: data/cook.json, data/stations/*.json, data/content.json, data/clinic.json, data/clinic/lang.json, data/clinic/pipeline.json, data/clinic/heal/*.json, data/conversations/lines.json, data/story/first-launch.json, the parked modes' data (dress, who, relations, monsoon, snap, tidy, find), docs/language/lexicon.md §6 (the tables), docs/language/grammar-notes.md and grammar-kb.md (by hand, each entry citing its section), the 5 Oct report, data/family-audio.json.

Not loaded as Kutchi (rule G1: two AIs agreeing is not evidence): the Gemini blueprints, Claude's grammar checklist, the Sindhi and Gujarati comparisons in grammar-notes, the 'Claude's check' paragraphs, the agreement paper, and `Mum yes-no list (2026-10-05).md`. They shaped the questions, never the data. data/cook-tts.json and data/monsoon-audio.json (the same 186 keys) are test-only text-to-speech indexes (rule G14): they are checked against the lexicon, not loaded.

