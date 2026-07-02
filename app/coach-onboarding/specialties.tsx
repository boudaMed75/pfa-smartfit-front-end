import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import Animated, { FadeIn, FadeInDown, useAnimatedStyle, withTiming } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '@/context/theme';
import { Fonts } from '@/constants/theme';
import { coachOnboardingStore } from '@/store/coachOnboardingStore';

const SPECIALTIES = [
  { id: 'musculation', label: 'Musculation & Force', icon: 'barbell-outline' },
  { id: 'cardio', label: 'Cardio & Endurance', icon: 'pulse-outline' },
  { id: 'yoga', label: 'Yoga & Flexibilité', icon: 'body-outline' },
  { id: 'weightloss', label: 'Perte de Poids', icon: 'flame-outline' },
  { id: 'nutrition', label: 'Nutrition & Diététique', icon: 'nutrition-outline' },
  { id: 'crossfit', label: 'CrossFit', icon: 'fitness-outline' },
];

export default function SpecialtiesScreen() {
  const { colors } = useTheme();
  const styles = makeStyles(colors);
  const router = useRouter();
  const [selected, setSelected] = useState<string[]>([]);

  const toggleSelection = (id: string) => {
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const progressBarStyle = useAnimatedStyle(() => {
    return {
      width: withTiming(`${(1 / 4) * 100}%`, { duration: 400 }),
    };
  });

  const handleContinue = () => {
    if (selected.length > 0) {
      coachOnboardingStore.setSpecialties(selected);
      router.push('/coach-onboarding/experience');
    }
  };

  return (
    <SafeAreaView style={styles.root} edges={['top', 'bottom']}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color={colors.textMuted} />
        </TouchableOpacity>

        <View style={styles.progressContainer}>
          <View style={styles.progressBarBg}>
            <Animated.View style={[styles.progressBarFill, progressBarStyle]} />
          </View>
        </View>

        <View style={{ width: 40 }} />
      </View>

      <ScrollView style={styles.content} contentContainerStyle={{ paddingBottom: 40 }}>
        <Animated.Text style={styles.title} entering={FadeInDown.delay(200).springify()}>
          Quelles sont vos spécialités ?
        </Animated.Text>
        <Animated.Text style={styles.subtitle} entering={FadeInDown.delay(300).springify()}>
          Sélectionnez les domaines dans lesquels vous excellez.
        </Animated.Text>

        <View style={styles.optionsContainer}>
          {SPECIALTIES.map((item, index) => {
            const isSelected = selected.includes(item.id);
            return (
              <Animated.View
                key={item.id}
                entering={FadeInDown.delay(400 + index * 100).springify()}
              >
                <TouchableOpacity
                  style={[styles.optionCard, isSelected && styles.selectedOptionCard]}
                  activeOpacity={0.7}
                  onPress={() => toggleSelection(item.id)}
                >
                  <View style={[styles.iconWrap, isSelected && styles.selectedIconWrap]}>
                    <Ionicons name={item.icon as any} size={24} color={isSelected ? colors.primary : colors.text} />
                  </View>
                  <Text style={styles.optionText}>{item.label}</Text>
                  <View style={styles.checkWrap}>
                    {isSelected && <Ionicons name="checkmark-circle" size={24} color={colors.primary} />}
                  </View>
                </TouchableOpacity>
              </Animated.View>
            );
          })}
        </View>
      </ScrollView>

      {/* Footer */}
      <View style={styles.footer}>
        <Animated.View entering={FadeIn.delay(1000).duration(300)}>
          <TouchableOpacity
            style={[styles.continueButton, selected.length === 0 && styles.continueButtonDisabled]}
            onPress={handleContinue}
            disabled={selected.length === 0}
            activeOpacity={0.8}
          >
            <Text style={[styles.continueButtonText, selected.length === 0 && styles.continueButtonTextDisabled]}>
              Continuer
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
    marginBottom: 10,
  },
  subtitle: {
    color: colors.textSecondary,
    fontFamily: Fonts.medium,
    fontSize: 16,
    marginBottom: 30,
  },
  optionsContainer: {
    gap: 12,
  },
  optionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.card,
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  selectedOptionCard: {
    borderColor: colors.primary,
    backgroundColor: `${colors.primary}10`, // légère teinte
  },
  iconWrap: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.background,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  selectedIconWrap: {
    backgroundColor: `${colors.primary}20`,
  },
  optionText: {
    color: colors.text,
    fontSize: 16,
    fontFamily: Fonts.medium,
    flex: 1,
  },
  checkWrap: {
    width: 24,
    alignItems: 'flex-end',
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
    color: colors.background,
    fontSize: 16,
    fontFamily: Fonts.bold,
  },
  continueButtonTextDisabled: {
    color: colors.textSecondary,
  },
});
