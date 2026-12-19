import { DarkTheme, DefaultTheme, type Theme } from "expo-router";
import { colorScheme, useColorScheme } from "nativewind";
import { type ColorValue, DynamicColorIOS, Platform, StyleSheet } from "react-native";

export { innerRadius, radius } from "./radius";

// Spacing steps in pt; the same names as the Tailwind spacing tokens.
export const space = { inline: 4, stack: 8, item: 12, inset: 16, margin: 20, group: 32, pause: 48, hero: 96 } as const;

// One device pixel: the width of every separator line (`border-hairline`, `h-hairline` in classes).
export const hairline = StyleSheet.hairlineWidth;

// This app's idea: a clear day at the airport, every logo on its own white boarding plate, lifting off.
// Hex mirror of the RGB channels in global.css — change a token in both places.
export const palette = {
  light: {
    background: "#d9eeff",
    foreground: "#0b2545",
    card: "#ffffff",
    cardForeground: "#0b2545",
    primary: "#0b6bcb",
    primaryForeground: "#ffffff",
    secondary: "#c3e0fa",
    secondaryForeground: "#0b2545",
    muted: "#c9e2f8",
    mutedForeground: "#3d5673",
    accent: "#ffc62e",
    accentForeground: "#2b1d00",
    success: "#1a7f45",
    successForeground: "#ffffff",
    plate: "#ffffff",
    plateForeground: "#0b2545",
    destructive: "#c81e3a",
    destructiveForeground: "#ffffff",
    border: "#b5d3ee",
    input: "#c9e2f8",
  },
  dark: {
    background: "#0a1b33",
    foreground: "#eaf4ff",
    card: "#132b4d",
    cardForeground: "#eaf4ff",
    primary: "#6db8ff",
    primaryForeground: "#06203d",
    secondary: "#1b3a63",
    secondaryForeground: "#eaf4ff",
    muted: "#1b3a63",
    mutedForeground: "#a9c3de",
    accent: "#ffc62e",
    accentForeground: "#2b1d00",
    success: "#4cc983",
    successForeground: "#04220f",
    plate: "#f2f7fc",
    plateForeground: "#0b2545",
    destructive: "#ff6b7d",
    destructiveForeground: "#33000a",
    border: "#24456f",
    input: "#1b3a63",
  },
} as const;

export type ColorScheme = keyof typeof palette;
export type ThemeColors = (typeof palette)[ColorScheme];

// NativeWind's store is what `dark:` utilities read, so hook colors and utilities cannot disagree.
export function useAppColorScheme(): ColorScheme {
  return useColorScheme().colorScheme === "dark" ? "dark" : "light";
}

export function useThemeColors(): ThemeColors {
  return palette[useAppColorScheme()];
}

/**
 * A color with a light and a dark value, for style props on every platform (`DynamicColorIOS` throws on Android).
 *
 * iOS swaps it natively when the appearance changes. Android and web return the value for the scheme at the time
 * of the call, so call it while rendering a component that re-renders on a scheme change (one using `useThemeColors`).
 */
export function dynamicColor(light: string, dark: string): ColorValue {
  if (Platform.OS === "ios") return DynamicColorIOS({ light, dark });
  return colorScheme.get() === "dark" ? dark : light;
}

function navigationTheme(scheme: ColorScheme, base: Theme): Theme {
  const colors = palette[scheme];
  return {
    ...base,
    colors: {
      primary: colors.primary,
      background: colors.background,
      card: colors.card,
      text: colors.foreground,
      border: colors.border,
      notification: colors.destructive,
    },
  };
}

export const navigationThemes: Record<ColorScheme, Theme> = {
  light: navigationTheme("light", DefaultTheme),
  dark: navigationTheme("dark", DarkTheme),
};

// Depth under the logo plate and the big buttons: a close, soft shadow of the ink; none in the dark.
export function useDepth() {
  const scheme = useAppColorScheme();
  return scheme === "dark"
    ? { plate: { borderWidth: hairline, borderColor: "rgba(255,255,255,0.1)" }, button: {} }
    : {
        plate: { boxShadow: "0 1px 2px rgba(11,37,69,0.08), 0 10px 24px rgba(11,37,69,0.12)" },
        button: { boxShadow: "0 2px 0 rgba(11,37,69,0.14), 0 6px 14px rgba(11,37,69,0.10)" },
      };
}

// Baloo 2, loaded in app/_layout.tsx; classes font-display / font-strong / font-body map to these.
export const fonts = { display: "Baloo2_800ExtraBold", strong: "Baloo2_700Bold", body: "Baloo2_600SemiBold" } as const;
