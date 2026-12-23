/*
 * The one door to the language engine and the voice player. Everything the child hears or reads in Kutchi is asked
 * for here as a meaning and comes back as a line; nothing else in the game imports the engine or types a Kutchi word.
 * A line the engine cannot build comes back with its English placeholder (shown grey italic) and is logged as a gap.
 *
 *   const say = await createSay({ voice?, player?, path?, child?, wait? })
 *       child: { gender } who is playing: the speaker of every line the child says (by: "child"), so an "I will" line takes
 *       the child's own form (kar dos / kar dis, grammar notes §32); with no gender known the engine reports a gap, never a guess
 *       wait(ms): the round's clock (the stage's, which stands still while the round is held), for the pause between words
 *       voice: data/kit.json `voice`; in a page with sound, the family's clips play through the Web Audio player with it
 *   say.line(meaning, { register?, voice?, elder?, row?, by?, take? }) -> Line      by: "child", a line the child says
 *       take: the family's recording to say the line with (its id in data/family-audio.json), where the family has
 *       recorded the same words more than once and whoever says the line chooses among them (a line's `takes`,
 *       ./lines.rules.js): it replaces the engine's own choice only where the engine says the whole line from one take and
 *       the take named says the very same words; a take that is no recording, or says other words, stops plainly
 *       Line: { ok, text, en, pieces: [{ t, kind: "k"|"e"|null, word?, guess? }], plan, gaps, key, meaning, tokens }
 *       tokens: the engine's words and marks in order, [{ t, word, mark }], as the plan's clips count them
 *       guess: the word's form is a guess (a defaulted gender), so no recording of a longer stretch may say it
 *       row: true gives the line as a card's row: lower case, no final mark, its English without notes in brackets
 *   say.word(id, cell?) -> Line (one word)        say.entry(id) -> { kutchi, english, gender, status, gap } | null
 *   say.speak(line, { queue?, ifIdle?, onPiece?, onHeard?, onWord? }) -> Promise<{ done }>     never holds up a tap
 *       onPiece: a piece is next; onHeard: a piece is really heard (its clip started, or the device voice began)
 *       onWord: { word, then() }: then() as that word (the engine's id) starts being heard, once; inside a clip that says
 *       more than it (Mum's whole-line take) its start is reckoned from the clip's length, by the letters said before it
 *   say.stop()      say.busy()      say.gaps() -> every gap met so far      say.path
 *   say.hold(on)    the voice pauses where it is (the round held behind the turn card) and goes on from there
 *   say.warm(meaning, opts?)   a line's clips fetched and decoded now, for a line said later (opts as say.line's)
 *   norm(text)   a recording's text as it is matched (for the checks, which read the recordings list themselves)
 */
import { loadEngine } from "../core/lang/index.js";
import { createVoice, deviceSpeak } from "../core/voice.js";
import { voicePath, chooseClip, norm } from "../core/voice-clips.js";

export { norm };
import { webAudioPlayer } from "../core/voice-player.js";

/**
 * A card's English: as a card's words are written, with no final mark and lower case ("No milk." is "no milk"), but a name or
 * "I" keeps its capital (capitals: the lexicon's proper nouns' English), and without its grown-ups' notes in brackets
 * ("whole, full (aako cup: a whole cup)" is "whole, full").
 */
const plain = (en) => String(en || "").replace(/\s*\(.*?\)/g, "").trim();
const shortWith = (capitals) => (en) => {
  const t = plain(en).replace(/[.!?]+$/, "").trim();
  const first = (t.match(/^[A-Za-z]+/) || [""])[0];
  return capitals.has(first) ? t : t.charAt(0).toLowerCase() + t.slice(1);
};

