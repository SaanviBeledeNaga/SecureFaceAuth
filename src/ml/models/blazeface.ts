import { ModelManager } from './ModelManager';

export interface BoundingBox {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface Keypoint {
  x: number;
  y: number;
}

export interface DetectionResult {
  box: BoundingBox;
  keypoints: Keypoint[];
  confidence: number;
}

export class BlazeFace {
  static async detectFaces(frame: any): Promise<DetectionResult[]> {
    const model = ModelManager.getBlazeFace();
    if (!model) {
      throw new Error('BlazeFace model is not loaded. Make sure loadModels has completed successfully.');
    }

    // ── 1. Extract raw BGRA bytes + frame dimensions ──────────────────────────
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
      return [];
    }

    // ── 2. Convert BGRA uint8 → float32 RGB [-1, 1] for BlazeFace ────────────
    // BlazeFace model input: float32 [1, frameH, frameW, 3], values in [-1, 1]
    const src = new Uint8Array(srcBuffer);
    const float32Input = new Float32Array(frameW * frameH * 3);
    for (let i = 0; i < frameW * frameH; i++) {
      // BGRA layout: byte[0]=B, byte[1]=G, byte[2]=R, byte[3]=A
      float32Input[i * 3 + 0] = src[i * 4 + 2] / 127.5 - 1.0; // R
      float32Input[i * 3 + 1] = src[i * 4 + 1] / 127.5 - 1.0; // G
      float32Input[i * 3 + 2] = src[i * 4 + 0] / 127.5 - 1.0; // B
    }

    // ── 3. Run TFLite inference ───────────────────────────────────────────────
    const outputs = await model.run([float32Input.buffer]);

    // BlazeFace outputs: regressors (boxes+keypoints) and classifications (scores)
    const regressors = new Float32Array(outputs[0]);
    const scores = new Float32Array(outputs[1]);

    // ── 4. Decode the best anchor ─────────────────────────────────────────────
    const results: DetectionResult[] = [];
    let bestIdx = -1;
    let bestScore = 0.5; // 50% confidence threshold

    for (let i = 0; i < scores.length; i++) {
      if (scores[i] > bestScore) {
        bestScore = scores[i];
        bestIdx = i;
      }
    }

    if (bestIdx !== -1) {
      // Decode anchor regression details using actual frame dimensions
      const offset = bestIdx * 16;
      const cx = regressors[offset]     * frameW + frameW / 2;
      const cy = regressors[offset + 1] * frameH + frameH / 2;
      const w  = regressors[offset + 2] * frameW;
      const h  = regressors[offset + 3] * frameH;

      results.push({
        box: {
          x: Math.max(0, cx - w / 2),
          y: Math.max(0, cy - h / 2),
          width:  Math.min(frameW, w),
          height: Math.min(frameH, h),
        },
        keypoints: [
          { x: regressors[offset + 4] * frameW + frameW / 2, y: regressors[offset + 5] * frameH + frameH / 2 }, // Left Eye
          { x: regressors[offset + 6] * frameW + frameW / 2, y: regressors[offset + 7] * frameH + frameH / 2 }, // Right Eye
        ],
        confidence: bestScore,
      });
    }

    return results;
  }
}

