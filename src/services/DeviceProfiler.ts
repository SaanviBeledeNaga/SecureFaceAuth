export type DeviceTier = 'low' | 'mid' | 'high';

export interface DeviceProfile {
  tier: DeviceTier;
  maxFps: number;
  cameraResolution: number; // e.g., 480, 720, 1080
  inferenceDelegate: 'cpu' | 'gpu' | 'coreml' | 'qnn';
  maxConcurrentModels: number;
  enableTextureAnalysis: boolean;
  enablePassiveLiveness: boolean;
}

export class DeviceProfiler {
  static async getProfile(): Promise<DeviceProfile> {
    // Pure JS high-performance profile fallback to bypass native react-native-device-info issues
    return {
      tier: 'high',
      maxFps: 30,
      cameraResolution: 1080,
      inferenceDelegate: 'gpu',
      maxConcurrentModels: 3,
      enableTextureAnalysis: true,
      enablePassiveLiveness: true,
    };
  }
}
