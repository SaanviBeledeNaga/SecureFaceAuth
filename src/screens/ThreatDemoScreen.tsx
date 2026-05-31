import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { colors } from '../app/theme/colors';
import { typography } from '../app/theme/typography';
import { CameraView } from '../components/camera/CameraView';
import { systemModeManager } from '../modes/SystemModeManager';

export const ThreatDemoScreen = () => {
  const [attacks, setAttacks] = useState([
    { name: 'Printed Photo', module: 'TextureAnalyzer', blocked: true },
    { name: 'Video Replay', module: 'TemporalMotionAnalyzer', blocked: true },
    { name: 'Rooted Device', module: 'TamperDetector', blocked: true },
  ]);

  return (
    <View style={styles.container}>
      <View style={styles.cameraContainer}>
        <CameraView deviceProfile={null} systemMode={systemModeManager} />
        <View style={styles.overlay}>
          <Text style={styles.alertText}>Threat Demo Active</Text>
        </View>
      </View>
      <ScrollView style={styles.logContainer}>
        <Text style={styles.header}>Defense Telemetry</Text>
        {attacks.map((a, i) => (
          <View key={i} style={styles.attackCard}>
            <Text style={styles.attackName}>{a.name}</Text>
            <Text style={styles.moduleText}>Mitigated by: {a.module}</Text>
            <View style={styles.statusBadge}>
              <Text style={styles.statusText}>{a.blocked ? 'BLOCKED' : 'DETECTED'}</Text>
            </View>
          </View>
        ))}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  cameraContainer: { flex: 1, overflow: 'hidden' },
  overlay: { position: 'absolute', top: 40, alignSelf: 'center', backgroundColor: colors.error, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20 },
  alertText: { color: colors.text, fontWeight: 'bold' },
  logContainer: { flex: 1, padding: 16 },
  header: { ...typography.h2, color: colors.text, marginBottom: 16 },
  attackCard: { backgroundColor: colors.surface, padding: 16, borderRadius: 12, marginBottom: 12 },
  attackName: { ...typography.h3, color: colors.error, marginBottom: 4 },
  moduleText: { ...typography.caption, color: colors.textSecondary },
  statusBadge: { position: 'absolute', right: 16, top: 16, backgroundColor: 'rgba(255,59,48,0.2)', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 4 },
  statusText: { color: colors.error, fontSize: 12, fontWeight: 'bold' }
});
