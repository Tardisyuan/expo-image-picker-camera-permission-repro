import { CameraView, useCameraPermissions } from "expo-camera";
import { StatusBar } from "expo-status-bar";
import { useState } from "react";
import { Button, StyleSheet, Text, View } from "react-native";

// expo-image-picker is configured with `cameraPermission: false` (photo library only);
// expo-camera asks for the camera with its own message. Tap the button: on iOS the app
// crashes because NSCameraUsageDescription is missing from Info.plist.
export default function App() {
  const [permission, requestPermission] = useCameraPermissions();
  const [open, setOpen] = useState(false);

  if (open && permission?.granted) {
    return <CameraView style={StyleSheet.absoluteFill} facing="back" />;
  }
  return (
    <View style={styles.container}>
      <Text>expo-image-picker cameraPermission: false + expo-camera</Text>
      <Button
        title="Open the camera"
        onPress={async () => {
          const result = permission?.granted ? permission : await requestPermission();
          if (result.granted) setOpen(true);
        }}
      />
      <StatusBar style="auto" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: "center", justifyContent: "center", gap: 16 },
});
