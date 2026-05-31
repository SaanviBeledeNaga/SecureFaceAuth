import React from 'react';
import { View, StyleSheet } from 'react-native';

export const FaceOverlay = () => {
  return (
    <View style={styles.overlay}>
      {/* SVG or CSS border simulating a face cutout */}
      <View style={styles.cutout} />
    </View>
  );
};

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFill as any,
    justifyContent: 'center',
    alignItems: 'center',
  },
  cutout: {
    width: 250,
    height: 350,
    borderRadius: 150,
    borderWidth: 4,
    borderColor: 'rgba(255,255,255,0.5)',
  }
});
