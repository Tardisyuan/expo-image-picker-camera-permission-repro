# expo-image-picker `cameraPermission: false` removes expo-camera's camera permission

Minimal reproduction for an Expo issue. Blank `create-expo-app` (SDK 58, `blank-typescript`) plus two packages:

- `expo-image-picker` ~58.0.10, configured with `cameraPermission: false` (the app only picks from the photo library)
- `expo-camera` ~58.0.14, configured with `cameraPermission: "Scan QR codes."`

See `app.json` for the plugin config and `App.tsx` for a single "Open the camera" button.

## Steps

```bash
npm install
npx expo prebuild --clean --no-install
grep -A1 NSCameraUsageDescription ios/*/Info.plist
grep CAMERA android/app/src/main/AndroidManifest.xml
```

## Result

| | Expected | Actual |
|---|---|---|
| iOS `Info.plist` | `NSCameraUsageDescription` = "Scan QR codes." | key missing |
| Android manifest | `<uses-permission android:name="android.permission.CAMERA"/>` | `<uses-permission android:name="android.permission.CAMERA" tools:node="remove"/>` |

On iOS, tapping "Open the camera" then crashes the app: *"This app has crashed because it attempted to access privacy-sensitive data without a usage description. The app's Info.plist must contain an NSCameraUsageDescription key…"* (seen on an iPhone 17 simulator with SDK 57 in our own app).

## Control

Remove `"cameraPermission": false` from the `expo-image-picker` entry and run prebuild again. `NSCameraUsageDescription` comes back as "Scan QR codes.", and the manifest has a plain `android.permission.CAMERA`.

## Why

- iOS: `IOSConfig.Permissions.createPermissionsPlugin` → `applyPermissions` deletes the key when the value is `false` (`@expo/config-plugins/build/ios/Permissions.js`).
- Android: `withImagePicker` calls `withBlockedPermissions(['android.permission.CAMERA'])` when `cameraPermission === false`, which blocks it for every package.

The `expo-image-picker` docs only say `false` blocks `CAMERA` on Android.
