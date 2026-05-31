import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { colors } from '../app/theme/colors';
import { typography } from '../app/theme/typography';
import { validationRunner } from '../services/benchmark/ValidationDatasetRunner';

export const ValidationResultsScreen = () => {
  const [results, setResults] = useState<any[]>([]);
  const [running, setRunning] = useState(false);

  const startValidation = async () => {
    setRunning(true);
    setResults([]);
    const res = await validationRunner.runAllScenarios();
    setResults(res);
    setRunning(false);
  };

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.header}>Validation Benchmark</Text>
      
      <TouchableOpacity 
        style={[styles.button, running && { opacity: 0.5 }]} 
        onPress={startValidation}
        disabled={running}
      >
        <Text style={styles.buttonText}>{running ? 'Running Scenarios...' : 'Run Benchmarks'}</Text>
      </TouchableOpacity>

      {results.map((r, i) => (
        <View key={i} style={[styles.card, { borderLeftColor: r.passed ? colors.success : colors.error, borderLeftWidth: 4 }]}>
          <Text style={styles.cardTitle}>{r.scenario}</Text>
          <Text style={styles.metric}>Accuracy: {(r.accuracy * 100).toFixed(1)}%</Text>
          <Text style={styles.metric}>Avg Latency: {r.latency.toFixed(0)}ms</Text>
        </View>
      ))}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background, padding: 16 },
  header: { ...typography.h1, color: colors.text, marginVertical: 20 },
  button: { backgroundColor: colors.primary, padding: 16, borderRadius: 8, alignItems: 'center', marginBottom: 20 },
  buttonText: { ...typography.h3, color: colors.text },
  card: { backgroundColor: colors.surface, padding: 16, borderRadius: 8, marginBottom: 12 },
  cardTitle: { ...typography.h3, color: colors.text, marginBottom: 8 },
  metric: { ...typography.body, color: colors.textSecondary }
});
