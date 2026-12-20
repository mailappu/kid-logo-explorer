import { afterEach, describe, expect, it, vi } from "vitest";

import { SHARE_URL, fullMessage, inviteContent, scoreContent, shareContent } from "./share";

const setNavigator = (key: "share" | "clipboard", value: unknown) =>
  Object.defineProperty(navigator, key, { value, configurable: true, writable: true });

afterEach(() => {
  setNavigator("share", undefined);
  setNavigator("clipboard", undefined);
});

describe("share messages", () => {
  it("invites friends with the website link", () => {
    expect(fullMessage(inviteContent())).toBe(
      `Check out Find The Airline! A fun way for kids to learn airline logos: ${SHARE_URL}`,
    );
  });

  it("carries the score and the link", () => {
    expect(fullMessage(scoreContent(5, 6))).toBe(
      `I got 5 out of 6 airline logos right in Find The Airline! Can you beat my score? ${SHARE_URL}`,
    );
  });
});

describe("sharing", () => {
  it("opens the phone's share menu when the browser has one", async () => {
    const share = vi.fn().mockResolvedValue(undefined);
    const writeText = vi.fn();
    setNavigator("share", share);
    setNavigator("clipboard", { writeText });

    expect(await shareContent(inviteContent())).toBe("shared");
    expect(share).toHaveBeenCalledWith(inviteContent());
    expect(writeText).not.toHaveBeenCalled();
  });

  it("does not copy or fail when the share menu is closed", async () => {
    setNavigator("share", vi.fn().mockRejectedValue(new DOMException("closed", "AbortError")));
    const writeText = vi.fn();
    setNavigator("clipboard", { writeText });

    expect(await shareContent(inviteContent())).toBe("cancelled");
    expect(writeText).not.toHaveBeenCalled();
  });

  it("copies the message when there is no share menu", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    setNavigator("clipboard", { writeText });

    expect(await shareContent(scoreContent(3, 4))).toBe("copied");
    expect(writeText).toHaveBeenCalledWith(fullMessage(scoreContent(3, 4)));
  });

  it("copies the message when the browser refuses to open the share menu", async () => {
    setNavigator("share", vi.fn().mockRejectedValue(new DOMException("blocked", "NotAllowedError")));
    const writeText = vi.fn().mockResolvedValue(undefined);
    setNavigator("clipboard", { writeText });

    expect(await shareContent(inviteContent())).toBe("copied");
  });

  it("reports a failure when nothing can be shared or copied", async () => {
    expect(await shareContent(inviteContent())).toBe("failed");
  });
});
