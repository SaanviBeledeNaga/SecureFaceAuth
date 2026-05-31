import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { colors } from '../../app/theme/colors';
import { typography } from '../../app/theme/typography';
import { TrustScoreBreakdown } from '../../liveness/SecurityScoreEngine';

interface Props {
  breakdown: TrustScoreBreakdown;
}

export const ScoreBreakdown: React.FC<Props> = ({ breakdown }) => {
  const renderRow = (label: string, value: number) => (
    <View style={styles.row}>
      <Text style={styles.label}>{label}</Text>
      <View style={styles.barContainer}>
        <View style={[styles.bar, { width: `${Math.max(0, Math.min(100, value))}%` }]} />
      </View>
      <Text style={styles.value}>{Math.round(value)}</Text>
    </View>
  );

  return (
    <View style={styles.container}>
      {renderRow('Environment', breakdown.environment)}
      {renderRow('Quality', breakdown.quality)}
      {renderRow('Liveness', breakdown.liveness)}
      {renderRow('Spoof Def', breakdown.spoof)}
      {renderRow('Integrity', breakdown.integrity)}
      {renderRow('Identity', breakdown.identity)}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 16,
    backgroundColor: colors.surface,
    borderRadius: 12,
    marginTop: 16,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 6,
  },
  label: {
    ...typography.caption,
    color: colors.textSecondary,
    width: 80,
  },
  barContainer: {
    flex: 1,
    height: 8,
    backgroundColor: colors.border,
    borderRadius: 4,
    marginHorizontal: 12,
    overflow: 'hidden',
  },
  bar: {
    height: '100%',
    backgroundColor: colors.primary,
    borderRadius: 4,
  },
  value: {
    ...typography.caption,
    color: colors.text,
    width: 24,
    textAlign: 'right',
  }
});
