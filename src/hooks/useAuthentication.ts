import { useState } from 'react';
import { pipelineOrchestrator } from '../ml/pipeline/PipelineOrchestrator';
import { useTrustScore } from './useTrustScore';
import { rateLimiter } from '../security/core/RateLimiter';
import { attendanceRepository } from '../storage/repositories/AttendanceRepository';
import { employeeRepository } from '../storage/repositories/EmployeeRepository';
import { systemModeManager } from '../modes/SystemModeManager';
import { syncQueueManager } from '../sync/SyncQueueManager';

export const useAuthentication = () => {
  const [isAuthenticating, setIsAuthenticating] = useState(false);
  const [result, setResult] = useState<any>(null);
  const { scoreResult, calculateScore } = useTrustScore();

  const _handlePipelineResult = async (pResult: any, deviceId: string) => {
    calculateScore(
      pResult.lightingRisk || 0,
      pResult.qualityScore || 0,
      0.9, // passive liveness score (active liveness verified by screen)
      0.1, // spoof risk
      0.0, // tamper risk
      pResult.match ? pResult.match.similarity : 0
    );

    const userId = pResult.match ? pResult.match.userId : 'unrecognized_user';
    const similarityScore = pResult.match ? pResult.match.similarity : 0.0;
    const status = pResult.status === 'authenticated' ? 'Authenticated' : 'Failed';

    let employeeName = null;
    if (userId !== 'unrecognized_user') {
      const emp = await employeeRepository.getEmployeeById(userId);
      if (emp) employeeName = emp.name;
    }

    // Cryptographically log the offline scan result into SQLite
    const logEntry = await attendanceRepository.logAttendance(
      userId,
      employeeName,
      similarityScore,
      systemModeManager.getCurrentMode(),
      pResult.status === 'authenticated' ? 'low' : 'high',
      status,
      deviceId
    );

    // Enqueue to sync manager
    syncQueueManager.enqueueEvent('ATTENDANCE', logEntry);

    if (pResult.status === 'authenticated') {
      rateLimiter.recordSuccess();
    } else if (pResult.status === 'unrecognized') {
      rateLimiter.recordFailure();
    }

    setResult(pResult);
  };

  /** Full pipeline — used when liveness was not pre-run (e.g. dev/test). */
  const authenticateFrame = async (
    frame: any,
    timestamp: number,
    deviceId: string = 'unknown_device'
  ) => {
    if (isAuthenticating) return;
    const lockout = rateLimiter.isLockedOut();
    if (lockout.locked) {
      setResult({ status: 'locked', remainingMs: lockout.remainingMs });
      return;
    }
    setIsAuthenticating(true);
    try {
      const pResult = await pipelineOrchestrator.processFrame(frame, timestamp);
      await _handlePipelineResult(pResult, deviceId);
    } catch (e) {
      console.error(e);
      setResult({ status: 'error' });
    } finally {
      setIsAuthenticating(false);
    }
  };

  /**
   * Fast-path — skips re-running BlazeFace + FaceMesh since the liveness phase
   * already ran them.  Only FaceAligner + MobileFaceNet execute (~45 ms total).
   */
  const authenticateFrameDirect = async (
    frame: any,
    precomputedDetection: any,
    timestamp: number,
    deviceId: string = 'unknown_device'
  ) => {
    if (isAuthenticating) return;
    const lockout = rateLimiter.isLockedOut();
    if (lockout.locked) {
      setResult({ status: 'locked', remainingMs: lockout.remainingMs });
      return;
    }
    setIsAuthenticating(true);
    try {
      const pResult = await pipelineOrchestrator.processFrameDirect(
        frame,
        precomputedDetection,
        timestamp
      );
      await _handlePipelineResult(pResult, deviceId);
    } catch (e) {
      console.error(e);
      setResult({ status: 'error' });
    } finally {
      setIsAuthenticating(false);
    }
  };

  return {
    isAuthenticating,
    result,
    scoreResult,
    authenticateFrame,
    authenticateFrameDirect,
  };
};
