export class ConfidenceFusion {
  fuse(passiveScore: number, activeScore: number, qualityScore: number): number {
    return (passiveScore * 0.4) + (activeScore * 0.4) + (qualityScore * 0.2);
  }
}
export const confidenceFusion = new ConfidenceFusion();
