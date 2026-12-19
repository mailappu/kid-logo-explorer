import { SymbolView } from "expo-symbols";
import type { SFSymbol } from "expo-symbols";
import { Pressable, View } from "react-native";

import { Text } from "@/components/ui/Text";
import { symbolProps } from "@/lib/symbols";
import { useDepth, useThemeColors } from "@/lib/theme";
import { cn } from "@/lib/utils";

type Tone = "primary" | "accent" | "success" | "destructive" | "quiet";

const fills: Record<Tone, string> = {
  primary: "bg-primary",
  accent: "bg-accent",
  success: "bg-success",
  destructive: "bg-destructive",
  quiet: "bg-card",
};
const labels: Record<Tone, string> = {
  primary: "text-primary-foreground",
  accent: "text-accent-foreground",
  success: "text-success-foreground",
  destructive: "text-destructive-foreground",
  quiet: "text-foreground",
};

type Props = {
  label: string;
  onPress: () => void;
  tone?: Tone;
  icon?: SFSymbol;
  disabled?: boolean;
  /** Greyed when disabled; off for answer buttons that keep their colour after the answer. */
  dimWhenDisabled?: boolean;
  size?: "regular" | "large";
  className?: string;
  accessibilityLabel?: string;
};

/** The app's big, round, picture-book button. */
export function BigButton({
  label,
  onPress,
  tone = "primary",
  icon,
  disabled,
  dimWhenDisabled = true,
  size = "regular",
  className,
  accessibilityLabel,
}: Props) {
  const c = useThemeColors();
  const depth = useDepth();
  const iconColor = {
    primary: c.primaryForeground,
    accent: c.accentForeground,
    success: c.successForeground,
    destructive: c.destructiveForeground,
    quiet: c.foreground,
  }[tone];
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={{ disabled: Boolean(disabled) }}
      disabled={disabled}
      onPress={onPress}
      style={disabled ? undefined : depth.button}
      className={cn(
        "flex-row items-center justify-center gap-stack rounded-control px-inset active:opacity-80",
        size === "large" ? "min-h-[72px]" : "min-h-[60px]",
        fills[tone],
        disabled && dimWhenDisabled ? "opacity-50" : "",
        className,
      )}
    >
      {icon ? (
        <View>
          <SymbolView {...symbolProps(icon)} size={size === "large" ? 30 : 24} tintColor={iconColor} />
        </View>
      ) : null}
      <Text
        className={cn(
          "shrink text-center font-display",
          size === "large" ? "text-[28px] leading-[36px]" : "text-[22px] leading-[30px]",
          labels[tone],
        )}
      >
        {label}
      </Text>
    </Pressable>
  );
}
