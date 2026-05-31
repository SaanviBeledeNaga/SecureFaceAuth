import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { colors, spacing, typography } from '../../app/theme';

interface TimelineEvent {
  time: string;
  title: string;
  latencyMs?: number;
  status: 'success' | 'warning' | 'error';
}

interface TimelineViewProps {
  events: TimelineEvent[];
}

export const TimelineView: React.FC<TimelineViewProps> = ({ events }) => {
  return (
    <View style={styles.container}>
      {events.map((event, index) => (
        <View key={index} style={styles.row}>
          <View style={styles.timeContainer}>
            <Text style={styles.time}>{event.time}</Text>
          </View>
          <View style={styles.timelineNodeContainer}>
            <View style={[
              styles.node,
              event.status === 'success' && styles.successNode,
              event.status === 'warning' && styles.warningNode,
              event.status === 'error' && styles.errorNode,
            ]} />
            {index < events.length - 1 && <View style={styles.line} />}
          </View>
          <View style={styles.details}>
            <Text style={styles.title}>{event.title}</Text>
            {event.latencyMs !== undefined && (
              <Text style={styles.latency}>{event.latencyMs} ms</Text>
            )}
          </View>
        </View>
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingVertical: spacing.s,
  },
  row: {
    flexDirection: 'row',
    marginBottom: spacing.m,
  },
  timeContainer: {
    width: 70,
    justifyContent: 'flex-start',
  },
  time: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  timelineNodeContainer: {
    width: 20,
    alignItems: 'center',
    justifyContent: 'flex-start',
  },
  node: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: colors.primary,
    marginTop: 4,
  },
  successNode: {
    backgroundColor: colors.success,
  },
  warningNode: {
    backgroundColor: colors.warning,
  },
  errorNode: {
    backgroundColor: colors.error,
  },
  line: {
    width: 2,
    flex: 1,
    backgroundColor: colors.border,
    marginTop: 4,
  },
  details: {
    flex: 1,
    paddingLeft: spacing.s,
  },
  title: {
    ...typography.body,
    fontWeight: '600',
    color: colors.text,
  },
  latency: {
    ...typography.caption,
    color: colors.primary,
    marginTop: 2,
  },
});
