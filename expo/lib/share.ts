import { Platform, Share } from "react-native";

/** Opens the phone's own share menu. "copied" means there was none (some browsers) and the text went to the clipboard. */
export async function shareText(message: string): Promise<"shared" | "copied" | "failed"> {
  try {
    await Share.share({ message });
    return "shared";
  } catch (error) {
    // Closing the menu without picking anything is not a failure.
    if (error instanceof Error && error.name === "AbortError") return "shared";
    if (Platform.OS === "web") {
      try {
        const browser = globalThis as { navigator?: { clipboard?: { writeText(text: string): Promise<void> } } };
        if (!browser.navigator?.clipboard) return "failed";
        await browser.navigator.clipboard.writeText(message);
        return "copied";
      } catch {
        return "failed";
      }
    }
    return "failed";
  }
}
