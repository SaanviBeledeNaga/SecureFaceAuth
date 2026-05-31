import { Landmark3D } from '../ml/models/facemesh';

export class FaceLandmarkLiveness {
  
  // Computes Eye Aspect Ratio (EAR) for a given eye
  static computeEAR(landmarks: Landmark3D[], eyeIndices: number[]): number {
    if (landmarks.length < 468) return 0;
    
    // eyeIndices should be [p1, p2, p3, p4, p5, p6] 
    // where p1, p4 are horizontal corners, and p2,p6 and p3,p5 are vertical points.
    // For simplicity, we just use a simplified distance metric
    
    const p1 = landmarks[eyeIndices[0]];
    const p2 = landmarks[eyeIndices[1]];
    const p3 = landmarks[eyeIndices[2]];
    const p4 = landmarks[eyeIndices[3]];
    const p5 = landmarks[eyeIndices[4]];
    const p6 = landmarks[eyeIndices[5]];

    const dist = (pA: Landmark3D, pB: Landmark3D) => 
      Math.sqrt(Math.pow(pA.x - pB.x, 2) + Math.pow(pA.y - pB.y, 2));

    const v1 = dist(p2, p6);
    const v2 = dist(p3, p5);
    const h = dist(p1, p4);

    if (h === 0) return 0;
    return (v1 + v2) / (2.0 * h);
  }

  // Left eye indices in MediaPipe FaceMesh
  static get LEFT_EYE() { return [33, 160, 158, 133, 153, 144]; }
  // Right eye indices in MediaPipe FaceMesh
  static get RIGHT_EYE() { return [362, 385, 387, 263, 373, 380]; }

  static isBlinking(landmarks: Landmark3D[]): boolean {
    const leftEAR = this.computeEAR(landmarks, this.LEFT_EYE);
    const rightEAR = this.computeEAR(landmarks, this.RIGHT_EYE);
    const ear = (leftEAR + rightEAR) / 2.0;
    
    // Calibrated threshold for normalized [0,1] landmark coords.
    // Normalized space EAR is ~0.03-0.08 open and ~0.01-0.02 closed.
    return ear < 0.12;
  }

  static getHeadYaw(landmarks: Landmark3D[]): number {
    if (landmarks.length < 468) return 0;
    const nose = landmarks[1];      // nose tip
    const left = landmarks[234];    // left cheek
    const right = landmarks[454];   // right cheek
    const faceWidth = right.x - left.x;
    if (faceWidth < 0.01) return 0;
    
    // Calculate asymmetry between nose and cheeks to estimate rotation (yaw)
    const noseCenterOffset = (nose.x - left.x) / faceWidth - 0.5;
    return noseCenterOffset * 2.0; // range [-1, 1], positive = turned right
  }
}
