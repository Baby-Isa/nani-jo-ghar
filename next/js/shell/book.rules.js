/*
 * The evening book, without a screen: a day told back as the spreads of a book the child keeps. It is made from what
 * the player really did: the day's own pages (data/shell/days.json), with the words met that day set on the page of
 * things, a few to a spread, and the cover last. A day with no pages listed gets the door and the cover.
 *
 *   spreadsOf(day, words, most) -> [{ page, words }]      most: word cards on one spread
 *       page: the page's kind ("door", a page of things such as "chai-things", "serve", ...), then "cover" last;
 *       words: the words on it (only a page of things has any; with more than fit, it runs over further spreads)
 *   holdsWords(page) -> boolean      a page of things
 */
export const holdsWords = (page) => /-things$/.test(page);

export function spreadsOf(day, words, most) {
  const pages = (day.stages.find((s) => s.stage === "book") || {}).pages || ["door"];
  const out = [];
  for (const page of pages) {
    if (!holdsWords(page)) out.push({ page, words: [] });
    else for (let i = 0; i < Math.max(1, words.length); i += most) out.push({ page, words: words.slice(i, i + most) });
  }
  return out.concat({ page: "cover", words: [] });
}
