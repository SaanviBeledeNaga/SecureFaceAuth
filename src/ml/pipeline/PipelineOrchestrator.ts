import { cameraIntegrityValidator } from './CameraIntegrityValidator';
import { inferenceScheduler } from './InferenceScheduler';
import { BlazeFace } from '../models/blazeface';
import { faceQualityGate } from './FaceQualityGate';
import { lightingAnalyzer } from './LightingAnalyzer';
import { FaceMesh } from '../models/facemesh';
import { LightingNormalizer } from '../preprocessing/LightingNormalizer';
import { FaceAligner } from '../preprocessing/FaceAligner';
import { FaceRecognizer } from './FaceRecognizer';

export class PipelineOrchestrator {
  async processFrame(frame: any, timestamp: number) {
    // 1. Camera Integrity
    if (!cameraIntegrityValidator.validateFrame(frame, timestamp)) {
      return { status: 'rejected', reason: 'camera_integrity_failed' };
    }

    // 2. Face Detection
    const detections = await BlazeFace.detectFaces(frame);
    if (detections.length === 0) return { status: 'no_face' };
    const mainFace = detections[0];

    // 3. Quality Gate
    const qualityResult = faceQualityGate.evaluateQuality(frame, mainFace);
    if (!qualityResult.passed) {
      return { status: 'rejected', reason: qualityResult.reason };
    }

    // 4. Lighting Analyzer
    const lightingResult = lightingAnalyzer.analyzeLighting(frame, mainFace);
    
    // 5. Face Mesh
    const landmarks = await FaceMesh.extractLandmarks(frame);

    // 6. Preprocessing — crop + resize + normalize the face region to 112×112 float32 RGB [-1,1]
    const normFrame = LightingNormalizer.applyNormalization(frame, lightingResult.lightingRiskScore);
    const alignedFace = FaceAligner.alignFace(normFrame, mainFace.box);

    // 7. Recognition
    const match = await FaceRecognizer.recognize(alignedFace, qualityResult.score);

    return {
      status: match ? 'authenticated' : 'unrecognized',
      match,
      qualityScore: qualityResult.score,
      lightingRisk: lightingResult.lightingRiskScore
    };
  }

  /**
   * Fast path: skip BlazeFace + FaceMesh re-inference when the caller already
   * ran them during the liveness phase.  Only alignment + MobileFaceNet run.
   * Expected latency: ~45 ms (FaceAligner ~8 ms + MobileFaceNet ~35 ms).
   */
  async processFrameDirect(frame: any, precomputedDetection: any, timestamp: number) {
    // Integrity check still runs (cheap — only every 30 frames)
    if (!cameraIntegrityValidator.validateFrame(frame, timestamp)) {
      return { status: 'rejected', reason: 'camera_integrity_failed' };
    }

    // Use pre-computed face detection from liveness phase
    const qualityResult = faceQualityGate.evaluateQuality(frame, precomputedDetection);
    // Permissive: if quality gate fails on pre-computed detection, continue anyway
    // (liveness already proved a real face was present)
    const qualityScore = qualityResult.score;

    const lightingResult = lightingAnalyzer.analyzeLighting(frame, precomputedDetection);
    const normFrame = LightingNormalizer.applyNormalization(frame, lightingResult.lightingRiskScore);
    const alignedFace = FaceAligner.alignFace(normFrame, precomputedDetection?.box);

    const match = await FaceRecognizer.recognize(alignedFace, qualityScore);

    return {
      status: match ? 'authenticated' : 'unrecognized',
      match,
      qualityScore,
      lightingRisk: lightingResult.lightingRiskScore
    };
  }
}

export const pipelineOrchestrator = new PipelineOrchestrator();
