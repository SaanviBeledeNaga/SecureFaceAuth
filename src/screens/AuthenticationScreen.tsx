import React, { useEffect, useState, useRef } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { CameraView } from '../components/camera/CameraView';
import { FaceOverlay } from '../components/ui/FaceOverlay';
import { TrustScoreCard } from '../components/security/TrustScoreCard';
import { ScoreBreakdown } from '../components/security/ScoreBreakdown';
import { useAuthentication } from '../hooks/useAuthentication';
import { systemModeManager } from '../modes/SystemModeManager';
import { colors } from '../app/theme/colors';
import { typography } from '../app/theme/typography';
import { BlazeFace } from '../ml/models/blazeface';
import { FaceMesh } from '../ml/models/facemesh';
import { FaceLandmarkLiveness } from '../liveness/FaceLandmarkLiveness';
import DeviceInfo from 'react-native-device-info';

class ErrorBoundary extends React.Component<{ children: React.ReactNode }, { hasError: boolean; error: Error | null }> {
  constructor(props: any) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: any) {
    console.error('[AuthenticationScreen ErrorBoundary] Caught runtime error:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <View style={{ flex: 1, backgroundColor: '#121212', justifyContent: 'center', alignItems: 'center', padding: 20 }}>
          <Text style={{ color: '#ff5252', fontSize: 20, fontWeight: 'bold', marginBottom: 10, textAlign: 'center' }}>Runtime Error Caught</Text>
          <Text style={{ color: '#ffffff', fontSize: 14, textAlign: 'center', marginBottom: 20 }}>{this.state.error?.toString()}</Text>
          <Text style={{ color: '#888888', fontSize: 11, textAlign: 'left', backgroundColor: '#1e1e1e', padding: 10, borderRadius: 5, width: '100%', maxHeight: 200, overflow: 'scroll' }}>{this.state.error?.stack}</Text>
        </View>
      );
    }
    return this.props.children;
  }
}

type AuthPhase = 'idle' | 'detect' | 'blink' | 'head_turn' | 'recognize' | 'result';

