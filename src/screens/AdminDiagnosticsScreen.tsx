import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { colors, spacing, typography } from '../app/theme';
import { useDiagnostics } from '../hooks/useDiagnostics';
import { MetricGauge } from '../components/ui/MetricGauge';
import { TimelineView } from '../components/ui/TimelineView';

export const AdminDiagnosticsScreen: React.FC = () => {
  const { metrics, pipelineState } = useDiagnostics();

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.header}>Admin Diagnostics Console</Text>
      
      <View style={styles.grid}>
        <MetricGauge label="CPU Usage" value={metrics.cpuUsage} unit="%" />
        <MetricGauge label="RAM Usage" value={metrics.ramUsageMb} unit="MB" />
        <MetricGauge label="Thermal" value={metrics.thermalStatus} unit="°C" />
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Pipeline Latency</Text>
        <TimelineView events={pipelineState.recentEvents} />
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Security & Tamper Status</Text>
        <Text style={styles.text}>Root Detected: {metrics.tamperStatus.isRooted ? 'YES' : 'NO'}</Text>
        <Text style={styles.text}>Emulator: {metrics.tamperStatus.isEmulator ? 'YES' : 'NO'}</Text>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background, padding: spacing.m },
  header: { ...typography.h1, color: colors.textPrimary, marginBottom: spacing.l },
  grid: { flexDirection: 'row', justifyContent: 'space-between', flexWrap: 'wrap' },
  section: { marginTop: spacing.l, padding: spacing.m, backgroundColor: colors.surface, borderRadius: 8 },
  sectionTitle: { ...typography.h2, color: colors.primary, marginBottom: spacing.m },
  text: { ...typography.body, color: colors.textSecondary }
});