export async function createSay({ voice: settings = null, player = null, path = null, child = {}, load = null, wait = undefined } = {}) {
  const engine = await loadEngine({ path, load });
  const capitals = new Set(["I", ...((engine.data && engine.data.lexicon && engine.data.lexicon.entries) || []).filter((e) => e.pos === "PN").map((e) => plain(e.gloss))]);
  const short = shortWith(capitals);
  const englishOf = (entry) => short(entry.gloss);
  const thePath = path || voicePath();
  const sound = typeof globalThis.AudioContext !== "undefined" || typeof globalThis.webkitAudioContext !== "undefined";
  const P = player || (settings && sound ? webAudioPlayer({ settings, synth: (text, o) => deviceSpeak(text, { ...o, times: settings.device }) }) : null);
  const voice = createVoice({ player: P, path: thePath, gapMs: (settings && settings.wordGapMs) || 0, wait });
  const met = new Map(); // gap key -> gap
  const pause = wait || ((ms) => new Promise((r) => setTimeout(r, ms)));

  const note = (gaps) => gaps.forEach((g) => met.has(g.key || g.what) || met.set(g.key || g.what, g));

  function contextOf({ register = null, voice: whose = null, elder = null, by = null } = {}) {
    const ctx = { path: thePath };
    if (by === "child") ctx.speaker = { gender: child.gender || null };
    if (register) ctx.register = register;
    if (whose) ctx.voice = whose;
    if (elder != null) ctx.addressee = { elder: !!elder };
    return ctx;
  }

  /**
   * The line's clips with the take asked for. The engine builds the line and plans its clips first, as ever; the take only
   * changes which of the family's recordings of those same words is played, so no recording can say what the engine did not
   * build. Where the path may not play the take (a store build, a take not yet marked OK) the engine's plan stands.
   */
  function withTake(result, take, whose) {
    const plan = result.clipPlan;
    if (!take) return plan;
    const said = norm(result.tokens.filter((tk) => !tk.punct).map((tk) => tk.t).join(" "));
    const takes = engine.index.takesById(take);
    if (!takes.length) throw new Error(`say: no family recording is called "${take}"`);
    const same = takes.filter((e) => norm(e.kutchi) === said);
    if (!same.length) throw new Error(`say: the take "${take}" says "${takes[0].kutchi}", not "${result.text}"`);
    if (plan.length !== 1 || !plan[0].file) return plan;
    const clip = chooseClip(same, { path: thePath, speaker: whose });
    return clip ? [{ ...plan[0], source: clip.source, file: clip.file, clip: clip.id }] : plan;
  }

  /** The engine's result as a line. A Kutchi word with no recording is read by the device while testing, never in a store build. */
  function lineOf(result, meaning, { row = false, take = null, voice: whose = null } = {}) {
    const lex = (id) => engine.linearizer.lexOf(id);
    let pieces = result.segments.map((s) => ({ t: s.t, kind: s.lang, ...(s.w ? { word: s.w } : {}), ...(s.gap ? { gap: true } : {}) }));
    let text = result.text;
    if (row) {
      const words = result.tokens.filter((tk) => !tk.punct && !tk.mark);
      pieces = [];
      words.forEach((tk, i) => {
        if (i) pieces.push({ t: " ", kind: null });
        pieces.push({ t: tk.t, kind: tk.lang, ...(tk.lex ? { word: tk.lex } : {}), ...(tk.gap ? { gap: true } : {}) });
      });
      text = pieces.map((p) => p.t).join("");
    }
    // each word piece, in order, marked where its form is a guess
    const guessed = result.tokens.filter((tk) => !tk.punct).map((tk) => !!tk.defaulted);
    let w = 0;
    pieces = pieces.map((p) => (p.kind && guessed[w++] ? { ...p, guess: true } : p));
    const plan = withTake(result, take, whose).map((c) => {
      if (c.file || c.lang === "e") return c;
      const tk = result.tokens[c.tokens[0]];
      const entry = tk && tk.lex ? lex(tk.lex) : null;
      return thePath === "test" ? { ...c, source: "device", text: (entry && entry.say) || c.text } : c;
    });
    note(result.gaps);
    // every clip of a line is fetched and decoded as soon as the line is built, long before it is said
    if (P && P.load) plan.forEach((c) => c.file && (c.source === "family-ok" || thePath === "test") && P.load(c.file));
    // (a line as a card's row is a card's English, as a word on its own is)
    const tokens = result.tokens.map((tk) => ({ t: tk.t, word: tk.lex || null, mark: !!tk.punct }));
    return { ok: result.ok, text, en: row ? short(result.en) : result.en, pieces, plan, gaps: result.gaps, key: result.key || null, meaning, tokens };
  }

  return {
    path: thePath,
    line(meaning, opts = {}) {
      return lineOf(engine.say(meaning, contextOf(opts)), meaning, opts);
    },
    word(id, cell = null, opts = {}) {
      const line = lineOf(engine.word(id, cell, contextOf(opts)), { word: id, cell });
      const e = engine.linearizer.lexOf(id);
      // the piece carries the engine's own id for the word, whichever of its names was asked for
      return { ...line, en: e ? englishOf(e) : "", pieces: line.pieces.map((p) => (p.word && e ? { ...p, word: e.id } : p)) };
    },
    entry(id) {
      const e = engine.linearizer.lexOf(id);
      if (!e) return null;
      // gap: the engine cannot build the word yet, so kutchi holds its English placeholder, to be shown grey italic
      const w = engine.word(id);
      return { id: e.id, kutchi: w.text, english: englishOf(e), gender: e.gender || null, status: e.status, gap: !w.ok };
    },
    speak(line, { queue = true, ifIdle = false, onPiece = null, onHeard = null, onWord = null } = {}) {
      const at = onWord && line.tokens ? line.tokens.findIndex((tk) => tk.word === onWord.word) : -1;
      let fired = false;
      const fire = () => fired || ((fired = true), onWord.then());
      // the letters said from one token up to (not including) another: a clip's share of its length before the word
      const letters = (from, to) => line.tokens.slice(from, to).reduce((n, tk) => n + (tk.mark ? 0 : tk.t.length), 0);
      const started = (tokens, item, info) => {
        if (onHeard) onHeard(item);
        if (at < 0 || fired || !tokens || at < tokens[0] || at > tokens[1]) return;
        const ms = info && info.ms ? (info.ms * letters(tokens[0], at)) / Math.max(1, letters(tokens[0], tokens[1] + 1)) : 0;
        if (ms > 0) pause(ms).then(fire);
        else fire();
      };
      return voice.say({ clipPlan: line.plan }, { queue, ifIdle, onWord: onPiece ? (tokens, item) => onPiece(item) : undefined, onStart: onHeard || at >= 0 ? started : undefined });
    },
    stop: () => voice.stop(),
    hold: (on) => P && P.hold && P.hold(on),
    warm(meaning, opts = {}) {
      if (meaning) lineOf(engine.say(meaning, contextOf(opts)), meaning, opts);
    },
    busy: () => voice.busy(),
    gaps: () => [...met.values()],
  };
}
