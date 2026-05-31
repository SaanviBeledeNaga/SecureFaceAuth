import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { colors } from '../app/theme/colors';
import { typography } from '../app/theme/typography';
import { privacyAuditService, PrivacyReport } from '../security/audit/PrivacyAuditService';

export const PrivacyDashboard = () => {
  const [report, setReport] = useState<PrivacyReport | null>(null);

  useEffect(() => {
    setReport(privacyAuditService.generateReport());
  }, []);

  if (!report) return null;

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.header}>Privacy & Security</Text>
      <Text style={styles.subtitle}>Your biometric data is mathematically encrypted and never leaves your device.</Text>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Data Storage</Text>
        <MetricRow label="Raw Face Images Stored" value={report.imagesStored.toString()} isGood={report.imagesStored === 0} />
        <MetricRow label="Embeddings Encrypted" value={report.embeddingsEncrypted ? 'Yes (AES-256)' : 'No'} isGood={report.embeddingsEncrypted} />
        <MetricRow label="Local Inference Only" value={report.localInferenceOnly ? 'Yes' : 'No'} isGood={report.localInferenceOnly} />
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Data Lifecycle</Text>
        <MetricRow label="Last Secure Purge" value={report.lastPurgeTimestamp > 0 ? new Date(report.lastPurgeTimestamp).toLocaleDateString() : 'Never'} isGood={true} />
      </View>

      <TouchableOpacity style={styles.button} onPress={() => {
        privacyAuditService.recordPurge();
        setReport(privacyAuditService.generateReport());
      }}>
        <Text style={styles.buttonText}>Purge All Local Data Now</Text>
      </TouchableOpacity>
    </ScrollView>
  );
};

const MetricRow = ({ label, value, isGood }: { label: string, value: string, isGood: boolean }) => (
  <View style={styles.row}>
    <Text style={styles.label}>{label}</Text>
    <Text style={[styles.value, { color: isGood ? colors.success : colors.error }]}>{value}</Text>
  </View>
);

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
  },
  cardTitle: {
    ...typography.h3,
    color: colors.primary,
    marginBottom: 16,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  label: {
    ...typography.body,
    color: colors.text,
  },
  value: {
    ...typography.body,
    fontWeight: 'bold',
  },
  button: {
    backgroundColor: colors.error,
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 24,
  },
  buttonText: {
    ...typography.h3,
    color: colors.text,
  },
});
