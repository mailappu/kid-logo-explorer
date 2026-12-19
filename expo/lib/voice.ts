import * as ExpoSpeech from "expo-speech";

/** Says a line out loud, replacing whatever was being said. */
export function say(text: string, options: { rate?: number; pitch?: number } = {}) {
  try {
    ExpoSpeech.stop();
    ExpoSpeech.speak(text, { language: "en-US", rate: options.rate ?? 0.95, pitch: options.pitch ?? 1.1 });
  } catch {
    // No voice on this device: the words are on screen too.
  }
}

export function hush() {
  try {
    ExpoSpeech.stop();
  } catch {
    // Nothing was being said.
  }
}
