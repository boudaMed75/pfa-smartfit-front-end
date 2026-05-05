import { globalStyles } from '@/constants/globalStyles';
import { Fonts } from '@/constants/theme';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Dimensions, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Animated, {
  FadeIn,
  FadeInDown,
  ZoomIn,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '@/context/theme';
import { onboardingStore } from '@/store/onboardingStore';

const { width } = Dimensions.get('window');

const GOALS = [
  { id: 'muscle', label: 'Build Muscle', icon: 'barbell-outline', bgColor: '#FADBD8', iconColor: '#000000' },
  { id: 'strength', label: 'Gain Strength', icon: 'fitness-outline', bgColor: '#D1F2EB', iconColor: '#000000' },
  { id: 'weight', label: 'Lose Weight', icon: 'nutrition-outline', bgColor: '#D4EFDF', iconColor: '#000000' },
  { id: 'fundamentals', label: 'Fundamentals', icon: 'accessibility-outline', bgColor: '#FDEBD0', iconColor: '#000000' },
  { id: 'conditioning', label: 'Conditioning', icon: 'walk-outline', bgColor: '#E8DAEF', iconColor: '#000000' },
  { id: 'sport', label: 'Sport', icon: 'football-outline', bgColor: '#FCF3CF', iconColor: '#000000' },
];

const AnimatedTouchable = ({ onPress, style, children, delay = 0, disabled = false }: any) => (
  <Animated.View entering={FadeIn.delay(delay).duration(300)}>
    <TouchableOpacity onPress={onPress} style={style} activeOpacity={0.8} disabled={disabled}>
      {children}
    </TouchableOpacity>
  </Animated.View>
);

export default function GoalsStepScreen() {
  const { colors } = useTheme();
  const styles = makeStyles(colors);
  const router = useRouter();
  const [selectedGoals, setSelectedGoals] = useState<string[]>([]);

  // Animation de la barre de progression
  const progressBarStyle = useAnimatedStyle(() => {
    return {
      width: withTiming(`${(4 / 15) * 100}%`, { duration: 400 }),
    };
  });

  React.useEffect(() => {
  }, []);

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

      <View style={styles.content}>
        <Animated.Text style={styles.title} entering={FadeInDown.delay(400).springify()}>
          What are your goals?
        </Animated.Text>
        <Animated.Text style={styles.subtitle} entering={FadeInDown.delay(500).springify()}>
          Select as many as you like.
        </Animated.Text>

        <View style={styles.gridContainer}>
          {GOALS.map((goal, index) => {
            const isSelected = selectedGoals.includes(goal.id);
            return (
              <Animated.View
                key={goal.id}
                style={styles.goalCardWrapper}
                entering={ZoomIn.delay(600 + index * 80).springify().damping(12)}
              >
                <TouchableOpacity
                  style={[styles.goalCard, isSelected && styles.selectedGoalCard]}
                  activeOpacity={0.8}
                  onPress={() => toggleGoal(goal.id)}
                >
                  <View
                    style={[
                      styles.iconCircle,
                      { backgroundColor: goal.bgColor },
                      isSelected && { borderColor: '#00ff88', borderWidth: 2 },
                    ]}
                  >
                    <Ionicons
                      name={goal.icon as any}
                      size={32}
                      color={goal.iconColor}
                    />
                  </View>
                  <Text style={[styles.goalLabel, isSelected && styles.goalLabelSelected]}>
                    {goal.label}
                  </Text>
                  {isSelected && (
                    <View style={styles.checkOverlay}>
                      <Ionicons name="checkmark-circle" size={24} color={colors.primary} />
                    </View>
                  )}
                </TouchableOpacity>
              </Animated.View>
            );
          })}
        </View>
      </View>

      {/* Footer */}
      <View style={styles.footer}>
        <AnimatedTouchable
          onPress={handleContinue}
          disabled={selectedGoals.length === 0}
          style={[
            styles.continueButton,
            selectedGoals.length === 0 && styles.continueButtonDisabled,
          ]}
          delay={1000}
        >
          <Text
            style={[
              styles.continueButtonText,
              selectedGoals.length === 0 && styles.continueButtonTextDisabled,
            ]}
          >
            Continue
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
    backgroundColor: colors.primary,
    borderRadius: 2,
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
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
    fontSize: 14,
    fontFamily: Fonts.regular,
    textAlign: 'center',
    marginBottom: 40,
  },
  gridContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 15,
  },
  goalCardWrapper: {
    width: (width - 55) / 2,
  },
  goalCard: {
    width: '100%',
    backgroundColor: '#1A1A1C',
    borderRadius: 16,
    paddingVertical: 30,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: 'transparent',
    position: 'relative',
  },
  selectedGoalCard: {
    borderColor: colors.primary,
    backgroundColor: '#222224',
  },
  iconCircle: {
    width: 70,
    height: 70,
    borderRadius: 35,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 15,
  },
  goalLabel: {
    color: '#E0E0E0',
    fontSize: 14,
    fontFamily: Fonts.semiBold,
    textAlign: 'center',
  },
  goalLabelSelected: {
    color: colors.primary,
  },
  checkOverlay: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: '#000000CC',
    borderRadius: 12,
    padding: 2,
  },
  footer: {
    paddingHorizontal: 20,
    paddingBottom: 20,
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