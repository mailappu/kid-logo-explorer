import AsyncStorage from "@react-native-async-storage/async-storage";
import { Image } from "expo-image";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Stack } from "expo-router";
import { SymbolView } from "expo-symbols";
import { Pressable, ScrollView, View } from "react-native";
import Animated, { ZoomIn } from "react-native-reanimated";

import { BigButton } from "@/components/app/BigButton";
import { LoadFailed } from "@/components/app/LoadState";
import { LogoPlate } from "@/components/app/LogoPlate";
import { Text } from "@/components/ui/Text";
import { useToast } from "@/components/ui/Toast";
import { success as successHaptic, tick } from "@/lib/haptics";
import { readable } from "@/lib/layout";
import { logoUri, useLogos } from "@/lib/logos";
import {
  CORRECT_TEXT,
  CORRECT_VOICE,
  WRONG_TEXT,
  WRONG_VOICE,
  fuzzyMatchOption,
  pick,
  pickQuizQuestion,
  type QuizQuestion,
} from "@/lib/quiz";
import { shareText } from "@/lib/share";
import { scoreMessage } from "@/lib/shareText";
import { Speech, canListen, useSpeechRecognitionEvent } from "@/lib/speech";
import { symbolProps } from "@/lib/symbols";
import { space, useThemeColors } from "@/lib/theme";
import { hush, say } from "@/lib/voice";

const PRIMED_KEY = "voice-answer-primed";
const LISTEN_MS = 8000;

