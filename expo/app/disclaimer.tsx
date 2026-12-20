import * as Linking from "expo-linking";
import { Pressable, ScrollView } from "react-native";

import { Text } from "@/components/ui/Text";
import { space } from "@/lib/theme";

const EMAIL = "mailappu@gmail.com";
const PRIVACY_URL = "https://learnairlinelogos.lovable.app/privacy";

export default function DisclaimerScreen() {
  return (
    <ScrollView
      className="bg-background"
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={{ padding: space.margin, paddingBottom: space.group, gap: space.inset }}
    >
      <Text>
        All logos and images displayed on this app are the property of their respective owners. I am not affiliated with,
        endorsed by, or the owner of any of the logos shown. These images have been sourced from StickPNG.com and are used
        solely for educational and informational purposes. No copyright infringement is intended.
      </Text>
      <Text>For any feedback reach out to</Text>
      <Pressable
        accessibilityRole="link"
        onPress={() => void Linking.openURL(`mailto:${EMAIL}`).catch(() => {})}
        className="min-h-[44px] justify-center self-start active:opacity-60"
      >
        <Text className="font-strong text-primary underline">{EMAIL}</Text>
      </Pressable>
      <Pressable
        accessibilityRole="link"
        onPress={() => void Linking.openURL(PRIVACY_URL).catch(() => {})}
        className="min-h-[44px] justify-center self-start active:opacity-60"
      >
        <Text className="font-strong text-primary underline">Privacy Policy</Text>
      </Pressable>
    </ScrollView>
  );
}
