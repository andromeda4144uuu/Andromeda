/**
 * Short Russian prepositions, conjunctions, and particles that should not
 * sit alone at the end of a line. Longer forms first so the alternation wins.
 */
const HANGING =
  "чтобы|также|либо|если|хотя|или|изо|обо|ото|подо|безо|без|для|над|при|про|под|чем|что|как|это|так|ещё|еще|уже|ведь|тоже|лишь|чуть|вот|во|ко|об|от|со|до|за|из|на|не|ни|но|по|то|же|бы|ли|а|в|и|к|о|с|у|я";

/**
 * Lookbehind keeps the boundary so consecutive hanging words still match
 * (e.g. «но и рассказывает»). Only horizontal whitespace after the word is
 * consumed, so intentional `\n` breaks in pre-line copy stay put.
 */
const hangingPattern = new RegExp(
  `(?<=^|[\\s\\u00A0([«"„])(${HANGING})[ \\t\\u00A0]+`,
  "gi",
);

/** Привязывает короткий предлог к следующему слову, чтобы он не повисал в конце строки. */
export function fixHanging(text: string) {
  return text.replace(hangingPattern, (_match, word: string) => `${word}\u00A0`);
}
