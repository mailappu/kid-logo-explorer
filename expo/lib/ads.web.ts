import type * as AdsModule from "react-native-google-mobile-ads";

// The ads package cannot load in a browser: the banner slot stays empty there.
export const Ads: typeof AdsModule | null = null;

export function bannerUnitId(): string | null {
  return null;
}
