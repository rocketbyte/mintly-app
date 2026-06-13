import React, { useEffect, useRef } from 'react';
import { Animated, Easing, Modal, StyleSheet, Text, View } from 'react-native';
import { CheckIcon, FaceIDIcon } from '@/components/icons';
import { useTranslation } from '@/lib/i18n';
import type { AuthStep } from '@/hooks/use-auth-form';

interface BiometricOverlayProps {
  step: AuthStep;
  dark: boolean;
  onDone: () => void;
}

export function BiometricOverlay({ step, dark, onDone }: BiometricOverlayProps) {
  const { t } = useTranslation();
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (step === 'verifying') {
      Animated.timing(fadeAnim, { toValue: 1, duration: 200, useNativeDriver: true }).start();
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, { toValue: 1.15, duration: 600, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
          Animated.timing(pulseAnim, { toValue: 1, duration: 600, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
        ]),
      ).start();
    } else if (step === 'success') {
      Animated.timing(fadeAnim, { toValue: 1, duration: 150, useNativeDriver: true }).start();
      pulseAnim.stopAnimation();
      pulseAnim.setValue(1);
    } else {
      fadeAnim.setValue(0);
    }
  }, [step, fadeAnim, pulseAnim]);

  if (!step) return null;

  const card = dark ? '#1A1A1A' : '#FFF';
  const ink = dark ? '#F5F1E8' : '#1A1A1A';
  const dim = dark ? '#8C8577' : '#8A8275';

  return (
    <Modal transparent animationType="fade" visible={!!step} onRequestClose={onDone}>
      <Animated.View style={[styles.overlay, { opacity: fadeAnim }]}>
        <View style={[styles.card, { backgroundColor: card }]}>
          {step === 'verifying' ? (
            <>
              <Animated.View
                style={[
                  styles.faceIdRing,
                  { borderColor: '#8B6F47', transform: [{ scale: pulseAnim }] },
                ]}
              >
                <FaceIDIcon color="#8B6F47" size={34} />
              </Animated.View>
              <Text style={[styles.title, { color: ink }]}>{t('biometric.authenticating')}</Text>
              <Text style={[styles.subtitle, { color: dim }]}>{t('biometric.lookAtDevice')}</Text>
            </>
          ) : (
            <>
              <View style={styles.successCircle}>
                <CheckIcon color="#fff" size={28} />
              </View>
              <Text style={[styles.title, { color: ink }]}>{t('biometric.signedIn')}</Text>
            </>
          )}
        </View>
      </Animated.View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.55)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  card: {
    width: 260,
    padding: 28,
    borderRadius: 22,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 20 },
    shadowOpacity: 0.4,
    shadowRadius: 40,
    elevation: 20,
  },
  faceIdRing: {
    width: 72,
    height: 72,
    borderRadius: 16,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  successCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#4A7A5C',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  title: { fontSize: 16, fontFamily: 'InterSemiBold', letterSpacing: -0.2, marginBottom: 4 },
  subtitle: { fontSize: 12, fontFamily: 'Inter', textAlign: 'center' },
});
