import React, { useState } from 'react';
import { Dimensions, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import Animated, {
  FadeIn,
  FadeInDown,
  useAnimatedStyle,
  withTiming,
  withSpring,
} from 'react-native-reanimated';

import { Fonts } from '@/constants/theme';
import { useTheme } from '@/context/theme';
import { onboardingStore } from '@/store/onboardingStore';

const { width } = Dimensions.get('window');

const GOALS = [
  { id: 'muscle', key: 'muscle', icon: 'barbell-outline', bgColor: '#FADBD8', iconColor: '#000000' },
  { id: 'strength', key: 'strength', icon: 'fitness-outline', bgColor: '#D1F2EB', iconColor: '#000000' },
  { id: 'weight', key: 'weight', icon: 'nutrition-outline', bgColor: '#D4EFDF', iconColor: '#000000' },
  { id: 'fundamentals', key: 'fundamentals', icon: 'accessibility-outline', bgColor: '#FDEBD0', iconColor: '#000000' },
  { id: 'conditioning', key: 'conditioning', icon: 'walk-outline', bgColor: '#E8DAEF', iconColor: '#000000' },
  { id: 'sport', key: 'sport', icon: 'football-outline', bgColor: '#FCF3CF', iconColor: '#000000' },
];

const GoalCard = ({
  goal,
  isSelected,
  onPress,
  delay,
  styles
}: {
  goal: typeof GOALS[0],
  isSelected: boolean,
  onPress: () => void,
  delay: number,
  styles: any
}) => {
  const { colors } = useTheme();
  const { t } = useTranslation();

  const animatedStyle = useAnimatedStyle(() => {
    return {
      transform: [
        { scale: withSpring(isSelected ? 1.05 : 1, { damping: 15, stiffness: 200 }) }
      ],
      borderColor: withTiming(isSelected ? colors.primary : 'transparent', { duration: 300 }),
      backgroundColor: withTiming(isSelected ? `${colors.primary}15` : colors.card, { duration: 300 })
    };
  });

  return (
    <Animated.View style={styles.goalCardWrapper} entering={FadeInDown.delay(delay).duration(400)}>
      <TouchableOpacity activeOpacity={0.9} onPress={onPress}>
        <Animated.View style={[styles.goalCard, animatedStyle]}>
          <View
            style={[
              styles.iconCircle,
              { backgroundColor: goal.bgColor },
              isSelected && { borderColor: colors.primary, borderWidth: 2 },
            ]}
          >
            <Ionicons name={goal.icon as any} size={32} color={goal.iconColor} />
          </View>
          <Text style={[styles.goalLabel, { color: isSelected ? colors.primary : colors.textMuted }]}>
            {t(`onboarding.goals.${goal.key}`)}
          </Text>
          {isSelected && (
            <View style={styles.checkOverlay}>
              <Ionicons name="checkmark-circle" size={24} color={colors.primary} />
            </View>
          )}
        </Animated.View>
      </TouchableOpacity>
    </Animated.View>
  );
};

export default function GoalsStepScreen() {
  const { colors } = useTheme();
  const styles = makeStyles(colors);
  const router = useRouter();
  const { t } = useTranslation();
  const [selectedGoals, setSelectedGoals] = useState<string[]>([]);

  // Animation de la barre de progression
  const progressBarStyle = useAnimatedStyle(() => {
    return {
      width: withTiming(`${(4 / 15) * 100}%`, { duration: 400 }),
    };
  });

  const toggleGoal = (id: string) => {
    setSelectedGoals(prev =>
      prev.includes(id) ? prev.filter(g => g !== id) : [...prev, id]
    );
  };

  const handleContinue = () => {
    if (selectedGoals.length > 0) {
      onboardingStore.setGoals(selectedGoals);
      router.push('/onboarding/reason');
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

      <ScrollView 
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        style={styles.scrollView}
      >
        <Animated.Text style={styles.title} entering={FadeInDown.delay(300).springify()}>
          {t('onboarding.goals.title')}
        </Animated.Text>
        <Animated.Text style={styles.subtitle} entering={FadeInDown.delay(400).springify()}>
          {t('onboarding.goals.subtitle')}
        </Animated.Text>

        <View style={styles.gridContainer}>
          {GOALS.map((goal, index) => (
            <GoalCard
              key={goal.id}
              goal={goal}
              isSelected={selectedGoals.includes(goal.id)}
              onPress={() => toggleGoal(goal.id)}
              delay={500 + index * 50}
              styles={styles}
            />
          ))}
        </View>
      </ScrollView>

      {/* Footer */}
      <View style={styles.footer}>
        <Animated.View entering={FadeIn.delay(800).duration(300)}>
          <TouchableOpacity
            onPress={handleContinue}
            disabled={selectedGoals.length === 0}
            style={[
              styles.continueButton,
              { backgroundColor: selectedGoals.length > 0 ? colors.primary : colors.border },
            ]}
            activeOpacity={0.8}
          >
            <Text
              style={[
                styles.continueButtonText,
                { color: selectedGoals.length > 0 ? colors.primaryText : colors.textSecondary },
              ]}
            >
              {t('onboarding.goals.continue')}
            </Text>
          </TouchableOpacity>
        </Animated.View>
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
    marginBottom: 10,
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
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingBottom: 40,
    alignItems: 'center',
  },
  title: {
    color: colors.text,
    fontSize: 28,
    fontFamily: Fonts.bold,
    textAlign: 'center',
    marginBottom: 10,
  },
  subtitle: {
    color: colors.textMuted,
    fontSize: 15,
    fontFamily: Fonts.regular,
    textAlign: 'center',
    marginBottom: 30,
  },
  gridContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 15,
    width: '100%',
  },
  goalCardWrapper: {
    width: (width - 55) / 2, // 55 = 20 padding left + 20 padding right + 15 gap
  },
  goalCard: {
    width: '100%',
    borderRadius: 16,
    paddingVertical: 25,
    paddingHorizontal: 10,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    position: 'relative',
  },
  iconCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 15,
  },
  goalLabel: {
    fontSize: 14,
    fontFamily: Fonts.semiBold,
    textAlign: 'center',
  },
  checkOverlay: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: 'transparent',
    borderRadius: 12,
  },
  footer: {
    paddingHorizontal: 20,
    paddingBottom: 20,
    paddingTop: 10,
  },
  continueButton: {
    width: '100%',
    paddingVertical: 18,
    borderRadius: 30,
    alignItems: 'center',
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 5,
    elevation: 5,
  },
  continueButtonText: {
    fontSize: 16,
    fontFamily: Fonts.bold,
  },
});