import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { colors, spacing, typography } from '../../app/theme';

interface MetricGaugeProps {
  label: string;
  value: any;
  unit: string;
}

export const MetricGauge: React.FC<MetricGaugeProps> = ({ label, value, unit }) => {
  return (
    <View style={styles.gauge}>
      <Text style={styles.value}>
        {value}
        <Text style={styles.unit}>{unit}</Text>
      </Text>
      <Text style={styles.label}>{label}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  gauge: {
    backgroundColor: colors.surface,
    padding: spacing.m,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    width: '30%',
    minWidth: 90,
    marginBottom: spacing.s,
    borderWidth: 1,
    borderColor: colors.border,
  },
  value: {
    ...typography.h3,
    color: colors.primary,
    fontWeight: 'bold',
  },
  unit: {
    fontSize: 12,
    color: colors.textSecondary,
    fontWeight: 'normal',
  },
  label: {
    ...typography.caption,
    color: colors.textSecondary,
    marginTop: 4,
    textAlign: 'center',
  },
});
