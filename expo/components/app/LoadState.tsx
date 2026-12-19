import { View } from "react-native";

import { Text } from "@/components/ui/Text";

import { BigButton } from "./BigButton";

/** What a screen shows when the logos could not be fetched and none are saved on the phone. */
export function LoadFailed({ unavailable, onRetry }: { unavailable: boolean; onRetry: () => void }) {
  return (
    <View className="flex-1 items-center justify-center gap-inset px-margin">
      <Text variant="title" className="text-center">
        {unavailable ? "Logos can't be reached here" : "Couldn't load the logos"}
      </Text>
      <Text className="text-center text-muted-foreground">
        {unavailable ? "The backend is unavailable in this preview." : "Check the internet connection and try again."}
      </Text>
      {unavailable ? null : <BigButton label="Try again" icon="arrow.clockwise" onPress={onRetry} className="self-stretch" />}
    </View>
  );
}
