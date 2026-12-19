import type * as AdsModule from "react-native-google-mobile-ads";
import { Platform, TurboModuleRegistry } from "react-native";

// Ads exist only in the installed app; everywhere else the banner slot stays empty.
export const Ads: typeof AdsModule | null = TurboModuleRegistry?.get("RNGoogleMobileAdsModule") ? require("react-native-google-mobile-ads") : null;

// Google's test banner until the real AdMob banner ad unit ID is set here, per platform.
const BANNER_UNIT_IDS: { android: string | null; ios: string | null } = { android: null, ios: null };

export function bannerUnitId(): string | null {
  if (!Ads) return null;
  const own = Platform.OS === "android" ? BANNER_UNIT_IDS.android : Platform.OS === "ios" ? BANNER_UNIT_IDS.ios : null;
  return own ?? Ads.TestIds.ADAPTIVE_BANNER;
}
