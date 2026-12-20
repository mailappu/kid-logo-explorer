import { describe, expect, test } from "bun:test";

import { WEB_URL, inviteMessage, scoreMessage, shareLink } from "./shareText";

const PLAY = "https://play.google.com/store/apps/details?id=example";

describe("share link", () => {
  test("is the live website until the Google Play page exists", () => {
    expect(shareLink(null)).toBe(WEB_URL);
    expect(shareLink("  ")).toBe(WEB_URL);
  });
  test("is the Google Play page once it is set", () => {
    expect(shareLink(PLAY)).toBe(PLAY);
  });
});

describe("share messages", () => {
  test("the invite carries the link", () => {
    expect(inviteMessage(WEB_URL)).toBe(
      `Check out Find The Airline! A fun way for kids to learn airline logos: ${WEB_URL}`,
    );
  });
  test("the score message carries the score and the link", () => {
    expect(scoreMessage(7, 10, PLAY)).toBe(
      `I got 7 out of 10 airline logos right in Find The Airline! Can you beat my score? ${PLAY}`,
    );
  });
});
