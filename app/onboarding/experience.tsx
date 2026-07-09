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
  withTiming
} from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '@/context/theme';
import { onboardingStore } from '@/store/onboardingStore';

const LEVELS = [
  { id: 'new', key: 'beginner', level: 1 },
  { id: 'few_months', key: 'fewMonths', level: 2 },
  { id: 'year', key: 'oneYear', level: 3 },
  { id: 'years', key: 'years', level: 4 },
  { id: 'competitor', key: 'competitor', level: 5 },
];



export default function ExperienceStepScreen() {
  const { colors } = useTheme();
  const styles = makeStyles(colors);
  const router = useRouter();
  const { t } = useTranslation();
  const [selectedLevel, setSelectedLevel] = useState<string | null>(null);

  // Barres de signal avec styles adaptés
  const SignalBars = ({
    level,
    isSelected,
  }: {
    level: number;
    isSelected: boolean;
  }) => {
    return (
      <View style={styles.signalContainer}>
        {[1, 2, 3, 4, 5].map((i) => {
          const isActive = i <= level;
          return (
            <View
              key={i}
              style={[
                styles.signalBar,
                { height: 8 + i * 4 },
                isActive
                  ? isSelected
                    ? styles.signalBarActiveSelected
                    : styles.signalBarActive
                  : styles.signalBarInactive,
              ]}
            />
          );
        })}
      </View>
    );
  };

  const AnimatedTouchable = ({ onPress, style, children, delay = 0, disabled = false }: any) => (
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

  // Animation de la barre de progression
  const progressBarStyle = useAnimatedStyle(() => {
    return {
      width: withTiming(`${(3 / 15) * 100}%`, { duration: 400 }),
    };
  });

  React.useEffect(() => {
  }, []);

  const handleContinue = () => {
    if (selectedLevel) {
      onboardingStore.setExperienceLevel(selectedLevel);
      router.push('/onboarding/goals');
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
          {t('onboarding.experience.title')}
        </Animated.Text>

        <View style={styles.optionsContainer}>
          {LEVELS.map((item, index) => {
            const isSelected = selectedLevel === item.id;
            return (
              <Animated.View
                key={item.id}
                entering={FadeInDown.delay(500 + index * 100).springify()}
              >
                <TouchableOpacity
                  style={[styles.optionCard, isSelected && styles.selectedOptionCard]}
                  activeOpacity={0.7}
                  onPress={() => setSelectedLevel(item.id)}
                >
                  <Text style={styles.optionText}>{t(`onboarding.experience.${item.key}`)}</Text>
                  <SignalBars level={item.level} isSelected={isSelected} />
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
          disabled={!selectedLevel}
          style={[styles.continueButton, !selectedLevel && styles.continueButtonDisabled]}
          delay={1000}
        >
          <Text
            style={[
              styles.continueButtonText,
              !selectedLevel && styles.continueButtonTextDisabled,
            ]}
          >
            {t('onboarding.experience.continue')}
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
    marginBottom: 30,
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
    backgroundColor: colors.primary, // Accent coach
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
    marginBottom: 40,
    lineHeight: 38,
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
    borderColor: colors.primary, // Bordure verte pour la sélection
    backgroundColor: colors.card,
  },
  optionText: {
    color: colors.text,
    fontSize: 15,
    fontFamily: Fonts.medium,
    flex: 1,
    paddingRight: 10,
  },
  signalContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    height: 28,
    gap: 3,
  },
  signalBar: {
    width: 4,
    borderRadius: 2,
  },
  signalBarInactive: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: colors.textSecondary,
  },
  signalBarActive: {
    backgroundColor: colors.text,
  },
  signalBarActiveSelected: {
    backgroundColor: colors.primary, // Barres actives en vert
  },
  footer: {
    paddingHorizontal: 20,
    paddingBottom: 20,
    paddingTop: 10,
  },
  continueButton: {
    backgroundColor: colors.primary, // Bouton principal vert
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