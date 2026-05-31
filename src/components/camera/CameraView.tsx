import React, { useEffect, useRef, useCallback } from 'react';
import { View, StyleSheet, Text } from 'react-native';
import {
  Camera,
  useCameraDevice,
  useCameraPermission,
} from 'react-native-vision-camera';
import type { CameraRef } from 'react-native-vision-camera';
import { useIsFocused } from '@react-navigation/native';
import { colors } from '../../app/theme/colors';
import { SystemModeManager } from '../../modes/SystemModeManager';

interface CameraViewProps {
  deviceProfile?: any;
  systemMode: SystemModeManager;
  isActive?: boolean;
  isScanning?: boolean;
  onFrame?: (buffer: ArrayBuffer, width: number, height: number) => void;
}

// How often to snapshot when isScanning=true (ms).
// 350ms ≈ ~2-3 fps for AI inference — enough for face matching.
const SNAPSHOT_INTERVAL_MS = 350;
// Snapshot at 128×128 to match BlazeFace's fixed input tensor size.
// FaceAligner crops and bilinear-resizes the face region to 112×112 for MobileFaceNet.
const SNAPSHOT_SIZE = 128;

export const CameraView: React.FC<CameraViewProps> = ({
  systemMode,
  isActive = true,
  isScanning = false,
  onFrame,
}) => {
  const { hasPermission, requestPermission } = useCameraPermission();
  const device = useCameraDevice('front');
  const isFocused = useIsFocused();
  const activeState = isActive && isFocused;

  const cameraRef = useRef<CameraRef>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const isCapturingRef = useRef(false);

  // ---------------------------------------------------------------------------
  // Snapshot capture: uses takeSnapshot() (CameraRef method → PreviewView)
  // which returns a react-native-nitro-image Image. We resize it to 128×128
  // and extract raw BGRA/ARGB pixel bytes — zero worklets required.
  // ---------------------------------------------------------------------------
  const captureFrame = useCallback(async () => {
    if (isCapturingRef.current) return;
    if (!cameraRef.current || !onFrame) return;

    isCapturingRef.current = true;
    try {
      // 1. Grab a preview snapshot (returns nitro Image)
      const image = await cameraRef.current.takeSnapshot();

      // 2. Resize to capture dimensions (GPU-accelerated)
      const small = image.resize(SNAPSHOT_SIZE, SNAPSHOT_SIZE);

      // 3. Extract raw BGRA pixel buffer
      const rawData = small.toRawPixelData();

      // 4. Send buffer + actual dimensions to AI pipeline
      onFrame(rawData.buffer, rawData.width ?? SNAPSHOT_SIZE, rawData.height ?? SNAPSHOT_SIZE);
    } catch {
      // Camera not ready or preview not started yet — silently ignore
    } finally {
      isCapturingRef.current = false;
    }
  }, [onFrame]);

  // Start/stop snapshot loop based on isScanning
  useEffect(() => {
    if (isScanning && activeState && onFrame) {
      intervalRef.current = setInterval(captureFrame, SNAPSHOT_INTERVAL_MS);
    } else {
      if (intervalRef.current !== null) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    }
    return () => {
      if (intervalRef.current !== null) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [isScanning, activeState, onFrame, captureFrame]);

  useEffect(() => {
    if (!hasPermission) {
      requestPermission();
    }
  }, [hasPermission, requestPermission]);

  if (!hasPermission) {
    return (
      <View style={styles.container}>
        <Text style={styles.text}>Camera permission required.</Text>
      </View>
    );
  }

  if (device == null) {
    return (
      <View style={styles.container}>
        <Text style={styles.text}>No front camera available.</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {activeState && (
        <Camera
          ref={cameraRef}
          style={StyleSheet.absoluteFill}
          device={device}
          isActive={activeState}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    justifyContent: 'center',
    alignItems: 'center',
  },
  text: {
    color: colors.textSecondary,
  },
});
