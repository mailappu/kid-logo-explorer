import type * as AdsModule from "react-native-google-mobile-ads";

import { CHILD_AD_REQUEST } from "./adsPolicy";

// The ads package cannot load in a browser: the banner slot stays empty there.
export const Ads: typeof AdsModule | null = null;

export function bannerUnitId(): string | null {
  return null;
}

export const adRequestOptions = CHILD_AD_REQUEST;

export function startAds(): Promise<boolean> {
  return Promise.resolve(false);
}
