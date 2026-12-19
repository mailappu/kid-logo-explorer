import { describe, expect, test } from "bun:test";

import { fuzzyMatchOption, logoOfTheDay, pickQuizQuestion, type Logo } from "./quiz";

const logos: Logo[] = ["Air France", "Lufthansa", "Emirates", "Qantas", "Delta Airlines", "Air India Express", "KLM Royal Dutch Airlines", "Finnair"].map(
  (name, i) => ({ id: String(i), name, imageUrl: `https://example.com/${i}.png`, updatedAt: "2026-01-01T00:00:00Z" }),
);

describe("quiz question", () => {
  test("has four different options, one of them the correct name", () => {
    for (let i = 0; i < 50; i++) {
      const result = pickQuizQuestion(logos, []);
      expect(result).not.toBeNull();
      const { question } = result!;
      expect(question.options).toHaveLength(4);
      expect(new Set(question.options).size).toBe(4);
      expect(question.options).toContain(question.logo.name);
    }
  });

  test("does not repeat a logo from the recent questions", () => {
    let recent: string[] = [];
    for (let i = 0; i < 60; i++) {
      const result = pickQuizQuestion(logos, recent)!;
      expect(recent.slice(-3)).not.toContain(result.question.logo.id);
      recent = result.nextRecentlyUsed;
      expect(recent.length).toBeLessThanOrEqual(5);
    }
  });

  test("needs at least four logos", () => {
    expect(pickQuizQuestion(logos.slice(0, 3), [])).toBeNull();
  });
});

describe("spoken answer", () => {
  const options = ["Air France", "Lufthansa", "Emirates", "Qantas"];
  test("a close answer counts", () => {
    expect(fuzzyMatchOption("  LUFTHANSA ", options)).toBe("Lufthansa");
    expect(fuzzyMatchOption("it is emirates airline", options)).toBe("Emirates");
    expect(fuzzyMatchOption("france", options)).toBe("Air France");
  });
  test("the closest option wins when several share a word", () => {
    const similar = ["Delta Airlines", "Qatar Airways", "Thai Airlines", "Air India Express"];
    expect(fuzzyMatchOption("thai airlines", similar)).toBe("Thai Airlines");
    expect(fuzzyMatchOption("air india", similar)).toBe("Air India Express");
    expect(fuzzyMatchOption("qatar", similar)).toBe("Qatar Airways");
  });
  test("an unrelated or empty answer does not", () => {
    expect(fuzzyMatchOption("banana", options)).toBeNull();
    expect(fuzzyMatchOption("   ", options)).toBeNull();
  });
});

test("the logo of the day is the same all day and changes the next day", () => {
  const morning = logoOfTheDay(logos, new Date(2026, 11, 19, 8));
  const evening = logoOfTheDay(logos, new Date(2026, 11, 19, 22));
  const tomorrow = logoOfTheDay(logos, new Date(2026, 11, 20, 8));
  expect(morning).toEqual(evening!);
  expect(tomorrow).not.toEqual(morning!);
});
