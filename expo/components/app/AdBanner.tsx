import { useEffect, useState } from "react";
import { View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Ads, bannerUnitId } from "@/lib/ads";

const SLOT_HEIGHT = 60;

/** The app's one ad: a banner along the bottom of every screen, set up for a children's app. */
export function AdBanner() {
  const insets = useSafeAreaInsets();
  const [ready, setReady] = useState(false);
  const unitId = bannerUnitId();

  useEffect(() => {
    if (!Ads) return;
    let cancelled = false;
    const mobileAds = Ads.default();
    mobileAds
      .setRequestConfiguration({
        // A children's app: child-directed requests and only ads rated for everyone.
        tagForChildDirectedTreatment: true,
        tagForUnderAgeOfConsent: true,
        maxAdContentRating: Ads.MaxAdContentRating.G,
      })
      .then(() => mobileAds.initialize())
      .then(() => {
        if (!cancelled) setReady(true);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <View className="items-center bg-background" style={{ paddingBottom: insets.bottom }}>
      <View style={{ minHeight: SLOT_HEIGHT, alignSelf: "stretch", alignItems: "center", justifyContent: "center" }}>
        {Ads && ready && unitId ? (
          <Ads.BannerAd
            unitId={unitId}
            size={Ads.BannerAdSize.ANCHORED_ADAPTIVE_BANNER}
            requestOptions={{ requestNonPersonalizedAdsOnly: true }}
          />
        ) : null}
      </View>
    </View>
  );
}
