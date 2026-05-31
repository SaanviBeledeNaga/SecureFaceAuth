import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, Alert } from 'react-native';
import { CameraView } from '../components/camera/CameraView';
import { FaceOverlay } from '../components/ui/FaceOverlay';
import { Button } from '../components/ui/Button';
import { registrationValidator } from '../ml/pipeline/RegistrationValidator';
import { embeddingRepository } from '../storage/repositories/EmbeddingRepository';
import { employeeRepository } from '../storage/repositories/EmployeeRepository';
import { colors } from '../app/theme/colors';
import { typography } from '../app/theme/typography';
import { systemModeManager } from '../modes/SystemModeManager';
import { BlazeFace } from '../ml/models/blazeface';
import { MobileFaceNet } from '../ml/models/mobilefacenet';
import { FaceAligner } from '../ml/preprocessing/FaceAligner';

class ErrorBoundary extends React.Component<{ children: React.ReactNode }, { hasError: boolean; error: Error | null }> {
  constructor(props: any) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: any) {
    console.error('[EnrollmentScreen ErrorBoundary] Caught runtime error:', error, errorInfo);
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

export const EnrollmentScreen = ({ navigation }: any) => {
  const [step, setStep] = useState<'form' | 'capture' | 'done'>('form');
  const [employeeId, setEmployeeId] = useState('');
  const [employeeName, setEmployeeName] = useState('');
  
  const [anglesCaptured, setAnglesCaptured] = useState(0);
  const [embeddings, setEmbeddings] = useState<Float32Array[]>([]);
  const [status, setStatus] = useState('Look Straight');
  const [cameraActive, setCameraActive] = useState(true);
  const [isScanning, setIsScanning] = useState(false);

  const startCapture = () => {
    if (!employeeId.trim() || !employeeName.trim()) {
      Alert.alert("Error", "Please enter Employee ID and Name");
      return;
    }
    setStep('capture');
  };

  const getInstruction = (angleIndex: number) => {
      if (angleIndex === 0) return 'Look Straight';
      if (angleIndex === 1) return 'Turn Slightly Left';
      if (angleIndex === 2) return 'Turn Slightly Right';
      return 'Processing...';
  }

  const captureAngle = async () => {
    setStatus('Capturing...');
    setIsScanning(true); // Trigger live GPU frame capture!
  };

  const handleFrameCaptured = async (buffer: ArrayBuffer, width: number, height: number) => {
    setIsScanning(false); // Stop capturing immediately
    setStatus('Processing frame...');
    
    try {
      const frameData = {
        width,
        height,
        bytesPerRow: width * 4,
        timestamp: Date.now(),
        buffer,
      };

      // 1. Detect face in the frame
      const detections = await BlazeFace.detectFaces(frameData);
      const mainFace = detections[0];
      if (!mainFace) {
        setStatus('No face detected. Position face in the oval and try again.');
        return;
      }

      // 2. Crop + resize to 112×112 + normalize to float32 [-1,1] RGB
      const alignedBuffer = FaceAligner.alignFace(frameData, mainFace.box);

      // 3. Extract face embedding from the preprocessed crop
      const embedding = await MobileFaceNet.extractEmbedding(alignedBuffer);

      const newEmbeddings = [...embeddings, embedding];
      setEmbeddings(newEmbeddings);
      setAnglesCaptured(newEmbeddings.length);

      if (newEmbeddings.length >= 3) {
        const validation = registrationValidator.validateAngles(newEmbeddings);
        if (validation.passed) {
          setCameraActive(false);
          setStatus('Computing face template...');

          // Average all 3 angle embeddings into one robust template, then re-normalize
          const dim = newEmbeddings[0].length;
          const meanEmbedding = new Float32Array(dim);
          for (const emb of newEmbeddings) {
            for (let i = 0; i < dim; i++) meanEmbedding[i] += emb[i] / newEmbeddings.length;
          }
          // Re-normalize the mean vector so cosine similarity works correctly
          let norm = 0;
          for (let i = 0; i < dim; i++) norm += meanEmbedding[i] * meanEmbedding[i];
          norm = Math.sqrt(norm);
          if (norm > 0) for (let i = 0; i < dim; i++) meanEmbedding[i] /= norm;

          await embeddingRepository.saveEmbedding(employeeId, meanEmbedding);
          await employeeRepository.saveEmployee(employeeId, employeeName);
          
          setStatus(`Enrollment Successful\n${employeeId}`);
          setStep('done');
          setTimeout(() => navigation.goBack(), 2000);
        } else {
          setStatus(`Error: ${validation.reason}`);
          setEmbeddings([]);
          setAnglesCaptured(0);
        }
      } else {
        setStatus(getInstruction(newEmbeddings.length));
      }
    } catch (e) {
      console.error('[Enrollment] Capture failed:', e);
      setStatus('Capture failed. Please try again.');
    }
  };

  if (step === 'form') {
      return (
          <View style={styles.formContainer}>
              <Text style={styles.title}>Enroll Employee</Text>
              
              <View style={styles.inputGroup}>
                  <Text style={styles.label}>Employee ID</Text>
                  <TextInput 
                      style={styles.input}
                      placeholder="e.g. EMP001"
                      placeholderTextColor={colors.textSecondary}
                      value={employeeId}
                      onChangeText={setEmployeeId}
                  />
              </View>
              
              <View style={styles.inputGroup}>
                  <Text style={styles.label}>Employee Name</Text>
                  <TextInput 
                      style={styles.input}
                      placeholder="e.g. John Doe"
                      placeholderTextColor={colors.textSecondary}
                      value={employeeName}
                      onChangeText={setEmployeeName}
                  />
              </View>
              
              <Button title="Capture Face" onPress={startCapture} />
          </View>
      );
  }

  return (
    <View style={styles.container}>
      <ErrorBoundary>
        <CameraView 
          deviceProfile={null} 
          systemMode={systemModeManager} 
          isActive={cameraActive} 
          isScanning={isScanning}
          onFrame={handleFrameCaptured}
        />
      </ErrorBoundary>
      <FaceOverlay />
      
      <View style={styles.uiContainer}>
        <Text style={styles.status}>{status}</Text>
        {step === 'capture' && (
          <Button 
            title="Capture" 
            onPress={captureAngle} 
            disabled={anglesCaptured >= 3}
          />
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  formContainer: {
      flex: 1,
      backgroundColor: colors.background,
      padding: 24,
      justifyContent: 'center',
  },
  title: {
      ...typography.h2,
      color: colors.primary,
      marginBottom: 32,
      textAlign: 'center',
  },
  inputGroup: {
      marginBottom: 24,
  },
  label: {
      ...typography.body,
      color: colors.textSecondary,
      marginBottom: 8,
  },
  input: {
      backgroundColor: 'rgba(255, 255, 255, 0.05)',
      borderWidth: 1,
      borderColor: 'rgba(255, 255, 255, 0.1)',
      borderRadius: 8,
      padding: 16,
      color: colors.text,
      ...typography.body,
  },
  uiContainer: {
    position: 'absolute',
    bottom: 40,
    left: 20,
    right: 20,
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.7)',
    padding: 20,
    borderRadius: 12,
  },
  status: {
    ...typography.h3,
    color: colors.text,
    marginBottom: 20,
    textAlign: 'center',
  }
});
