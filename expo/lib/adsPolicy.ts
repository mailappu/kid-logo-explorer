// The app is for children under 13 (Google Play Families Policy, COPPA). Every ad setting that rule fixes lives here.

/** Applied to the ads SDK before it starts, so no ad is ever requested without it. */
export const CHILD_AD_RULES = {
  tagForChildDirectedTreatment: true,
  tagForUnderAgeOfConsent: true,
  maxAdContentRating: "G",
} as const;

/** Sent with every single ad request: never a personalised ad. */
export const CHILD_AD_REQUEST = { requestNonPersonalizedAdsOnly: true } as const;

/** Android permissions the ads SDK brings in that the app removes, so it cannot read the advertising ID. */
export const BLOCKED_AD_PERMISSIONS = [
  "com.google.android.gms.permission.AD_ID",
  "android.permission.ACCESS_ADSERVICES_AD_ID",
  "android.permission.ACCESS_ADSERVICES_ATTRIBUTION",
  "android.permission.ACCESS_ADSERVICES_TOPICS",
] as const;
