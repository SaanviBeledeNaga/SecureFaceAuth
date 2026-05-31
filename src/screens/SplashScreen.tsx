import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { colors } from '../app/theme/colors';
import { typography } from '../app/theme/typography';
import { ModelIntegrityVerifier } from '../ml/models/ModelIntegrityVerifier';
import { ModelManager } from '../ml/models/ModelManager';
import { DeviceProfiler, DeviceProfile } from '../services/DeviceProfiler';
import { systemModeManager } from '../modes/SystemModeManager';
import { databaseManager } from '../storage/database/DatabaseManager';
import { embeddingRepository } from '../storage/repositories/EmbeddingRepository';
import { networkManager } from '../sync/NetworkManager';
import { syncService } from '../sync/SyncService';

export const SplashScreen = ({ navigation }: any) => {
  const [status, setStatus] = useState('Checking device integrity...');
  const [profile, setProfile] = useState<DeviceProfile | null>(null);
  
  useEffect(() => {
    const startupSequence = async () => {
      try {
        // 1. Tamper check (placeholder)
        setStatus('Checking device integrity...');
        await new Promise(r => setTimeout(() => r(undefined), 500));
        
        // 2. Model Integrity
        setStatus('Verifying models...');
        const modelsValid = await ModelIntegrityVerifier.verifyAllModels();
        if (!modelsValid) {
          setStatus('Integrity violation detected!');
          return; // Block further loading
        }
        
        // 3. Profiling
        setStatus('Profiling device...');
        const devProfile = await DeviceProfiler.getProfile();
        setProfile(devProfile);

        // 3.5. Initialise network monitoring
        networkManager.init();

        // 3.6. Load SQLCipher Database
        setStatus('Loading secure database...');
        await databaseManager.init();
        
        // 4. Loading models
        setStatus('Loading neural models...');
        await ModelManager.loadModels(devProfile, systemModeManager);

        // 4.5. Load saved templates
        setStatus('Loading registered faces...');
        await embeddingRepository.loadAllCompatibleEmbeddings();
        
        // 5. Start background auto-sync
        syncService.startAutoSync();

        // 6. Ready
        setStatus('Ready');
        setTimeout(() => {
          navigation.replace('Home');
        }, 500);

      } catch (err) {
        setStatus('Startup failed.');
        console.error(err);
      }
    };
    
    startupSequence().catch((e) => {
      console.error('[SplashScreen] Fatal unhandled error in startup sequence:', e);
      setStatus('Startup failed.');
    });
  }, []);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>SecureFaceAuth</Text>
      <ActivityIndicator size="large" color={colors.primary} style={styles.loader} />
      <Text style={styles.status}>{status}</Text>
      
      {profile && (
        <View style={styles.infoContainer}>
          <Text style={styles.infoText}>Tier: {profile.tier.toUpperCase()}</Text>
          <Text style={styles.infoText}>Mode: {systemModeManager.getCurrentMode()}</Text>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    ...typography.h1,
    color: colors.primary,
    marginBottom: 40,
  },
  loader: {
    marginBottom: 20,
  },
  status: {
    ...typography.body,
    color: colors.textSecondary,
  },
  infoContainer: {
    position: 'absolute',
    bottom: 40,
    alignItems: 'center',
  },
  infoText: {
    ...typography.caption,
    color: colors.textSecondary,
    opacity: 0.7,
  },
});
