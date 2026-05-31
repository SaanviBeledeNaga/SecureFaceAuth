import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { colors } from '../../app/theme/colors';
import { typography } from '../../app/theme/typography';

interface Props {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'danger';
  disabled?: boolean;
}

export const Button: React.FC<Props> = ({ title, onPress, variant = 'primary', disabled = false }) => {
  let bgColor = colors.primary;
  if (variant === 'secondary') bgColor = colors.surface;
  if (variant === 'danger') bgColor = colors.error;

  return (
    <TouchableOpacity 
      style={[styles.button, { backgroundColor: bgColor, opacity: disabled ? 0.5 : 1.0 }]} 
      onPress={onPress}
      disabled={disabled}
    >
      <Text style={styles.text}>{title}</Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  button: {
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 8,
  },
  text: {
    ...typography.h3,
    color: colors.text,
  },
});
