export class LightingNormalizer {
  static applyNormalization(frameData: any, lightingRiskScore: number): any {
    if (!frameData?.buffer) return frameData;
    
    if (lightingRiskScore > 0.6) {
      console.log('[LightingNormalizer] Applying fast gamma correction to compensate for poor lighting.');
      
      const srcBytes = new Uint8Array(frameData.buffer);
      const outBuffer = new ArrayBuffer(srcBytes.byteLength);
      const outBytes = new Uint8Array(outBuffer);
      
      // Compute average luminance to determine gamma dynamically
      let totalLum = 0;
      for(let i = 0; i < srcBytes.length; i+=16) {
        totalLum += (0.299 * srcBytes[i+2] + 0.587 * srcBytes[i+1] + 0.114 * srcBytes[i]);
      }
      const avgLum = totalLum / Math.floor(srcBytes.length / 16);
      
      // If dark, gamma < 1 (brightens). If bright, gamma > 1 (darkens)
      const gamma = avgLum < 80 ? 0.5 : (avgLum > 180 ? 1.5 : 1.0);
      const invGamma = 1.0 / gamma;
      
      // Build a 256-element LUT (Lookup Table) for speed
      const lut = new Uint8Array(256);
      for(let i=0; i<256; i++) {
        lut[i] = Math.min(255, Math.max(0, Math.pow(i / 255.0, invGamma) * 255.0));
      }
      
      for(let i = 0; i < srcBytes.length; i += 4) {
        outBytes[i]   = lut[srcBytes[i]];     // B
        outBytes[i+1] = lut[srcBytes[i+1]];   // G
        outBytes[i+2] = lut[srcBytes[i+2]];   // R
        outBytes[i+3] = srcBytes[i+3];        // A
      }
      
      return {
        ...frameData,
        buffer: outBuffer
      };
    }
    
    return frameData;
  }
}
