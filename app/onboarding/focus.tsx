import { globalStyles } from '@/constants/globalStyles';
import { Fonts } from '@/constants/theme';
import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import React, { useState } from 'react';
import {
  Dimensions,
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

const { width } = Dimensions.get('window');

const FOCUS_AREAS = [
  'back', 'arms', 'shoulders',
  'abs', 'chest', 'legs',
  'glutes', 'full_body',
];

const AnimatedTouchable = ({ onPress, style, children, delay = 0, disabled = false }: any) => (
  <Animated.View entering={FadeIn.delay(delay).duration(300)}>
    <TouchableOpacity onPress={onPress} style={style} activeOpacity={0.8} disabled={disabled}>
      {children}
    </TouchableOpacity>
  </Animated.View>
);

export default function FocusStepScreen() {
  const { colors } = useTheme();
  const styles = makeStyles(colors);
  const router = useRouter();
  const { t } = useTranslation();
  const [selectedAreas, setSelectedAreas] = useState<string[]>([]);

  const toggleArea = (area: string) => {
    if (area === 'full_body') {
      if (selectedAreas.includes('full_body')) {
        setSelectedAreas([]);
      } else {
        setSelectedAreas(FOCUS_AREAS);
      }
      return;
    }

    let newSelection = [...selectedAreas];

    if (newSelection.includes('full_body')) {
      newSelection = newSelection.filter(a => a !== 'full_body');
    }

    if (newSelection.includes(area)) {
      newSelection = newSelection.filter(a => a !== area);
    } else {
      newSelection.push(area);
    }

    const allIndividualAreas = FOCUS_AREAS.filter(a => a !== 'full_body');
    const hasAll = allIndividualAreas.every(a => newSelection.includes(a));

    if (hasAll && !newSelection.includes('full_body')) {
      newSelection.push('full_body');
    }

    setSelectedAreas(newSelection);
  };

  const handleContinue = () => {
    if (selectedAreas.length > 0) {
      onboardingStore.setFocusAreas(selectedAreas);
      router.push('/onboarding/push');
    }
  };

  const isAnySelected = selectedAreas.length > 0;

  const progressBarStyle = useAnimatedStyle(() => ({
    width: withTiming(`${(10 / 15) * 100}%`, { duration: 400 }),
  }));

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
          {t('onboarding.focus.title')}
        </Animated.Text>

        <Animated.View style={styles.pillsContainer} entering={FadeInDown.delay(500).springify()}>
          {FOCUS_AREAS.map((area, index) => {
            const isSelected = selectedAreas.includes(area);
            return (
              <TouchableOpacity
                key={area}
                style={[styles.pill, isSelected ? styles.pillSelected : styles.pillUnselected]}
                onPress={() => toggleArea(area)}
                activeOpacity={0.7}
              >
                <Text style={[styles.pillText, isSelected ? styles.pillTextSelected : styles.pillTextUnselected]}>
                  {t(`onboarding.focus.${area === 'full_body' ? 'fullBody' : area}`)}
                </Text>
              </TouchableOpacity>
            );
          })}
        </Animated.View>

        {/* Modèles anatomiques */}
        <View style={styles.modelsContainer}>
          <Animated.View style={styles.modelPlaceholder} entering={FadeInDown.delay(600).springify()}>
            <Image
              source={{ uri: 'https://images.unsplash.com/photo-1581009146145-b5ef050c2e1e?q=80&w=400&auto=format&fit=crop' }}
              style={[styles.modelImage, !isAnySelected && styles.dimmedModel]}
              contentFit="cover"
            />
          </Animated.View>
          <Animated.View style={styles.modelPlaceholder} entering={FadeInDown.delay(650).springify()}>
            <Image
              source={{ uri: 'https://images.unsplash.com/photo-1571019614242-c5c5dee9f50b?q=80&w=400&auto=format&fit=crop' }}
              style={[styles.modelImage, !isAnySelected && styles.dimmedModel]}
              contentFit="cover"
            />
          </Animated.View>

          {!isAnySelected && (
            <Animated.View style={styles.overlayNote} entering={FadeIn.delay(700)}>
              <Text style={styles.noteText}>{t('onboarding.focus.subtitle')}</Text>
            </Animated.View>
          )}
        </View>
      </View>

      {/* Footer */}
      <View style={styles.footer}>
        <AnimatedTouchable
          onPress={handleContinue}
          disabled={selectedAreas.length === 0}
          style={[styles.continueButton, selectedAreas.length === 0 && styles.continueButtonDisabled]}
          delay={1000}
        >
          <Text style={[styles.continueButtonText, selectedAreas.length === 0 && styles.continueButtonTextDisabled]}>
            {t('onboarding.focus.continue')}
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
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  title: {
    color: colors.text,
    fontFamily: Fonts.bold,
    fontSize: 26,
    marginBottom: 30,
  },
  pillsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 12,
    marginBottom: 40,
  },
  pill: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 30,
    borderWidth: 1,
  },
  pillUnselected: {
    backgroundColor: colors.card,
    borderColor: 'transparent',
  },
  pillSelected: {
    backgroundColor: 'transparent',
    borderColor: colors.primary,
  },
  pillText: {
    fontSize: 15,
    fontFamily: Fonts.semiBold,
  },
  pillTextUnselected: {
    color: colors.text,
  },
  pillTextSelected: {
    color: colors.primary,
  },
  modelsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    flex: 1,
    position: 'relative',
  },
  modelPlaceholder: {
    width: '48%',
    height: '90%',
    backgroundColor: '#111111',
    borderRadius: 20,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#222',
  },
  modelImage: {
    width: '100%',
    height: '100%',
  },
  dimmedModel: {
    opacity: 0.3,
  },
  overlayNote: {
    position: 'absolute',
    top: '50%',
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  noteText: {
    color: colors.textMuted,
    fontFamily: Fonts.medium,
    backgroundColor: 'rgba(10,10,10,0.8)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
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