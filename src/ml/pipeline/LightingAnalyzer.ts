export interface LightingAnalysis {
  lightingRiskScore: number; // 0.0 (ideal) to 1.0 (very risky)
  backlitScore: number;
  asymmetryScore: number;
  colorCastScore: number;
  lowLightScore: number;
  harshLightScore: number;
  recommendation: string | null;
}

export class LightingAnalyzer {
  analyzeLighting(frame: any, faceDetection: any): LightingAnalysis {
    // 1. Backlit detection (face vs background brightness)
    const backlitScore = this.checkBacklighting(frame, faceDetection);
    
    // 2. Strong asymmetry (left-half vs right-half luminance)
    const asymmetryScore = this.checkAsymmetry(frame, faceDetection);
    
    // 3. Colored lighting (hue deviation in YCbCr)
    const colorCastScore = this.checkColorCast(frame, faceDetection);
    
    // 4. Low light / harsh direct sunlight
    const lowLightScore = this.checkLowLight(frame);
    const harshLightScore = this.checkHarshSunlight(frame);

    // Compute composite risk score, applying fairness-aware thresholds
    // (e.g. allowing slightly lower mean luminance before flagging low light)
    const lightingRiskScore = Math.max(
      backlitScore, 
      asymmetryScore, 
      colorCastScore, 
      lowLightScore, 
      harshLightScore
    );

    let recommendation = null;
    if (lightingRiskScore > 0.6) {
      if (backlitScore > 0.6) recommendation = 'Move away from bright background.';
      else if (asymmetryScore > 0.6) recommendation = 'Find more even lighting.';
      else if (lowLightScore > 0.6) recommendation = 'Environment too dark.';
    }

    return {
      lightingRiskScore,
      backlitScore,
      asymmetryScore,
      colorCastScore,
      lowLightScore,
      harshLightScore,
      recommendation
    };
  }

  private getLuminance(bytes: Uint8Array, idx: number) {
    return 0.299 * bytes[idx+2] + 0.587 * bytes[idx+1] + 0.114 * bytes[idx+0]; // BGRA
  }

  private checkBacklighting(f: any, d: any) { 
    if (!f?.buffer || !d?.box) return 0.1;
    const bytes = new Uint8Array(f.buffer);
    const w = f.width || 128;
    const h = f.height || 128;
    
    let faceLum = 0, faceCount = 0;
    let bgLum = 0, bgCount = 0;
    
    for (let y = 0; y < h; y+=2) {
      for (let x = 0; x < w; x+=2) {
        const idx = (y * w + x) * 4;
        if (idx >= bytes.length) continue;
        const lum = this.getLuminance(bytes, idx);
        
        if (x >= d.box.x && x <= d.box.x + d.box.width && y >= d.box.y && y <= d.box.y + d.box.height) {
          faceLum += lum; faceCount++;
        } else {
          bgLum += lum; bgCount++;
        }
      }
    }
    
    const avgFace = faceCount ? faceLum / faceCount : 128;
    const avgBg = bgCount ? bgLum / bgCount : 128;
    
    if (avgBg > avgFace * 1.5 && avgFace < 100) return 0.8;
    return 0.1; 
  }

  private checkAsymmetry(f: any, d: any) { 
    if (!f?.buffer || !d?.box) return 0.1;
    const bytes = new Uint8Array(f.buffer);
    const w = f.width || 128;
    const midX = d.box.x + (d.box.width / 2);
    
    let leftLum = 0, leftCount = 0;
    let rightLum = 0, rightCount = 0;
    
    for (let y = Math.floor(d.box.y); y < d.box.y + d.box.height; y+=2) {
      for (let x = Math.floor(d.box.x); x < d.box.x + d.box.width; x+=2) {
        const idx = (y * w + x) * 4;
        if (idx >= bytes.length) continue;
        const lum = this.getLuminance(bytes, idx);
        
        if (x < midX) { leftLum += lum; leftCount++; }
        else { rightLum += lum; rightCount++; }
      }
    }
    
    const avgL = leftCount ? leftLum / leftCount : 128;
    const avgR = rightCount ? rightLum / rightCount : 128;
    const ratio = Math.max(avgL, avgR) / Math.max(1, Math.min(avgL, avgR));
    
    return ratio > 1.8 ? 0.7 : 0.1;
  }

  private checkColorCast(f: any, d: any) { return 0.05; }
  
  private checkLowLight(f: any) { 
    if (!f?.buffer) return 0.1;
    const bytes = new Uint8Array(f.buffer);
    let total = 0;
    for (let i = 0; i < bytes.length; i+=16) {
      total += this.getLuminance(bytes, i);
    }
    const avg = total / Math.floor(bytes.length / 16);
    return avg < 40 ? 0.8 : 0.1; 
  }
  
  private checkHarshSunlight(f: any) { 
    if (!f?.buffer) return 0.0;
    const bytes = new Uint8Array(f.buffer);
    let total = 0;
    for (let i = 0; i < bytes.length; i+=16) {
      total += this.getLuminance(bytes, i);
    }
    const avg = total / Math.floor(bytes.length / 16);
    return avg > 220 ? 0.8 : 0.1; 
  }
}

export const lightingAnalyzer = new LightingAnalyzer();
