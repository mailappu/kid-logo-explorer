/** The address friends receive. */
export const SHARE_URL = "https://learnairlinelogos.lovable.app";

export interface ShareContent {
  title: string;
  /** The words, without the link. */
  text: string;
  url: string;
}

export const inviteContent = (url: string = SHARE_URL): ShareContent => ({
  title: "Find The Airline",
  text: "Check out Find The Airline! A fun way for kids to learn airline logos:",
  url,
});

export const scoreContent = (score: number, answered: number, url: string = SHARE_URL): ShareContent => ({
  title: "Find The Airline",
  text: `I got ${score} out of ${answered} airline logos right in Find The Airline! Can you beat my score?`,
  url,
});

/** The full message, used where there is no share menu and the text is copied instead. */
export const fullMessage = (content: ShareContent): string => `${content.text} ${content.url}`;

export type ShareResult = "shared" | "cancelled" | "copied" | "failed";

/** Older and in-app browsers: copy through a hidden text box. */
const copyWithTextBox = (message: string): boolean => {
  try {
    const box = document.createElement("textarea");
    box.value = message;
    box.setAttribute("readonly", "");
    box.style.position = "fixed";
    box.style.opacity = "0";
    document.body.appendChild(box);
    box.select();
    const done = document.execCommand("copy");
    box.remove();
    return done;
  } catch {
    return false;
  }
};

const copy = async (message: string): Promise<ShareResult> => {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(message);
      return "copied";
    }
  } catch {
    // Fall through to the text box.
  }
  return copyWithTextBox(message) ? "copied" : "failed";
};

/**
 * Opens the device's own share menu (phones, including Chrome on Android and Safari on iPhone).
 * Where there is none, or the browser refuses, the message is copied instead.
 * Call it straight from a tap: browsers only open the share menu in response to one.
 */
export const shareContent = async (content: ShareContent): Promise<ShareResult> => {
  if (typeof navigator.share === "function") {
    try {
      await navigator.share(content);
      return "shared";
    } catch (error) {
      // Closing the menu without picking anything is not a failure.
      if ((error as { name?: unknown } | null)?.name === "AbortError") return "cancelled";
    }
  }
  return copy(fullMessage(content));
};
