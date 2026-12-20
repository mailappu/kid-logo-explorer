import type * as AdsModule from "react-native-google-mobile-ads";
import { Platform, TurboModuleRegistry } from "react-native";

import { CHILD_AD_REQUEST, CHILD_AD_RULES } from "./adsPolicy";

// Ads exist only in the installed app; everywhere else the banner slot stays empty.
export const Ads: typeof AdsModule | null = TurboModuleRegistry?.get("RNGoogleMobileAdsModule") ? require("react-native-google-mobile-ads") : null;

// Google's test banner until the real AdMob banner ad unit ID is set here, per platform.
const BANNER_UNIT_IDS: { android: string | null; ios: string | null } = { android: null, ios: null };

export function bannerUnitId(): string | null {
  if (!Ads) return null;
  const own = Platform.OS === "android" ? BANNER_UNIT_IDS.android : Platform.OS === "ios" ? BANNER_UNIT_IDS.ios : null;
  return own ?? Ads.TestIds.ADAPTIVE_BANNER;
}

/** Passed to every ad the app shows. */
export const adRequestOptions = CHILD_AD_REQUEST;

let started: Promise<boolean> | null = null;

/**
 * Starts the ads SDK once. The children's settings are applied first and the SDK starts only after they are in,
 * so no ad request can leave without them. Resolves false, and no ad is shown, when that fails.
 */
export function startAds(): Promise<boolean> {
  if (!Ads) return Promise.resolve(false);
  const ads = Ads;
  started ??= (async () => {
    try {
      const mobileAds = ads.default();
      await mobileAds.setRequestConfiguration({
        tagForChildDirectedTreatment: CHILD_AD_RULES.tagForChildDirectedTreatment,
        tagForUnderAgeOfConsent: CHILD_AD_RULES.tagForUnderAgeOfConsent,
        maxAdContentRating: ads.MaxAdContentRating[CHILD_AD_RULES.maxAdContentRating],
      });
      await mobileAds.initialize();
      return true;
    } catch {
      return false;
    }
  })();
  return started;
}
