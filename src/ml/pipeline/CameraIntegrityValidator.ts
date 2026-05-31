export class CameraIntegrityValidator {
  private frameCount = 0;
  private lastHash = '';
  private repeatCount = 0;
  private lastTimestamp = 0;

  validateFrame(frameData: any, timestamp: number): boolean {
    this.frameCount++;
    
    // Run periodically (every 30 frames) to minimize overhead
    if (this.frameCount % 30 !== 0) {
      return true;
    }

    // 1. Timestamp consistency
    if (this.lastTimestamp > 0 && timestamp <= this.lastTimestamp) {
      console.warn('[CameraIntegrityValidator] Irregular timestamp detected');
      return false; // Possible replay or injected feed
    }
    this.lastTimestamp = timestamp;

    // 2. Frame entropy analysis
    const entropy = this.calculateShannonEntropy(frameData);
    if (entropy < 6.0 || entropy > 7.9) {
      console.warn(`[CameraIntegrityValidator] Abnormal entropy detected: ${entropy}`);
      return false;
    }

    // 3. Repeated frame detection (perceptual hash)
    const currentHash = this.perceptualHash(frameData);
    if (currentHash === this.lastHash) {
      this.repeatCount++;
      if (this.repeatCount > 3) {
        console.warn('[CameraIntegrityValidator] Stuck/Looped feed detected');
        return false;
      }
    } else {
      this.repeatCount = 0;
    }
    this.lastHash = currentHash;

    return true; // Frame is considered authentic
  }

  private calculateShannonEntropy(frameData: any): number {
    if (!frameData?.buffer) return 7.0;
    const bytes = new Uint8Array(frameData.buffer);
    const histogram = new Array(256).fill(0);
    let totalSamples = 0;

    for (let i = 0; i < bytes.length; i += 64) {
      const r = bytes[i];
      const g = bytes[i + 1];
      const b = bytes[i + 2];
      const gray = Math.floor(0.299 * r + 0.587 * g + 0.114 * b);
      histogram[gray]++;
      totalSamples++;
    }

    if (totalSamples === 0) return 7.0;

    let entropy = 0;
    for (let i = 0; i < 256; i++) {
      if (histogram[i] > 0) {
        const p = histogram[i] / totalSamples;
        entropy -= p * Math.log2(p);
      }
    }
    return entropy;
  }

  private perceptualHash(frameData: any): string {
    if (!frameData?.buffer) return 'hash_' + Date.now();
    const bytes = new Uint8Array(frameData.buffer);
    const width = frameData.width || 128;
    const height = frameData.height || 128;
    
    const stepX = Math.max(1, Math.floor(width / 8));
    const stepY = Math.max(1, Math.floor(height / 8));
    let sum = 0;
    const pixels = new Array(64).fill(0);
    
    for (let y = 0; y < 8; y++) {
      for (let x = 0; x < 8; x++) {
        const py = Math.min(y * stepY, height - 1);
        const px = Math.min(x * stepX, width - 1);
        const idx = (py * width + px) * 4;
        
        const gray = 0.299 * bytes[idx] + 0.587 * bytes[idx+1] + 0.114 * bytes[idx+2];
        pixels[y * 8 + x] = gray;
        sum += gray;
      }
    }
    
    const avg = sum / 64;
    let hash = '';
    for (let i = 0; i < 64; i++) {
      hash += (pixels[i] > avg) ? '1' : '0';
    }
    return hash;
  }
}

export const cameraIntegrityValidator = new CameraIntegrityValidator();
