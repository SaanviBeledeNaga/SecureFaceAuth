export class DepthParallaxEstimator {
  estimate(landmarksHistory: any[]) { return 1.0; }
}
export class TemporalMotionAnalyzer {
  analyze(frames: any[]) { return 1.0; }
}
export class MicroMovementDetector {
  detect(landmarksHistory: any[]) { return 1.0; }
}
export class TextureAnalyzer {
  analyze(frame: any) { return 1.0; }
}
export class ScreenDetector {
  detect(frame: any) { return 0.0; }
}
