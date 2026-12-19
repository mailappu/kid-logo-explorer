// The quiz and matching rules, shared by the Learn and Quiz screens. Pure: no react-native imports.
export type Logo = { id: string; name: string; imageUrl: string; updatedAt: string };

export type QuizQuestion = { logo: Logo; options: string[] };

export function pick<T>(items: readonly T[]): T {
  return items[Math.floor(Math.random() * items.length)] as T;
}

export function shuffle<T>(items: readonly T[]): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j] as T, out[i] as T];
  }
  return out;
}

/** One correct logo and three wrong names; a logo shown in the last five questions is not asked again. */
export function pickQuizQuestion(
  logos: readonly Logo[],
  recentlyUsed: readonly string[],
): { question: QuizQuestion; nextRecentlyUsed: string[] } | null {
  if (logos.length < 4) return null;
  const available = logos.filter((l) => !recentlyUsed.includes(l.id));
  const pool = available.length >= 4 ? available : logos.filter((l) => !recentlyUsed.slice(-3).includes(l.id));
  const correct = pick(pool);
  const wrong = shuffle(logos.filter((l) => l.id !== correct.id && l.name !== correct.name))
    .slice(0, 3)
    .map((l) => l.name);
  return {
    question: { logo: correct, options: shuffle([correct.name, ...wrong]) },
    nextRecentlyUsed: [...recentlyUsed.slice(-4), correct.id],
  };
}

// Words most airline names share; alone they do not tell two options apart.
const GENERIC = new Set(["air", "airline", "airlines", "airways", "airway", "the"]);

const words = (text: string) =>
  text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length > 2 || GENERIC.has(w));

/**
 * A spoken answer counts when it resembles an option: one contains the other, or they share a word.
 * Among several options that resemble it, the closest wins, so "Thai Airlines" is never taken for "Delta Airlines".
 */
export function fuzzyMatchOption(transcript: string, options: readonly string[]): string | null {
  const t = words(transcript);
  if (!t.length) return null;
  const said = t.join(" ");
  let best: string | null = null;
  let bestScore = 0;
  for (const option of options) {
    const o = words(option);
    const name = o.join(" ");
    let score = 0;
    if (said === name) score = 100;
    else if (said.includes(name) || name.includes(said)) score = 50;
    for (const w of o) {
      if (t.some((x) => x === w || (w.length > 3 && x.length > 3 && (x.includes(w) || w.includes(x))))) {
        score += GENERIC.has(w) ? 0.25 : 1;
      }
    }
    if (score > bestScore) {
      best = option;
      bestScore = score;
    }
  }
  return best;
}

export const CORRECT_VOICE = [
  "Bingo, You got it right",
  "Bingo, You are correct",
  "You are right",
  "You are correct",
  "Well Done",
  "Awesome",
  "Perfect",
];
export const CORRECT_TEXT = ["Perfect", "Correct", "Right"];
export const WRONG_VOICE = ["Hmm Nope", "Nope", "it was wrong", "Learn again", "No No", "Oh No"];
export const WRONG_TEXT = ["Wrong", "Nope", "No No"];

/** The airline that greets the child today: the same all day, a different one tomorrow. */
export function logoOfTheDay(logos: readonly Logo[], now: Date = new Date()): Logo | undefined {
  if (!logos.length) return undefined;
  const day = Math.floor(new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime() / 86_400_000);
  return logos[((day % logos.length) + logos.length) % logos.length];
}
