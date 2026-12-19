import { Image } from "expo-image";
import { useEffect, useState } from "react";
import { Pressable, View, type StyleProp, type ViewStyle } from "react-native";

import { Text } from "@/components/ui/Text";
import { logoUri } from "@/lib/logos";
import type { Logo } from "@/lib/quiz";
import { radius, useDepth } from "@/lib/theme";

type Props = {
  logo: Logo | undefined;
  /** Height of the plate in points. */
  height: number;
  /** Read out by screen readers; leave the name out while it is still a secret. */
  label: string;
  style?: StyleProp<ViewStyle>;
};

/** The white boarding plate every logo sits on. Retries a failed picture once, then offers a retry. */
export function LogoPlate({ logo, height, label, style }: Props) {
  const depth = useDepth();
  const [attempt, setAttempt] = useState(0);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setAttempt(0);
    setFailed(false);
  }, [logo?.id]);

  return (
    <View
      className="items-center justify-center bg-plate"
      style={[{ height, borderRadius: radius.hero, padding: 24 }, depth.plate, style]}
    >
      {!logo ? (
        <View className="h-2/3 w-2/3 rounded-card bg-muted" />
      ) : failed ? (
        <Pressable
          accessibilityRole="button"
          onPress={() => {
            setFailed(false);
            setAttempt((n) => n + 1);
          }}
          className="min-h-[44px] items-center justify-center rounded-control bg-secondary px-margin active:opacity-80"
        >
          <Text className="font-strong text-secondary-foreground">Retry logo</Text>
        </Pressable>
      ) : (
        <Image
          key={`${logo.id}:${attempt}`}
          source={{ uri: logoUri(logo, attempt) }}
          contentFit="contain"
          transition={150}
          cachePolicy="disk"
          priority="high"
          accessibilityLabel={label}
          style={{ width: "100%", height: "100%" }}
          onError={() => {
            if (attempt === 0) setAttempt(1);
            else setFailed(true);
          }}
        />
      )}
    </View>
  );
}
