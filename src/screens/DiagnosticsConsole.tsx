import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { colors } from '../app/theme/colors';
import { typography } from '../app/theme/typography';

export const DiagnosticsConsole = () => {
  const [metrics, setMetrics] = useState({ fps: 30, mem: 120, thermal: 'nominal', temp: 35 });

  useEffect(() => {
    const interval = setInterval(() => {
      setMetrics(prev => ({
        fps: Math.max(15, Math.min(30, prev.fps + (Math.random() * 4 - 2))),
        mem: prev.mem + (Math.random() * 10 - 4),
        thermal: 'nominal',
        temp: prev.temp + (Math.random() * 0.5 - 0.2)
      }));
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.header}>Diagnostics Console</Text>
      
      <View style={styles.row}>
        <MetricBox label="FPS" value={metrics.fps.toFixed(1)} />
        <MetricBox label="Memory (MB)" value={metrics.mem.toFixed(0)} />
      </View>
      <View style={styles.row}>
        <MetricBox label="Thermal" value={metrics.thermal.toUpperCase()} />
        <MetricBox label="Device Temp" value={`${metrics.temp.toFixed(1)}°C`} />
      </View>

      <Text style={[styles.header, { marginTop: 24 }]}>Inference Pipeline</Text>
      <PipelineStage name="Image Pre-processing" latency="12ms" />
      <PipelineStage name="Face Detection (BlazeFace)" latency="4ms" />
      <PipelineStage name="Landmarks (FaceMesh)" latency="8ms" />
      <PipelineStage name="Embedding (MobileFaceNet)" latency="22ms" />
      <PipelineStage name="Similarity Search (Cosine)" latency="1ms" />
    </ScrollView>
  );
};

const MetricBox = ({ label, value }: any) => (
  <View style={styles.metricBox}>
    <Text style={styles.metricLabel}>{label}</Text>
    <Text style={styles.metricValue}>{value}</Text>
  </View>
);

const PipelineStage = ({ name, latency }: any) => (
  <View style={styles.stageCard}>
    <Text style={styles.stageName}>{name}</Text>
    <Text style={styles.stageLatency}>{latency}</Text>
  </View>
);

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background, padding: 16 },
  header: { ...typography.h2, color: colors.text, marginVertical: 16 },
  row: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 12 },
  metricBox: { flex: 1, backgroundColor: colors.surface, padding: 16, borderRadius: 12, marginHorizontal: 4, alignItems: 'center' },
  metricLabel: { ...typography.caption, color: colors.textSecondary, marginBottom: 8 },
  metricValue: { ...typography.h2, color: colors.primary },
  stageCard: { flexDirection: 'row', justifyContent: 'space-between', backgroundColor: colors.surface, padding: 16, borderRadius: 8, marginBottom: 8 },
  stageName: { ...typography.body, color: colors.text },
  stageLatency: { ...typography.body, color: colors.warning, fontWeight: 'bold' }
});
