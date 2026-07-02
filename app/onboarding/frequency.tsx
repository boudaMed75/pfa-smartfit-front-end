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

const OPTIONS = [
  { id: 1, days: '1', subtitle: 'Good' },
  { id: 2, days: '2', subtitle: 'Promising' },
  { id: 3, days: '3', subtitle: 'Recommended' },
  { id: 4, days: '4', subtitle: 'Recommended' },
  { id: 5, days: '5', subtitle: 'Recommended' },
  { id: 6, days: '6', subtitle: 'Impressive' },
  { id: 7, days: '7', subtitle: 'Unstoppable' },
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

export default function FrequencyStepScreen() {
  const { colors } = useTheme();
  const styles = makeStyles(colors);
  const router = useRouter();
  const { t } = useTranslation();
  const [selectedId, setSelectedId] = useState<number | null>(null);

  const progressBarStyle = useAnimatedStyle(() => ({
    width: withTiming(`${(6 / 15) * 100}%`, { duration: 400 }),
  }));

  const handleContinue = () => {
    if (selectedId) {
      onboardingStore.setFrequency(selectedId);
      router.push('/onboarding/duration');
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
          {t('onboarding.frequency.title')}
        </Animated.Text>
        <Animated.Text style={styles.subtitle} entering={FadeInDown.delay(500).springify()}>
          {t('onboarding.frequency.subtitle')}
        </Animated.Text>

        <View style={styles.optionsContainer}>
          {OPTIONS.map((option, index) => {
            const isSelected = selectedId === option.id;
            return (
              <Animated.View
                key={option.id}
                entering={FadeInDown.delay(600 + index * 80).springify()}
              >
                <TouchableOpacity
                  style={[
                    styles.optionCard,
                    isSelected && styles.selectedOptionCard,
                  ]}
                  activeOpacity={0.7}
                  onPress={() => setSelectedId(option.id)}
                >
                  <Text
                    style={[
                      styles.optionText,
                      isSelected && styles.selectedOptionText,
                    ]}
                  >
                    {t(`onboarding.frequency.${option.days}`)}
                  </Text>
                  <Text
                    style={[
                      styles.optionSubtitle,
                      isSelected && styles.selectedOptionSubtitle,
                    ]}
                  >
                    {t(`onboarding.frequency.${option.days}_sub`)}
                  </Text>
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
          disabled={!selectedId}
          style={[
            styles.continueButton,
            !selectedId && styles.continueButtonDisabled,
          ]}
          delay={1000}
        >
          <Text
            style={[
              styles.continueButtonText,
              !selectedId && styles.continueButtonTextDisabled,
            ]}
          >
            {t('onboarding.frequency.continue')}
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
    fontSize: 26,
    textAlign: 'center',
    marginBottom: 10,
    lineHeight: 34,
  },
  subtitle: {
    color: colors.textMuted,
    fontFamily: Fonts.regular,
    fontSize: 15,
    textAlign: 'center',
    marginBottom: 30,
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
  },
  selectedOptionText: {
    color: colors.text,
  },
  optionSubtitle: {
    color: colors.textSecondary,
    fontSize: 14,
    fontFamily: Fonts.regular,
  },
  selectedOptionSubtitle: {
    color: colors.primary,
    fontFamily: Fonts.medium,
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