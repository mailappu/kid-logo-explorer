import * as Linking from "expo-linking";
import { Link, useRouter } from "expo-router";
import { Pressable, ScrollView, View } from "react-native";
import Animated from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { BigButton } from "@/components/app/BigButton";
import { LogoPlate } from "@/components/app/LogoPlate";
import { Text } from "@/components/ui/Text";
import { useToast } from "@/components/ui/Toast";
import { tick } from "@/lib/haptics";
import { readable } from "@/lib/layout";
import { useLogos } from "@/lib/logos";
import { useEntrance } from "@/lib/motion";
import { logoOfTheDay } from "@/lib/quiz";
import { shareText } from "@/lib/share";
import { inviteMessage } from "@/lib/shareText";
import { space } from "@/lib/theme";

const PRIVACY_URL = "https://learnairlinelogos.lovable.app/privacy";

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const enter = useEntrance("home");
  const toast = useToast();
  const { logos, status, retry } = useLogos();
  const today = logoOfTheDay(logos);
  const failed = status === "error" || status === "unavailable";

  return (
    <ScrollView
      className="flex-1 bg-background"
      contentContainerStyle={[
        readable,
        { flexGrow: 1, paddingTop: insets.top + space.group, paddingHorizontal: space.margin, paddingBottom: space.inset },
      ]}
    >
      <Animated.View entering={enter(0)}>
        <Text accessibilityRole="header" className="text-center font-display text-[44px] leading-[52px] text-primary">
          Find The Airline
        </Text>
        <Text className="text-center font-strong text-[20px] leading-[26px] text-foreground">Learn airline logos the fun way!</Text>
      </Animated.View>

      <Animated.View entering={enter(1)} style={{ marginTop: space.group }}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Today's airline. Learn it."
          disabled={!today}
          className="active:opacity-90"
          onPress={() => {
            if (!today) return;
            tick();
            router.push({ pathname: "/learn", params: { first: today.id } });
          }}
        >
          <LogoPlate logo={failed ? undefined : today} height={260} label="Today's airline logo" />
        </Pressable>
        <Text className="mt-item text-center font-strong text-[17px] leading-[24px] text-muted-foreground">
          {failed
            ? status === "unavailable"
              ? "Logos can't be reached in this preview."
              : "Couldn't load the logos. Check the internet."
            : "Today's airline. Do you know it?"}
        </Text>
        {status === "error" ? (
          <BigButton label="Try again" tone="quiet" icon="arrow.clockwise" onPress={retry} className="mt-item" />
        ) : null}
      </Animated.View>

      <View className="flex-1" style={{ minHeight: space.group }} />

      <Animated.View entering={enter(2)} style={{ gap: space.item }}>
        <BigButton
          label="Learn Mode"
          icon="graduationcap.fill"
          size="large"
          onPress={() => {
            tick();
            router.push("/learn");
          }}
        />
        <BigButton
          label="Quiz Mode"
          icon="trophy.fill"
          tone="accent"
          size="large"
          onPress={() => {
            tick();
            router.push("/quiz");
          }}
        />
        <BigButton
          label="Share with Friends"
          icon="square.and.arrow.up"
          tone="quiet"
          onPress={() => {
            tick();
            void shareText(inviteMessage()).then((result) => {
              if (result === "copied") toast.show({ message: "Link copied. Paste it to a friend.", symbol: "checkmark" });
              if (result === "failed") toast.show({ message: "Sharing didn't work this time. Try again.", symbol: "exclamationmark.triangle" });
            });
          }}
        />
        <Link href="/disclaimer" asChild>
          <Pressable accessibilityRole="link" className="min-h-[44px] items-center justify-center self-center px-inset active:opacity-60">
            <Text className="font-strong text-[15px] leading-[20px] text-muted-foreground underline">Disclaimer</Text>
          </Pressable>
        </Link>
        <Pressable
          accessibilityRole="link"
          onPress={() => void Linking.openURL(PRIVACY_URL).catch(() => {})}
          className="min-h-[44px] items-center justify-center self-center px-inset active:opacity-60"
        >
          <Text className="font-strong text-[15px] leading-[20px] text-muted-foreground underline">Privacy Policy</Text>
        </Pressable>
      </Animated.View>
    </ScrollView>
  );
}
