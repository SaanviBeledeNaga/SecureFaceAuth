import { systemModeManager } from '../../modes/SystemModeManager';
import { inferenceScheduler } from './InferenceScheduler';

export class FrameProcessor {
  private frameCount = 0;
  private lastProcessedTime = 0;

  process(frame: any) {
    const config = systemModeManager.getConfig();
    const now = Date.now();
    const minInterval = 1000 / config.maxFps;

    // Apply adaptive FPS
    if (now - this.lastProcessedTime < minInterval) {
      return; // Drop frame to maintain max FPS
    }

    // Apply back-pressure if queue is too deep
    if (inferenceScheduler.getQueueDepth() > 5) {
      return; // Drop frame
    }

    this.frameCount++;
    this.lastProcessedTime = now;

    // In reality this hooks into native worklets
    // and sends frames to the pipeline orchestrator
  }
}

export const frameProcessor = new FrameProcessor();
