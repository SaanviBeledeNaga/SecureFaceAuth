import { Keypoint, BoundingBox } from '../models/blazeface';

// MobileFaceNet input: 112×112 RGB float32 normalized to [-1, 1]
const MODEL_SIZE = 112;

export class FaceAligner {
  /**
   * Crops the face bounding box from a raw BGRA frame, resizes it to 112×112,
   * and returns a Float32Array with RGB values normalized to [-1, 1].
   *
   * @param frameData - { buffer: ArrayBuffer, width: number, height: number }
   *                    OR an ArrayBuffer of BGRA pixels (assumed square, derived from snapshot)
   * @param box       - Detected face bounding box in pixel coordinates
   */
  static alignFace(
    frameData: any,
    box?: BoundingBox | null,
  ): ArrayBuffer {
    // ── 1. Extract raw BGRA bytes ─────────────────────────────────────────────
    let srcBuffer: ArrayBuffer;
    let srcW: number;
    let srcH: number;

    if (frameData instanceof ArrayBuffer) {
      srcBuffer = frameData;
      // Assume square image from MODEL_INPUT_SIZE snapshot (128×128 BGRA)
      const side = Math.round(Math.sqrt(srcBuffer.byteLength / 4));
      srcW = side;
      srcH = side;
    } else if (frameData && frameData.buffer instanceof ArrayBuffer) {
      srcBuffer = frameData.buffer;
      srcW = frameData.width ?? Math.round(Math.sqrt(srcBuffer.byteLength / 4));
      srcH = frameData.height ?? srcW;
    } else {
      // Can't process — return a zero tensor so model output is still deterministic
      return new Float32Array(MODEL_SIZE * MODEL_SIZE * 3).buffer;
    }

    const src = new Uint8Array(srcBuffer);

    // ── 2. Determine crop region ──────────────────────────────────────────────
    let cropX: number;
    let cropY: number;
    let cropW: number;
    let cropH: number;

    if (box && box.width > 4 && box.height > 4) {
      // Add 20% padding around the detected face for better embedding quality
      const pad = 0.20;
      cropX = Math.max(0, Math.floor(box.x - box.width * pad));
      cropY = Math.max(0, Math.floor(box.y - box.height * pad));
      const rawR = Math.min(srcW, Math.ceil(box.x + box.width * (1 + pad)));
      const rawB = Math.min(srcH, Math.ceil(box.y + box.height * (1 + pad)));
      cropW = rawR - cropX;
      cropH = rawB - cropY;
    } else {
      // No detection: use the full frame as the crop
      cropX = 0;
      cropY = 0;
      cropW = srcW;
      cropH = srcH;
    }

    // ── 3. Bilinear resize crop → 112×112 + BGRA→RGB float32 [-1,1] ──────────
    const out = new Float32Array(MODEL_SIZE * MODEL_SIZE * 3);
    const scaleX = cropW / MODEL_SIZE;
    const scaleY = cropH / MODEL_SIZE;

    for (let dy = 0; dy < MODEL_SIZE; dy++) {
      for (let dx = 0; dx < MODEL_SIZE; dx++) {
        // Map destination pixel back to source crop coordinates
        const sx = cropX + (dx + 0.5) * scaleX - 0.5;
        const sy = cropY + (dy + 0.5) * scaleY - 0.5;

        const x0 = Math.max(0, Math.min(srcW - 1, Math.floor(sx)));
        const y0 = Math.max(0, Math.min(srcH - 1, Math.floor(sy)));
        const x1 = Math.min(srcW - 1, x0 + 1);
        const y1 = Math.min(srcH - 1, y0 + 1);

        const fx = sx - x0;
        const fy = sy - y0;

        // Bilinear interpolation for R, G, B (BGRA layout: B=0, G=1, R=2, A=3)
        for (let c = 0; c < 3; c++) {
          const bgraC = c === 0 ? 2 : c === 1 ? 1 : 0; // RGB→BGRA channel mapping
          const p00 = src[(y0 * srcW + x0) * 4 + bgraC];
          const p10 = src[(y0 * srcW + x1) * 4 + bgraC];
          const p01 = src[(y1 * srcW + x0) * 4 + bgraC];
          const p11 = src[(y1 * srcW + x1) * 4 + bgraC];

          const interpolated =
            p00 * (1 - fx) * (1 - fy) +
            p10 * fx * (1 - fy) +
            p01 * (1 - fx) * fy +
            p11 * fx * fy;

          // Normalize uint8 [0,255] → float32 [-1, 1]
          out[(dy * MODEL_SIZE + dx) * 3 + c] = interpolated / 127.5 - 1.0;
        }
      }
    }

    return out.buffer;
  }
}
