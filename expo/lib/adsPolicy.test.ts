import { describe, expect, test } from "bun:test";

import appConfig from "../app.json";
import { BLOCKED_AD_PERMISSIONS, CHILD_AD_REQUEST, CHILD_AD_RULES } from "./adsPolicy";

describe("ads in a children's app", () => {
  test("every request is tagged child-directed and under the age of consent", () => {
    expect(CHILD_AD_RULES.tagForChildDirectedTreatment).toBe(true);
    expect(CHILD_AD_RULES.tagForUnderAgeOfConsent).toBe(true);
  });

  test("ad content is capped at the G rating", () => {
    expect(CHILD_AD_RULES.maxAdContentRating).toBe("G");
  });

  test("only non-personalised ads are requested", () => {
    expect(CHILD_AD_REQUEST.requestNonPersonalizedAdsOnly).toBe(true);
  });

  test("the Android build removes the advertising ID permissions", () => {
    const blocked: string[] = appConfig.expo.android.blockedPermissions;
    expect(blocked).toContain("com.google.android.gms.permission.AD_ID");
    for (const permission of BLOCKED_AD_PERMISSIONS) expect(blocked).toContain(permission);
  });

  test("the app asks for no tracking permission on iPhone", () => {
    expect(JSON.stringify(appConfig)).not.toContain("expo-tracking-transparency");
    expect(JSON.stringify(appConfig)).not.toContain("NSUserTrackingUsageDescription");
  });
});
