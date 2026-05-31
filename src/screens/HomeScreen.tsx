import React, { useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
  Animated,
  Pressable,
  StatusBar,
} from 'react-native';
import { colors } from '../app/theme/colors';
import { typography } from '../app/theme/typography';

const LONG_PRESS_DURATION = 800;

export const HomeScreen = ({ navigation }: any) => {
  const [devMenuVisible, setDevMenuVisible] = useState(false);
  const logoScale = useRef(new Animated.Value(1)).current;
  const modalOpacity = useRef(new Animated.Value(0)).current;

  const handleLongPressIn = () => {
    Animated.spring(logoScale, {
      toValue: 0.92,
      useNativeDriver: true,
    }).start();
  };

  const handleLongPressOut = () => {
    Animated.spring(logoScale, {
      toValue: 1,
      useNativeDriver: true,
    }).start();
  };

  const openDevMenu = () => {
    setDevMenuVisible(true);
    Animated.timing(modalOpacity, {
      toValue: 1,
      duration: 200,
      useNativeDriver: true,
    }).start();
  };

  const closeDevMenu = () => {
    Animated.timing(modalOpacity, {
      toValue: 0,
      duration: 150,
      useNativeDriver: true,
    }).start(() => setDevMenuVisible(false));
  };

  const navigateDev = (screen: string) => {
    closeDevMenu();
    setTimeout(() => navigation.navigate(screen), 200);
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={colors.background} />

      {/* Logo — long press to unlock dev menu */}
      <Pressable
        onLongPress={openDevMenu}
        onPressIn={handleLongPressIn}
        onPressOut={handleLongPressOut}
        delayLongPress={LONG_PRESS_DURATION}
        style={styles.logoArea}
        accessibilityLabel="NHAI SecureFaceAuth Logo"
      >
        <Animated.View style={[styles.logoCircle, { transform: [{ scale: logoScale }] }]}>
          <Text style={styles.logoIcon}>🛡️</Text>
        </Animated.View>
        <Text style={styles.title}>SecureFaceAuth</Text>
        <Text style={styles.subtitle}>NHAI Biometric Attendance System</Text>
      </Pressable>

      {/* Main navigation — only what judges care about */}
      <View style={styles.cardGrid}>
        <TouchableOpacity
          style={[styles.card, styles.cardPrimary]}
          activeOpacity={0.8}
          onPress={() => navigation.navigate('Enrollment')}
          accessibilityLabel="Enroll Employee"
        >
          <View style={styles.cardIconBg}>
            <Text style={styles.cardIcon}>👤</Text>
          </View>
          <Text style={styles.cardTitle}>Enroll Employee</Text>
          <Text style={styles.cardSubtitle}>Register face profile locally</Text>
          <View style={styles.cardBadge}>
            <Text style={styles.cardBadgeText}>OFFLINE</Text>
          </View>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.card, styles.cardAccent]}
          activeOpacity={0.8}
          onPress={() => navigation.navigate('Auth')}
          accessibilityLabel="Authenticate"
        >
          <View style={styles.cardIconBg}>
            <Text style={styles.cardIcon}>⚡</Text>
          </View>
          <Text style={styles.cardTitle}>Authenticate</Text>
          <Text style={styles.cardSubtitle}>Liveness check · Face match · Sync</Text>
          <View style={[styles.cardBadge, styles.cardBadgeGreen]}>
            <Text style={styles.cardBadgeText}>&lt;1 SEC</Text>
          </View>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.card}
          activeOpacity={0.8}
          onPress={() => navigation.navigate('PendingSync')}
          accessibilityLabel="Pending Syncs"
        >
          <View style={styles.cardIconBg}>
            <Text style={styles.cardIcon}>☁️</Text>
          </View>
          <Text style={styles.cardTitle}>Pending Syncs</Text>
          <Text style={styles.cardSubtitle}>Offline queue · cloud sync</Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.hint}>Hold logo for developer options</Text>

      {/* ── Hidden Developer Menu ── */}
      <Modal
        visible={devMenuVisible}
        transparent
        animationType="none"
        onRequestClose={closeDevMenu}
      >
        <Pressable style={styles.modalBackdrop} onPress={closeDevMenu}>
          <Animated.View style={[styles.devMenu, { opacity: modalOpacity }]}>
            <View style={styles.devMenuHeader}>
              <Text style={styles.devMenuTitle}>🔧 Developer Options</Text>
              <Text style={styles.devMenuSub}>Internal use only</Text>
            </View>

            <TouchableOpacity
              style={styles.devItem}
              onPress={() => navigateDev('Diagnostics')}
              activeOpacity={0.7}
            >
              <Text style={styles.devItemIcon}>📊</Text>
              <View>
                <Text style={styles.devItemTitle}>Diagnostics Console</Text>
                <Text style={styles.devItemSub}>Inference benchmarks · Camera stats</Text>
              </View>
            </TouchableOpacity>

            <View style={styles.devDivider} />

            <TouchableOpacity
              style={styles.devItem}
              onPress={() => navigateDev('SystemMode')}
              activeOpacity={0.7}
            >
              <Text style={styles.devItemIcon}>⚙️</Text>
              <View>
                <Text style={styles.devItemTitle}>System Modes</Text>
                <Text style={styles.devItemSub}>Standard / Secure / Power settings</Text>
              </View>
            </TouchableOpacity>

            <TouchableOpacity style={styles.devClose} onPress={closeDevMenu}>
              <Text style={styles.devCloseText}>Close</Text>
            </TouchableOpacity>
          </Animated.View>
        </Pressable>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    paddingHorizontal: 24,
    justifyContent: 'center',
  },

  /* ── Logo area ── */
  logoArea: {
    alignItems: 'center',
    marginBottom: 40,
  },
  logoCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(10, 132, 255, 0.15)',
    borderWidth: 1.5,
    borderColor: 'rgba(10, 132, 255, 0.4)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  logoIcon: {
    fontSize: 36,
  },
  title: {
    ...typography.h1,
    color: colors.primary,
    textAlign: 'center',
  },
  subtitle: {
    ...typography.caption,
    color: colors.textSecondary,
    textAlign: 'center',
    marginTop: 6,
    opacity: 0.7,
  },

  /* ── Cards ── */
  cardGrid: {
    gap: 14,
  },
  card: {
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: 18,
    padding: 22,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  cardPrimary: {
    borderColor: 'rgba(10,132,255,0.3)',
    backgroundColor: 'rgba(10,132,255,0.07)',
  },
  cardAccent: {
    borderColor: 'rgba(50,215,75,0.3)',
    backgroundColor: 'rgba(50,215,75,0.07)',
  },
  cardIconBg: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.07)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  cardIcon: {
    fontSize: 24,
  },
  cardTitle: {
    ...typography.h3,
    color: colors.text,
    flex: 1,
  },
  cardSubtitle: {
    ...typography.caption,
    color: colors.textSecondary,
    marginTop: 2,
    opacity: 0.75,
    flex: 1,
  },
  cardBadge: {
    backgroundColor: 'rgba(10,132,255,0.2)',
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  cardBadgeGreen: {
    backgroundColor: 'rgba(50,215,75,0.2)',
  },
  cardBadgeText: {
    fontSize: 9,
    fontWeight: '700',
    color: colors.text,
    letterSpacing: 0.8,
  },

  /* ── Hint ── */
  hint: {
    ...typography.caption,
    color: 'rgba(255,255,255,0.18)',
    textAlign: 'center',
    marginTop: 32,
    fontSize: 11,
  },

  /* ── Dev Menu Modal ── */
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'flex-end',
    paddingHorizontal: 16,
    paddingBottom: 40,
  },
  devMenu: {
    backgroundColor: '#1C1C1E',
    borderRadius: 20,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  devMenuHeader: {
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.07)',
    backgroundColor: 'rgba(255,159,10,0.08)',
  },
  devMenuTitle: {
    ...typography.h3,
    color: colors.warning,
  },
  devMenuSub: {
    ...typography.caption,
    color: colors.textSecondary,
    marginTop: 2,
    opacity: 0.6,
  },
  devItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    padding: 20,
  },
  devItemIcon: {
    fontSize: 28,
  },
  devItemTitle: {
    ...typography.body,
    color: colors.text,
    fontWeight: '600',
  },
  devItemSub: {
    ...typography.caption,
    color: colors.textSecondary,
    opacity: 0.7,
    marginTop: 2,
  },
  devDivider: {
    height: 1,
    backgroundColor: 'rgba(255,255,255,0.06)',
    marginHorizontal: 20,
  },
  devClose: {
    alignItems: 'center',
    padding: 18,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.07)',
  },
  devCloseText: {
    ...typography.body,
    color: colors.primary,
    fontWeight: '600',
  },
});
