import { globalStyles } from '@/constants/globalStyles';
import { Fonts } from '@/constants/theme';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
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
  { id: 'full', key: 'fullGym', icon: 'format-list-checks' as any },
  { id: 'barbells', key: 'barbells', icon: 'weight' as any },
  { id: 'dumbbells', key: 'dumbbells', icon: 'dumbbell' as any },
  { id: 'kettlebells', key: 'kettlebells', icon: 'kettlebell' as any },
  { id: 'machines', key: 'machines', icon: 'weight-lifter' as any },
  { id: 'none', key: 'none', icon: 'run' as any },
];

const AnimatedTouchable = ({ onPress, style, children, delay = 0, disabled = false }: any) => (
  <Animated.View entering={FadeIn.delay(delay).duration(300)}>
    <TouchableOpacity onPress={onPress} style={style} activeOpacity={0.8} disabled={disabled}>
      {children}
    </TouchableOpacity>
  </Animated.View>
);

export default function EquipmentStepScreen() {
  const { colors } = useTheme();
  const styles = makeStyles(colors);
  const router = useRouter();
  const { t } = useTranslation();
  const [selectedItems, setSelectedItems] = useState<string[]>([]);

  const toggleItem = (id: string) => {
    if (id === 'none') {
      setSelectedItems(prev => prev.includes('none') ? [] : ['none']);
      return;
    }

    setSelectedItems(prev => {
      let newSelection = prev.filter(item => item !== 'none');
      if (newSelection.includes(id)) {
        return newSelection.filter(item => item !== id);
      } else {
        return [...newSelection, id];
      }
    });
  };

  const progressBarStyle = useAnimatedStyle(() => ({
    width: withTiming(`${(9 / 15) * 100}%`, { duration: 400 }),
  }));

  const handleContinue = () => {
    if (selectedItems.length > 0) {
      onboardingStore.setEquipment(selectedItems);
      router.push('/onboarding/focus');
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
          {t('onboarding.equipment.title')}
        </Animated.Text>
        <Animated.Text style={styles.subtitle} entering={FadeInDown.delay(500).springify()}>
          {t('onboarding.equipment.subtitle')}
        </Animated.Text>

        <View style={styles.optionsContainer}>
          {OPTIONS.map((option, index) => {
            const isSelected = selectedItems.includes(option.id);
            return (
              <Animated.View
                key={option.id}
                entering={FadeInDown.delay(600 + index * 80).springify()}
              >
                <TouchableOpacity
                  style={[styles.optionCard, isSelected && styles.selectedOptionCard]}
                  activeOpacity={0.7}
                  onPress={() => toggleItem(option.id)}
                >
                  <View style={styles.iconContainer}>
                    <MaterialCommunityIcons
                      name={option.icon}
                      size={24}
                      color={isSelected ? '#00ff88' : '#888'}
                    />
                  </View>
                  <Text style={[styles.optionText, isSelected && styles.selectedOptionText]}>
                    {t(`onboarding.equipment.${option.key}`)}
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
          disabled={selectedItems.length === 0}
          style={[styles.continueButton, selectedItems.length === 0 && styles.continueButtonDisabled]}
          delay={1100}
        >
          <Text style={[styles.continueButtonText, selectedItems.length === 0 && styles.continueButtonTextDisabled]}>
            {t('onboarding.equipment.continue')}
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
    lineHeight: 38,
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
    backgroundColor: colors.card,
    paddingHorizontal: 20,
    paddingVertical: 18,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  selectedOptionCard: {
    borderColor: colors.primary,
    backgroundColor: colors.card,
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.card,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  optionText: {
    color: colors.text,
    fontSize: 16,
    fontFamily: Fonts.medium,
  },
  selectedOptionText: {
    color: colors.text,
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