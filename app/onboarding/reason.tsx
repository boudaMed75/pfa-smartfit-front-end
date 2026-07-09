import { globalStyles } from '@/constants/globalStyles';
import { Fonts } from '@/constants/theme';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import React, { useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import Animated, {
  FadeIn,
  FadeInDown,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '@/context/theme';
import { onboardingStore } from '@/store/onboardingStore';

const REASONS = [
  { id: 'track_progress', key: 'progress' },
  { id: 'stay_motivated', key: 'motivation' },
  { id: 'clear_structure', key: 'structure' },
  { id: 'reach_goals', key: 'goals' },
  { id: 'recovery_patterns', key: 'recovery' },
  { id: 'other', key: 'other' },
];

const AnimatedTouchable = ({
  onPress,
  style,
  children,
  delay = 0,
  disabled = false,
}: any) => (
  <Animated.View entering={FadeIn.delay(delay).duration(300)}>
    <TouchableOpacity
      onPress={onPress}
      style={style}
      activeOpacity={0.8}
      disabled={disabled}
    >
      {children}
    </TouchableOpacity>
  </Animated.View>
);

export default function ReasonStepScreen() {
  const { colors } = useTheme();
  const styles = makeStyles(colors);
  const router = useRouter();
  const { t } = useTranslation();
  const [selectedReasons, setSelectedReasons] = useState<string[]>([]);

  const progressBarStyle = useAnimatedStyle(() => ({
    width: withTiming(`${(5 / 15) * 100}%`, { duration: 400 }),
  }));

  const toggleReason = (reason: string) => {
    setSelectedReasons(prev =>
      prev.includes(reason) ? prev.filter(r => r !== reason) : [...prev, reason]
    );
  };

  const handleContinue = () => {
    if (selectedReasons.length > 0) {
      onboardingStore.setReasons(selectedReasons);
      router.push('/onboarding/frequency');
    }
  };

  return (
    <SafeAreaView style={styles.root} edges={['top', 'bottom']}>
      {/* Header */}
      <View style={styles.header}>
        <Animated.View entering={FadeInDown.delay(200).springify()}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <Ionicons name="arrow-back" size={24} color={colors.textMuted} />
          </TouchableOpacity>
        </Animated.View>

        <View style={styles.progressContainer}>
          <View style={styles.progressBarBg}>
            <Animated.View style={[styles.progressBarFill, progressBarStyle]} />
          </View>
        </View>

        <View style={{ width: 40 }} />
      </View>

      <ScrollView style={styles.content} contentContainerStyle={{ paddingBottom: 40 }}>
        <Animated.Text style={styles.title} entering={FadeInDown.delay(400).springify()}>
          {t('onboarding.reason.title')}
        </Animated.Text>
        <Animated.Text style={styles.subtitle} entering={FadeInDown.delay(500).springify()}>
          {t('onboarding.reason.subtitle')}
        </Animated.Text>

        <View style={styles.optionsContainer}>
          {REASONS.map((item, index) => {
            const isSelected = selectedReasons.includes(item.id);
            return (
              <Animated.View
                key={item.id}
                entering={FadeInDown.delay(600 + index * 80).springify()}
              >
                <TouchableOpacity
                  style={[
                    styles.optionCard,
                    isSelected && styles.selectedOptionCard,
                  ]}
                  activeOpacity={0.7}
                  onPress={() => toggleReason(item.id)}
                >
                  <Text style={styles.optionText}>{t(`onboarding.reason.${item.key}`)}</Text>
                  <View
                    style={[
                      styles.radioCircle,
                      isSelected && styles.radioCircleSelected,
                    ]}
                  >
                    {isSelected && <View style={styles.radioDot} />}
                  </View>
                </TouchableOpacity>
              </Animated.View>
            );
          })}
        </View>
      </ScrollView>

      {/* Footer */}
      <View style={styles.footer}>
        <AnimatedTouchable
          onPress={handleContinue}
          disabled={selectedReasons.length === 0}
          style={[
            styles.continueButton,
            selectedReasons.length === 0 && styles.continueButtonDisabled,
          ]}
          delay={1100}
        >
          <Text
            style={[
              styles.continueButtonText,
              selectedReasons.length === 0 && styles.continueButtonTextDisabled,
            ]}
          >
            {t('onboarding.reason.continue')}
          </Text>
        </AnimatedTouchable>
      </View>
    </SafeAreaView>
  );
}

const makeStyles = (colors: any) => StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 10,
    marginBottom: 20,
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
  },
  progressContainer: {
    flex: 1,
    paddingHorizontal: 20,
  },
  progressBarBg: {
    height: 4,
    backgroundColor: colors.border,
    borderRadius: 2,
    width: '100%',
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: colors.primary,
    borderRadius: 2,
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
  },
  title: {
    color: colors.text,
    fontFamily: Fonts.bold,
    fontSize: 28,
    textAlign: 'center',
    marginBottom: 10,
    lineHeight: 36,
  },
  subtitle: {
    color: colors.textMuted,
    fontFamily: Fonts.regular,
    fontSize: 15,
    textAlign: 'center',
    marginBottom: 40,
  },
  optionsContainer: {
    gap: 12,
  },
  optionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.card,
    paddingHorizontal: 20,
    paddingVertical: 20,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  selectedOptionCard: {
    borderColor: colors.primary,
    backgroundColor: colors.card,
  },
  optionText: {
    color: colors.text,
    fontSize: 16,
    fontFamily: Fonts.medium,
    flex: 1,
    paddingRight: 20,
  },
  radioCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: colors.textSecondary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  radioCircleSelected: {
    borderColor: colors.primary,
  },
  radioDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: colors.primary,
  },
  footer: {
    paddingHorizontal: 20,
    paddingBottom: 20,
    paddingTop: 10,
  },
  continueButton: {
    backgroundColor: colors.primary,
    width: '100%',
    paddingVertical: 18,
    borderRadius: 30,
    alignItems: 'center',
  },
  continueButtonDisabled: {
    backgroundColor: colors.border,
  },
  continueButtonText: {
    color: colors.primaryText,
    fontSize: 16,
    fontFamily: Fonts.bold,
  },
  continueButtonTextDisabled: {
    color: colors.textSecondary,
  },
});