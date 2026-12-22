import { Image } from "expo-image";
import { useLocalSearchParams } from "expo-router";
import { useEffect, useMemo, useState } from "react";
import { ScrollView, View } from "react-native";
import Animated, { ZoomIn } from "react-native-reanimated";

import { BigButton } from "@/components/app/BigButton";
import { LoadFailed } from "@/components/app/LoadState";
import { LogoPlate } from "@/components/app/LogoPlate";
import { Text } from "@/components/ui/Text";
import { tick } from "@/lib/haptics";
import { readable } from "@/lib/layout";
import { logoUri, useLogos } from "@/lib/logos";
import { shuffle } from "@/lib/quiz";
import { space } from "@/lib/theme";
import { hush, say } from "@/lib/voice";

export default function LearnScreen() {
  const { first } = useLocalSearchParams<{ first?: string }>();
  const { logos, status, retry } = useLogos();
  const [index, setIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);

  // A fresh random order each visit; the logo the child tapped on the first screen leads.
  const ids = logos.map((l) => l.id).join(",");
  const order = useMemo(() => {
    const mixed = shuffle(logos);
    const lead = first ? mixed.findIndex((l) => l.id === first) : -1;
    if (lead > 0) mixed.unshift(...mixed.splice(lead, 1));
    return mixed;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ids, first]);

  const count = order.length;
  const logo = count ? order[index % count] : undefined;

  // Keep the neighbours ready so Next and Previous show at once.
  useEffect(() => {
    if (count < 2) return;
    const near = [1, 2, -1].map((step) => order[(index + step + count) % count]).filter((l) => l !== undefined);
    void Image.prefetch(near.map((l) => logoUri(l)), "disk").catch(() => {});
  }, [index, order, count]);

  useEffect(() => hush, []);

  const sayName = (name: string) => say(name, { rate: 0.8, pitch: 1.2 });

  const move = (step: number) => {
    if (!count) return;
    tick();
    hush();
    setRevealed(false);
    setIndex((i) => (i + step + count) % count);
  };

  if (!logo && (status === "error" || status === "unavailable")) {
    return <LoadFailed unavailable={status === "unavailable"} onRetry={retry} />;
  }

  return (
    <View className="flex-1 bg-background">
      <ScrollView
        className="flex-1"
        contentContainerStyle={[readable, { flexGrow: 1, paddingHorizontal: space.margin, paddingTop: space.item, paddingBottom: space.inset }]}
      >
        <LogoPlate logo={logo} height={300} label={revealed && logo ? `${logo.name} logo` : "Airline logo"} />

        {/* Same pattern as Fun with Flags: once the name shows, the two buttons give way to Hear again. */}
        <View className="min-h-[164px] justify-center py-item">
          {revealed && logo ? (
            <Animated.View
              key={logo.id}
              entering={ZoomIn.springify().dampingRatio(0.8).duration(400)}
              className="items-center gap-item"
            >
              <Text
                accessibilityLiveRegion="polite"
                className="text-center font-display text-[34px] leading-[42px] text-primary"
              >
                {logo.name}
              </Text>
              <BigButton
                label="Hear again"
                tone="accent"
                icon="speaker.wave.2.fill"
                className="self-stretch"
                onPress={() => sayName(logo.name)}
              />
            </Animated.View>
          ) : (
            <View className="gap-item">
              <Text className="text-center font-strong text-[22px] leading-[28px] text-muted-foreground">
                {logo ? "Which airline is this?" : "Getting the logos ready"}
              </Text>
              <View className="flex-row gap-item">
                <BigButton
                  label="Reveal"
                  tone="quiet"
                  icon="eye.fill"
                  disabled={!logo}
                  className="flex-1"
                  onPress={() => {
                    tick();
                    setRevealed(true);
                  }}
                />
                <BigButton
                  label="Say it loud"
                  tone="accent"
                  icon="speaker.wave.2.fill"
                  disabled={!logo}
                  className="flex-1"
                  onPress={() => {
                    if (!logo) return;
                    tick();
                    setRevealed(true);
                    sayName(logo.name);
                  }}
                />
              </View>
            </View>
          )}
        </View>
      </ScrollView>

      <View className="flex-row gap-item px-margin pb-item pt-stack" style={readable}>
        <BigButton label="Previous" tone="quiet" disabled={count < 2} className="flex-1" onPress={() => move(-1)} />
        <BigButton label="Next" disabled={count < 2} className="flex-1" onPress={() => move(1)} />
      </View>
    </View>
  );
}
