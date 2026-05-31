// Fixed quality threshold — permissive enough for field/demo conditions.
// Blur is weighted most heavily as it most strongly degrades embedding quality.
const QUALITY_THRESHOLD = 0.45;

export interface QualityResult {
  passed: boolean;
  score: number;
  reason?: string;
}

export class FaceQualityGate {
  evaluateQuality(frame: any, faceDetection: any): QualityResult {
    // Evaluate 5 dimensions: blur, brightness, occlusion, angle, distance
    const blurScore = this.evaluateBlur(frame);
    const brightnessScore = this.evaluateBrightness(frame);
    const occlusionScore = this.evaluateOcclusion(faceDetection);
    const angleScore = this.evaluateAngle(faceDetection);
    const distanceScore = this.evaluateDistance(faceDetection);

    // Weighted average
    const compositeScore = (blurScore * 0.3) +
                           (brightnessScore * 0.2) +
                           (occlusionScore * 0.2) +
                           (angleScore * 0.15) +
                           (distanceScore * 0.15);

    if (compositeScore < QUALITY_THRESHOLD) {
      return {
        passed: false,
        score: compositeScore,
        reason: this.getRejectionReason(blurScore, brightnessScore, occlusionScore, angleScore, distanceScore)
      };
    }

    return { passed: true, score: compositeScore };
  }

  private evaluateBlur(frameData: any): number {
    if (!frameData?.buffer) return 0.8;
    const bytes = new Uint8Array(frameData.buffer);
    const width = frameData.width || 128;
    const height = frameData.height || 128;
    
    const stepX = Math.max(1, Math.floor(width / 64));
    const stepY = Math.max(1, Math.floor(height / 64));
    const laplacian = [0, 1, 0, 1, -4, 1, 0, 1, 0];
    let sumEdges = 0;
    let sumEdgesSq = 0;
    let validPixels = 0;

    for (let y = stepY; y < height - stepY; y += stepY) {
      for (let x = stepX; x < width - stepX; x += stepX) {
        let edgeValue = 0;
        let lIdx = 0;
        for (let dy = -1; dy <= 1; dy++) {
          for (let dx = -1; dx <= 1; dx++) {
            const py = y + (dy * stepY);
            const px = x + (dx * stepX);
            const idx = (py * width + px) * 4;
            const gray = 0.299 * bytes[idx] + 0.587 * bytes[idx+1] + 0.114 * bytes[idx+2];
            edgeValue += gray * laplacian[lIdx++];
          }
        }
        sumEdges += edgeValue;
        sumEdgesSq += (edgeValue * edgeValue);
        validPixels++;
      }
    }
    
    if (validPixels === 0) return 0.8;
    const mean = sumEdges / validPixels;
    const variance = (sumEdgesSq / validPixels) - (mean * mean);
    return Math.min(1.0, variance / 200.0);
  }

  private evaluateBrightness(frameData: any): number {
    if (!frameData?.buffer) return 0.7;
    const bytes = new Uint8Array(frameData.buffer);
    let totalLuminance = 0;
    let samples = 0;
    
    for (let i = 0; i < bytes.length; i += 16) {
      const r = bytes[i];
      const g = bytes[i + 1];
      const b = bytes[i + 2];
      const luminance = 0.299 * r + 0.587 * g + 0.114 * b;
      totalLuminance += luminance;
      samples++;
    }
    
    if (samples === 0) return 0.7;
    const avgLuminance = totalLuminance / samples;
    return Math.min(1.0, avgLuminance / 128.0);
  }

  private evaluateOcclusion(detection: any): number {
    return detection?.score || 0.9;
  }

  private evaluateAngle(detection: any): number {
    return 0.85; // Handled by 3D head yaw in authentication pipeline
  }

  private evaluateDistance(detection: any): number {
    return 0.9; // Assume valid distance for now
  }

  private getRejectionReason(blur: number, bright: number, occ: number, ang: number, dist: number): string {
    if (blur < 0.5) return 'Image is too blurry. Please hold still.';
    if (bright < 0.4) return 'Poor lighting. Find a better lit area.';
    if (occ < 0.6) return 'Face is partially covered. Remove obstacles.';
    if (ang < 0.6) return 'Please look straight at the camera.';
    if (dist < 0.5) return 'Move closer to the camera.';
    return 'Face quality is too low for authentication.';
  }
}

export const faceQualityGate = new FaceQualityGate();
