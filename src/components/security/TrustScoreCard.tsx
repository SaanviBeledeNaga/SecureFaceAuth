import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { colors } from '../../app/theme/colors';
import { typography } from '../../app/theme/typography';
import { SecurityScoreResult } from '../../liveness/SecurityScoreEngine';

interface Props {
  result: SecurityScoreResult;
}

export const TrustScoreCard: React.FC<Props> = ({ result }) => {
  const getColor = (score: number) => {
    if (score >= 75) return colors.success;
    if (score >= 50) return colors.warning;
    return colors.error;
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Trust Score</Text>
      <View style={styles.scoreCircle}>
        <Text style={[styles.score, { color: getColor(result.compositeScore) }]}>
          {Math.round(result.compositeScore)}
        </Text>
      </View>
      <Text style={styles.explanation}>{result.explanation}</Text>
      <Text style={[styles.recommendation, { color: getColor(result.compositeScore) }]}>
        {result.recommendation.toUpperCase()}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 16,
    backgroundColor: colors.surface,
    borderRadius: 12,
    alignItems: 'center',
  },
  title: {
    ...typography.h3,
    color: colors.text,
    marginBottom: 8,
  },
  scoreCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    borderWidth: 4,
    borderColor: colors.border,
    justifyContent: 'center',
    alignItems: 'center',
    marginVertical: 12,
  },
  score: {
    ...typography.h2,
  },
  explanation: {
    ...typography.caption,
    color: colors.textSecondary,
    textAlign: 'center',
    marginVertical: 4,
  },
  recommendation: {
    ...typography.body,
    fontWeight: 'bold',
  },
});
