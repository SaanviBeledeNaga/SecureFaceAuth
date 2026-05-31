import { Platform } from 'react-native';
import { loadTensorflowModel, TensorflowModelDelegate } from 'react-native-fast-tflite';
import { DeviceProfile } from '../../services/DeviceProfiler';
import { SystemModeManager } from '../../modes/SystemModeManager';

export class ModelManager {
  private static blazefaceModel: any = null;
  private static faceMeshModel: any = null;
  private static mobileFaceNetModel: any = null;

  static async loadModels(profile: DeviceProfile, modeManager: SystemModeManager) {
    try {
      console.log(`[ModelManager] Loading actual TFLite models with delegate: ${profile.inferenceDelegate}`);
      
      // Map the profile delegate to the correct react-native-fast-tflite delegate
      let delegate: TensorflowModelDelegate = 'nnapi';
      if (profile.inferenceDelegate === 'gpu') {
        delegate = Platform.OS === 'ios' ? 'metal' : 'android-gpu';
      } else if (profile.inferenceDelegate === 'coreml') {
        delegate = 'core-ml';
      }
      
      const delegatesArray: TensorflowModelDelegate[] = [delegate];
      
      // Load actual TFLite models using high-performance require() bundling
      this.blazefaceModel = await loadTensorflowModel(require('../../assets/models/blazeface.tflite'), delegatesArray);
      this.faceMeshModel = await loadTensorflowModel(require('../../assets/models/facemesh.tflite'), delegatesArray);
      this.mobileFaceNetModel = await loadTensorflowModel(require('../../assets/models/mobilefacenet.tflite'), delegatesArray);
      
      console.log('[ModelManager] Actual TFLite models loaded and warmed up successfully.');
    } catch (e) {
      console.error('[ModelManager] Failed to load actual TFLite models:', e);
      throw e;
    }
  }

  static getBlazeFace() {
    return this.blazefaceModel;
  }

  static getFaceMesh() {
    return this.faceMeshModel;
  }

  static getMobileFaceNet() {
    return this.mobileFaceNetModel;
  }
}
