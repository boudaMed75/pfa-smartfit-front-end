import { CameraView, useCameraPermissions } from "expo-camera";
import { View, Text, StyleSheet } from "react-native";
import { useEffect, useRef } from "react";

export default function PostureScreen() {
  const [permission, requestPermission] = useCameraPermissions();
  const cameraRef = useRef(null);

  useEffect(() => {
    requestPermission();
  }, []);

  if (!permission?.granted) {
    return <Text>Permission caméra requise</Text>;
  }

  return (
    <View style={styles.container}>
      <CameraView
        style={StyleSheet.absoluteFill}
        facing="front"
        ref={cameraRef}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 }
});