export const AuthenticationScreen = ({ navigation }: any) => {
  const { isAuthenticating, result, scoreResult, authenticateFrame, authenticateFrameDirect } = useAuthentication();
  const [phase, setPhase] = useState<AuthPhase>('idle');
  const [instruction, setInstruction] = useState('');

  // phaseRef mirrors the phase state so the async camera callback always reads
  // the latest value without a stale closure (React's useState is captured at render time).
  const phaseRef = useRef<AuthPhase>('idle');
  const setPhaseSync = (next: AuthPhase) => {
    phaseRef.current = next;
    setPhase(next);
  };

  const blinkHistoryRef = useRef<boolean[]>([]);
  const headTurnDirectionRef = useRef<'left'|'right'>('left');

  // Cache the last BlazeFace detection so the recognize phase can reuse it
  // without re-running BlazeFace (saves ~14 ms per auth).
  const lastDetectionRef = useRef<any>(null);
  // Cache the last frame buffer so authenticate can run immediately.
  const lastFrameDataRef = useRef<any>(null);
  // Guard: only one frame processed at a time through the heavy ML pipeline.
  const isProcessingRef = useRef(false);

  const [hasTimedOut, setHasTimedOut] = useState(false);
  const phaseTimeoutRef = useRef<any>(null);

  useEffect(() => {
    if (phaseTimeoutRef.current) {
      clearTimeout(phaseTimeoutRef.current);
      phaseTimeoutRef.current = null;
    }

    if (phase !== 'idle' && phase !== 'result') {
      phaseTimeoutRef.current = setTimeout(() => {
        console.log(`[AuthenticationScreen] Phase ${phase} timed out`);
        setPhaseSync('idle');
        setHasTimedOut(true);
        setInstruction('Timed out — please try again');
      }, 15000);
    }

    return () => {
      if (phaseTimeoutRef.current) {
        clearTimeout(phaseTimeoutRef.current);
      }
    };
  }, [phase]);

  const startAuth = () => {
    setHasTimedOut(false);
    blinkHistoryRef.current = [];
    headTurnDirectionRef.current = Math.random() > 0.5 ? 'left' : 'right';
    setPhaseSync('detect');
    setInstruction('Align your face within the frame');
  };

  const handleFrameCaptured = async (buffer: ArrayBuffer, width: number, height: number) => {
    // Read from ref — never a stale closure
    const currentPhase = phaseRef.current;
    if (currentPhase === 'idle' || currentPhase === 'result') return;
    // Prevent concurrent heavy inference (frames arrive faster than we process)
    if (isProcessingRef.current) return;
    isProcessingRef.current = true;

    try {
      const frameData = { width, height, bytesPerRow: width * 4, timestamp: Date.now(), buffer };
      lastFrameDataRef.current = frameData;

      // Always run BlazeFace — it's cheap (~14 ms) and validates face is still present
      const detections = await BlazeFace.detectFaces(frameData);
      const mainFace = detections[0];

      if (!mainFace) {
        setInstruction('Align your face within the frame');
        isProcessingRef.current = false;
        return;
      }

      // Cache the most recent detection for the recognize phase
      lastDetectionRef.current = mainFace;

      if (currentPhase === 'detect') {
        blinkHistoryRef.current = [];
        setPhaseSync('blink');
        setInstruction('Please Blink');
        isProcessingRef.current = false;
        return;
      }

      // Extract landmarks once per frame for liveness phases
      const landmarks = await FaceMesh.extractLandmarks(buffer);

      // ── Phase 2: Blink ──────────────────────────────────────────────────────
      if (currentPhase === 'blink') {
        const isBlinking = FaceLandmarkLiveness.isBlinking(landmarks);
        blinkHistoryRef.current.push(isBlinking);
        if (blinkHistoryRef.current.length > 15) blinkHistoryRef.current.shift();

        // Require ≥3 consecutive closed frames, then one open frame
        let consecutiveClosed = 0;
        let maxConsecutiveClosed = 0;
        for (const b of blinkHistoryRef.current) {
          if (b) { consecutiveClosed++; maxConsecutiveClosed = Math.max(maxConsecutiveClosed, consecutiveClosed); }
          else { consecutiveClosed = 0; }
        }

        if (maxConsecutiveClosed >= 3 && !isBlinking) {
          setPhaseSync('head_turn');
          setInstruction(`Turn your head slightly ${headTurnDirectionRef.current}`);
        }
        isProcessingRef.current = false;
        return;
      }

      // ── Phase 3: Head Turn ──────────────────────────────────────────────────
      if (currentPhase === 'head_turn') {
        const yaw = FaceLandmarkLiveness.getHeadYaw(landmarks);
        const targetDir = headTurnDirectionRef.current;

        if ((targetDir === 'left' && yaw < -0.5) || (targetDir === 'right' && yaw > 0.5)) {
          console.log('[AuthenticationScreen] Head turn verified, launching recognition');
          setPhaseSync('recognize');
          setInstruction('Verifying...');

          // ── Phase 4: Recognize — runs immediately on THIS frame ─────────────
          // Fast path: skip re-running BlazeFace+FaceMesh, saving ~40 ms.
          setPhaseSync('result');
          setInstruction('');

          let deviceId = 'unknown';
          try { deviceId = await DeviceInfo.getUniqueId(); } catch (_) {}

          await authenticateFrameDirect(
            frameData,
            lastDetectionRef.current,
            frameData.timestamp,
            deviceId
          );
        }
        isProcessingRef.current = false;
        return;
      }

    } catch (e) {
      console.error('[AuthScreen] Processing error:', e);
      setInstruction('Error — please try again');
      setPhaseSync('idle');
      isProcessingRef.current = false;
    }
  };

  return (
    <View style={styles.container}>
      <ErrorBoundary>
        <CameraView 
          deviceProfile={null} 
          systemMode={systemModeManager} 
          isScanning={phase !== 'idle' && phase !== 'result'}
          onFrame={handleFrameCaptured}
        />
      </ErrorBoundary>
      <FaceOverlay />
      
      <View style={styles.topNav}>
        <Text style={styles.navBtn} onPress={() => navigation.goBack()}>Back</Text>
      </View>
      
      <View style={styles.uiContainer}>
        {instruction !== '' && (
          <View style={styles.scanStatusCard}>
            <Text style={styles.scanStatusText}>{instruction}</Text>
          </View>
        )}

        {result?.status === 'locked' && (
          <Text style={styles.lockedText}>LOCKED OUT: {Math.round(result.remainingMs/1000)}s</Text>
        )}
        
        {phase === 'result' && result && (
          <View style={styles.scoreContainer}>
            <Text style={styles.closeBtn} onPress={() => setPhase('idle')}>✕</Text>
            {result.status === 'authenticated' ? (
                <Text style={styles.successText}>✓ Authentication Successful{"\n"}{result.match?.userId} - {(result.match?.similarity * 100).toFixed(1)}%</Text>
            ) : (
                <Text style={styles.failText}>✗ Authentication Failed</Text>
            )}
            {scoreResult && (
                <>
                    <TrustScoreCard result={scoreResult} />
                    <ScoreBreakdown breakdown={scoreResult.breakdown} />
                </>
            )}
          </View>
        )}

        {phase === 'idle' && (
          <Text style={styles.scanActionBtn} onPress={startAuth}>
            {hasTimedOut ? 'Try Again' : (result?.status === 'authenticated' ? 'Scan Again' : 'Authenticate')}
          </Text>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  uiContainer: {
    ...StyleSheet.absoluteFill as any,
    justifyContent: 'flex-end',
    padding: 16,
  },
  scoreContainer: {
    backgroundColor: 'rgba(0,0,0,0.8)',
    borderRadius: 12,
    padding: 8,
  },
  successText: {
      color: colors.success,
      ...typography.h3,
      textAlign: 'center',
      marginBottom: 10,
  },
  failText: {
      color: colors.error,
      ...typography.h3,
      textAlign: 'center',
      marginBottom: 10,
  },
  lockedText: {
    color: colors.error,
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 20,
    backgroundColor: 'rgba(0,0,0,0.7)',
    padding: 10,
  },
  topNav: {
    position: 'absolute',
    top: 50,
    left: 20,
    right: 20,
    flexDirection: 'row',
    justifyContent: 'flex-start',
    zIndex: 100,
  },
  navBtn: {
    backgroundColor: colors.primary,
    color: '#FFFFFF',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 20,
    fontSize: 14,
    fontWeight: '600',
    overflow: 'hidden',
    textAlign: 'center',
    elevation: 4,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  closeBtn: {
    alignSelf: 'flex-end',
    color: '#FFFFFF',
    fontSize: 16,
    padding: 8,
    fontWeight: 'bold',
  },
  scanStatusCard: {
    backgroundColor: 'rgba(0,0,0,0.85)',
    paddingVertical: 15,
    paddingHorizontal: 25,
    borderRadius: 25,
    alignSelf: 'center',
    marginBottom: 20,
    borderWidth: 1,
    borderColor: colors.primary,
  },
  scanStatusText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  scanActionBtn: {
    backgroundColor: colors.primary,
    color: '#FFFFFF',
    paddingVertical: 14,
    paddingHorizontal: 35,
    borderRadius: 30,
    alignSelf: 'center',
    fontWeight: 'bold',
    fontSize: 18,
    textAlign: 'center',
    overflow: 'hidden',
    elevation: 6,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.3,
    shadowRadius: 4.65,
    marginBottom: 20,
  }
});
