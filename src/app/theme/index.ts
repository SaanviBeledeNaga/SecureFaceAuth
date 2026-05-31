import { colors as baseColors } from './colors';
import { spacing as baseSpacing } from './spacing';
import { typography } from './typography';

// Create a robust colors object with standard and alias property names
export const colors = {
  ...baseColors,
  textPrimary: baseColors.text, // map alias used by dashboards
};

// Create a robust spacing object with standard and short alias names
export const spacing = {
  ...baseSpacing,
  s: baseSpacing.sm,  // 8
  m: baseSpacing.md,  // 16
  l: baseSpacing.lg,  // 24
};

export { typography };
