import { requireOptionalNativeModule } from "expo";
import type * as SpeechModule from "expo-speech-recognition";
import { Platform } from "react-native";

// Speech to text is missing from builds made before it was added; screens show voice answers as unavailable then.
export const Speech: typeof SpeechModule | null = Platform.OS === "web" || requireOptionalNativeModule("ExpoSpeechRecognition") ? require("expo-speech-recognition") : null;

export const useSpeechRecognitionEvent: typeof SpeechModule.useSpeechRecognitionEvent = Speech?.useSpeechRecognitionEvent ?? (() => {});

/** Whether this phone can listen at all. */
export function canListen(): boolean {
  try {
    return Boolean(Speech?.ExpoSpeechRecognitionModule.isRecognitionAvailable());
  } catch {
    return false;
  }
}
