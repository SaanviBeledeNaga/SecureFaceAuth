import { ModelManager } from './ModelManager';

export interface Landmark3D {
  x: number;
  y: number;
  z: number;
}

export class FaceMesh {
  static async extractLandmarks(frame: any): Promise<Landmark3D[]> {
    const model = ModelManager.getFaceMesh();
    if (!model) {
      throw new Error('FaceMesh model is not loaded. Make sure loadModels has completed successfully.');
    }

    let srcBuffer: ArrayBuffer;
    let frameW: number;
    let frameH: number;

    if (frame instanceof ArrayBuffer) {
      srcBuffer = frame;
      const side = Math.round(Math.sqrt(srcBuffer.byteLength / 4));
      frameW = side;
      frameH = side;
    } else if (frame && frame.buffer instanceof ArrayBuffer) {
      srcBuffer = frame.buffer;
      frameW = frame.width ?? Math.round(Math.sqrt(srcBuffer.byteLength / 4));
      frameH = frame.height ?? frameW;
    } else {
      throw new Error('FaceMesh: Invalid frame format.');
    }

    const src = new Uint8Array(srcBuffer);
    
    // FaceMesh model expects 192x192 float32 RGB input
    const targetSize = 192;
    const float32Input = new Float32Array(targetSize * targetSize * 3);
    
    // Nearest neighbor resize + conversion to float32 [-1, 1]
    const scaleX = frameW / targetSize;
    const scaleY = frameH / targetSize;

    for (let y = 0; y < targetSize; y++) {
      for (let x = 0; x < targetSize; x++) {
        const srcX = Math.min(Math.floor(x * scaleX), frameW - 1);
        const srcY = Math.min(Math.floor(y * scaleY), frameH - 1);
        
        const srcIdx = (srcY * frameW + srcX) * 4;
        const dstIdx = (y * targetSize + x) * 3;
        
        // BGRA to RGB, normalized to [-1, 1]
        float32Input[dstIdx]     = src[srcIdx + 2] / 127.5 - 1.0; // R
        float32Input[dstIdx + 1] = src[srcIdx + 1] / 127.5 - 1.0; // G
        float32Input[dstIdx + 2] = src[srcIdx + 0] / 127.5 - 1.0; // B
      }
    }

    // Execute actual native TFLite FaceMesh model
    const outputs = await model.run([float32Input.buffer]);
    
    // FaceMesh outputs 468 coordinates containing (x,y,z) triplets [1, 1404]
    const rawLandmarks = new Float32Array(outputs[0]);
    const landmarks: Landmark3D[] = [];
    
    for (let i = 0; i < 468; i++) {
      const idx = i * 3;
      if (idx + 2 < rawLandmarks.length) {
        // FaceMesh outputs x/y in pixel space [0, 192]. Normalize to [0, 1]
        // so that EAR thresholds and head-yaw math work in a coordinate-invariant way.
        landmarks.push({
          x: rawLandmarks[idx]     / targetSize,
          y: rawLandmarks[idx + 1] / targetSize,
          z: rawLandmarks[idx + 2], // z is unreliable on 2D cameras; kept raw but unused
        });
      } else {
        landmarks.push({ x: 0, y: 0, z: 0 });
      }
    }
    
    return landmarks;
  }

  static estimateOrientation(landmarks: Landmark3D[]) {
    // Estimate actual pitch, yaw, and roll based on landmark coordinates
    if (landmarks.length > 454) {
      const nose = landmarks[1];
      const chin = landmarks[152];
      const left = landmarks[234];
      const right = landmarks[454];
      
      const yaw = (right.z - left.z) / 10;
      const pitch = (nose.y - chin.y) / 10 - 2.0;
      const roll = (right.y - left.y) / 10;
      
      return { pitch, yaw, roll };
    }
    return { pitch: 0, yaw: 0, roll: 0 };
  }
}