export default function QuizScreen() {
  const { logos, status, retry } = useLogos();
  const toast = useToast();
  const colors = useThemeColors();

  const [question, setQuestion] = useState<QuizQuestion | null>(null);
  const recent = useRef<string[]>([]);
  const [score, setScore] = useState(0);
  const [answered, setAnswered] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [feedback, setFeedback] = useState("");
  const [muted, setMuted] = useState(false);

  const voiceReady = useMemo(() => canListen(), []);
  const [listening, setListening] = useState(false);
  const [primer, setPrimer] = useState(false);
  const heard = useRef<string | null>(null);
  const listenTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const speak = useCallback(
    (text: string) => {
      if (!muted) say(text);
    },
    [muted],
  );

  const nextQuestion = useCallback(() => {
    const result = pickQuizQuestion(logos, recent.current);
    if (!result) return;
    recent.current = result.nextRecentlyUsed;
    hush();
    setQuestion(result.question);
    setSelected(null);
    setFeedback("");
  }, [logos]);

  useEffect(() => {
    if (!question && logos.length >= 4) nextQuestion();
  }, [question, logos.length, nextQuestion]);

  // Fetch a few logos ahead so the next question shows at once.
  useEffect(() => {
    if (!question || logos.length < 4) return;
    const ahead = logos.filter((l) => !recent.current.includes(l.id)).slice(0, 12);
    void Image.prefetch(ahead.map((l) => logoUri(l)), "disk").catch(() => {});
  }, [question, logos]);

  useEffect(
    () => () => {
      hush();
      if (listenTimer.current) clearTimeout(listenTimer.current);
      try {
        Speech?.ExpoSpeechRecognitionModule.abort();
      } catch {
        // Not listening.
      }
    },
    [],
  );

  const answer = useCallback(
    (option: string) => {
      if (selected || !question) return;
      setSelected(option);
      setAnswered((n) => n + 1);
      if (option === question.logo.name) {
        successHaptic();
        setScore((n) => n + 1);
        setFeedback(pick(CORRECT_TEXT));
        speak(pick(CORRECT_VOICE));
      } else {
        tick();
        setFeedback(pick(WRONG_TEXT));
        speak(`${pick(WRONG_VOICE)}. The correct answer is ${question.logo.name}`);
      }
    },
    [selected, question, speak],
  );

  useSpeechRecognitionEvent("start", () => setListening(true));
  useSpeechRecognitionEvent("result", (event) => {
    if (!event.isFinal) return;
    heard.current = event.results[0]?.transcript ?? "";
    try {
      Speech?.ExpoSpeechRecognitionModule.stop();
    } catch {
      // Already stopped.
    }
  });
  useSpeechRecognitionEvent("error", (event) => {
    if (event.error === "aborted" || event.error === "no-speech") return;
    if (event.error === "not-allowed") {
      toast.show({ message: "The microphone is off for this app. Turn it on in Settings.", symbol: "mic.slash" });
    } else {
      toast.show({ message: "Voice answers didn't work this time. Try again.", symbol: "mic.slash" });
    }
  });
  // The answer is judged only once listening has fully ended, so the spoken reply is never cut off.
  useSpeechRecognitionEvent("end", () => {
    setListening(false);
    if (listenTimer.current) clearTimeout(listenTimer.current);
    const transcript = heard.current;
    heard.current = null;
    if (transcript === null || !question || selected) return;
    const match = transcript ? fuzzyMatchOption(transcript, question.options) : null;
    if (match) {
      answer(match);
      return;
    }
    const message = transcript
      ? `I heard "${transcript}". Sorry, I didn't get it. Can you please repeat again?`
      : "Sorry, I didn't get it. Can you please repeat again?";
    speak(message);
    toast.show({ message, symbol: "mic" });
  });

  const listen = useCallback(async () => {
    if (!Speech || listening) return;
    try {
      const permission = await Speech.ExpoSpeechRecognitionModule.requestPermissionsAsync();
      if (!permission.granted) {
        toast.show({ message: "The microphone is off for this app. Turn it on in Settings.", symbol: "mic.slash" });
        return;
      }
      hush();
      heard.current = null;
      Speech.ExpoSpeechRecognitionModule.start({ lang: "en-US", interimResults: false, continuous: false });
      if (listenTimer.current) clearTimeout(listenTimer.current);
      listenTimer.current = setTimeout(() => {
        try {
          Speech?.ExpoSpeechRecognitionModule.stop();
        } catch {
          // Already stopped.
        }
        setListening(false);
      }, LISTEN_MS);
    } catch {
      setListening(false);
      toast.show({ message: "Voice answers didn't work this time. Try again.", symbol: "mic.slash" });
    }
  }, [listening, toast]);

  const onSayAnswer = useCallback(async () => {
    tick();
    const primed = await AsyncStorage.getItem(PRIMED_KEY).catch(() => null);
    if (primed) void listen();
    else setPrimer(true);
  }, [listen]);

  if (!question && (status === "error" || status === "unavailable")) {
    return <LoadFailed unavailable={status === "unavailable"} onRetry={retry} />;
  }

  const correctName = question?.logo.name;
  const wasRight = selected !== null && selected === correctName;

  return (
    <View className="flex-1 bg-background">
      <Stack.Screen
        options={{
          headerRight: () => (
            <View className="flex-row items-center gap-inline">
              <View
                className="min-h-[36px] justify-center rounded-full bg-card px-item"
                accessibilityLiveRegion="polite"
                accessibilityLabel={`Score ${score} out of ${answered}`}
              >
                <Text className="font-display text-[20px] leading-[28px] text-primary" style={{ fontVariant: ["tabular-nums"] }}>
                  {score}/{answered}
                </Text>
              </View>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={muted ? "Turn voice on" : "Mute voice"}
                className="min-h-[48px] min-w-[48px] items-center justify-center active:opacity-60"
                onPress={() => {
                  tick();
                  if (!muted) hush();
                  setMuted((m) => !m);
                }}
              >
                <SymbolView {...symbolProps(muted ? "speaker.slash.fill" : "speaker.wave.2.fill")} size={24} tintColor={colors.primary} />
              </Pressable>
            </View>
          ),
        }}
      />
      <ScrollView
        className="flex-1"
        contentContainerStyle={[readable, { flexGrow: 1, paddingHorizontal: space.margin, paddingTop: space.stack, paddingBottom: space.inset }]}
      >
        <LogoPlate logo={question?.logo} height={190} label="Airline logo to guess" />

        <View className="min-h-[76px] items-center justify-center py-stack" accessibilityLiveRegion="polite">
          {selected ? (
            <Animated.View key={`${question?.logo.id}:${selected}`} entering={ZoomIn.springify().dampingRatio(0.8).duration(400)}>
              <Text className={`text-center font-display text-[34px] leading-[42px] ${wasRight ? "text-success" : "text-destructive"}`}>
                {feedback}
              </Text>
              {wasRight ? null : (
                <Text className="text-center font-strong text-[17px] leading-[24px] text-foreground">
                  Correct answer: {correctName}
                </Text>
              )}
            </Animated.View>
          ) : (
            <Text className="text-center font-display text-[22px] leading-[30px] text-foreground">
              {question ? "Which airline is this?" : "Getting the logos ready"}
            </Text>
          )}
        </View>

        {primer ? (
          <View className="mb-item gap-item rounded-card bg-card p-inset">
            <Text className="font-strong">
              Say the airline's name out loud to answer. The app listens only while the button says Listening.
            </Text>
            <BigButton
              label="Continue"
              icon="mic.fill"
              tone="accent"
              onPress={() => {
                setPrimer(false);
                AsyncStorage.setItem(PRIMED_KEY, "1").catch(() => {});
                void listen();
              }}
            />
          </View>
        ) : (
          <BigButton
            label={!voiceReady ? "Voice answers aren't available on this phone" : listening ? "Listening..." : "Say Your Answer"}
            icon={listening ? "mic.slash.fill" : "mic.fill"}
            tone={listening ? "destructive" : "accent"}
            disabled={!voiceReady || !question || Boolean(selected) || listening}
            dimWhenDisabled={!listening}
            className="mb-item"
            onPress={() => void onSayAnswer()}
          />
        )}

        <View className="gap-item">
          {(question?.options ?? ["", "", "", ""]).map((option, i) => {
            const isCorrect = selected !== null && option === correctName;
            const isWrongPick = selected !== null && option === selected && !isCorrect;
            return (
              <BigButton
                key={option || i}
                label={option || " "}
                tone={isCorrect ? "success" : isWrongPick ? "destructive" : "primary"}
                disabled={!question || selected !== null}
                dimWhenDisabled={!isCorrect && !isWrongPick}
                accessibilityLabel={option ? `${option}${isCorrect ? ", correct" : isWrongPick ? ", wrong" : ""}` : "Loading"}
                onPress={() => answer(option)}
              />
            );
          })}
        </View>

        {answered > 0 ? (
          <BigButton
            label="Share My Score"
            icon="square.and.arrow.up"
            tone="quiet"
            className="mt-group"
            accessibilityLabel={`Share my score, ${score} out of ${answered}`}
            onPress={() => {
              tick();
              void shareText(scoreMessage(score, answered)).then((result) => {
                if (result === "copied") toast.show({ message: "Score copied. Paste it to a friend.", symbol: "checkmark" });
                if (result === "failed") toast.show({ message: "Sharing didn't work this time. Try again.", symbol: "exclamationmark.triangle" });
              });
            }}
          />
        ) : null}
      </ScrollView>

      <View className="px-margin pb-item pt-stack" style={readable}>
        <BigButton
          label="Next"
          tone="success"
          disabled={selected === null}
          onPress={() => {
            tick();
            nextQuestion();
          }}
        />
      </View>
    </View>
  );
}
