import { useEffect, useState } from "react";
import { View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Ads, adRequestOptions, bannerUnitId, startAds } from "@/lib/ads";

const SLOT_HEIGHT = 60;

/** The app's one ad: a banner along the bottom of every screen, set up for a children's app. */
export function AdBanner() {
  const insets = useSafeAreaInsets();
  const [ready, setReady] = useState(false);
  const unitId = bannerUnitId();

  useEffect(() => {
    let cancelled = false;
    // The children's ad settings go in before the SDK starts; the banner asks for an ad only after that.
    void startAds().then((ok) => {
      if (ok && !cancelled) setReady(true);
    });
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
            requestOptions={adRequestOptions}
          />
        ) : null}
      </View>
    </View>
  );
}
