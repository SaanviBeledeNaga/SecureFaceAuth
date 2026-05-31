import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { colors } from '../app/theme/colors';
import { typography } from '../app/theme/typography';
import { systemModeManager } from '../modes/SystemModeManager';
import { SystemMode, SYSTEM_MODES } from '../config/modeConfig';
import { Button } from '../components/ui/Button';

export const SystemModeScreen = () => {
  const [currentMode, setCurrentMode] = useState<SystemMode>(systemModeManager.getCurrentMode());

  const handleModeChange = (mode: SystemMode) => {
    systemModeManager.setMode(mode);
    setCurrentMode(mode);
  };

  const renderModeCard = (mode: SystemMode, title: string, desc: string) => {
    const isActive = currentMode === mode;
    const config = SYSTEM_MODES[mode];
    return (
      <TouchableOpacity 
        style={[styles.card, isActive && styles.activeCard]} 
        onPress={() => handleModeChange(mode)}
      >
        <Text style={[styles.cardTitle, isActive && styles.activeText]}>{title}</Text>
        <Text style={[styles.cardDesc, isActive && styles.activeText]}>{desc}</Text>
        <View style={styles.metrics}>
          <Text style={styles.metricText}>Quality Gate: {config.qualityThreshold}</Text>
          <Text style={styles.metricText}>Max FPS: {config.maxFps}</Text>
          <Text style={styles.metricText}>Challenges: {config.activeChallenges}</Text>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.header}>System Mode</Text>
      <Text style={styles.subtitle}>Select the active operational mode for the authentication pipeline.</Text>

      {renderModeCard('Standard', 'Standard Mode', 'Balanced performance and security. Best for everyday use.')}
      {renderModeCard('Secure', 'Secure Mode', 'Maximum security. Disables enrollment, increases thresholds, forces active challenges.')}
      {renderModeCard('BatterySaver', 'Battery Saver', 'Reduces framerate and disables heavy ML models to save power.')}
      {renderModeCard('Demo', 'Demo Mode', 'Optimized for presentations and testing. Visualizes threat models.')}

      <View style={{ height: 40 }} />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    padding: 16,
  },
  header: {
    ...typography.h1,
    color: colors.text,
    marginTop: 40,
    marginBottom: 8,
  },
  subtitle: {
    ...typography.body,
    color: colors.textSecondary,
    marginBottom: 24,
  },
  card: {
    backgroundColor: colors.surface,
    padding: 16,
    borderRadius: 12,
    marginBottom: 16,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  activeCard: {
    borderColor: colors.primary,
    backgroundColor: 'rgba(10, 132, 255, 0.1)',
  },
  cardTitle: {
    ...typography.h2,
    color: colors.text,
    marginBottom: 4,
  },
  cardDesc: {
    ...typography.body,
    color: colors.textSecondary,
    marginBottom: 12,
  },
  activeText: {
    color: colors.primary,
  },
  metrics: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: 12,
  },
  metricText: {
    ...typography.caption,
    color: colors.textSecondary,
  },
});
