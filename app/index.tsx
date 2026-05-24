import { View, Text, Button } from "react-native";
import { router } from "expo-router";

export default function Home() {
  return (
    <View style={{ flex:1, justifyContent:"center", alignItems:"center" }}>
      <Text style={{ fontSize:22 }}>SmartFit AI</Text>

      <Button
        title="Commencer"
        onPress={() => router.push("/exercises")}
      />
    </View>
  );
}
