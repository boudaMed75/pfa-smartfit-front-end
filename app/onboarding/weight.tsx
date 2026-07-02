import React, { useRef, useState, useEffect } from 'react';
import {
  Dimensions,
  NativeScrollEvent,
  NativeSyntheticEvent,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import Animated, {
  FadeIn,
  FadeInDown,
  ZoomIn,
  useAnimatedStyle,
  withTiming,
} from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';

import { Fonts } from '@/constants/theme';
import { useTheme } from '@/context/theme';
import { onboardingStore } from '@/store/onboardingStore';

const { width } = Dimensions.get('window');
const ITEM_HEIGHT = 60; // hauteur d'un élément du picker
const VISIBLE_ITEMS = 3; // nombre d'éléments visibles

// Génération des listes en fonction du système
const METRIC_INT_RANGE = [40, 140];
const IMPERIAL_INT_RANGE = [80, 300];
const DECIMAL_RANGE = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];

const AnimatedTouchable = ({
  onPress,
  style,
  children,
  disabled = false,
  delay = 0,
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

export default function WeightStepScreen() {
  const { colors } = useTheme();
  const styles = makeStyles(colors);
  const router = useRouter();
  const { t } = useTranslation();

  const [system, setSystem] = useState<'metric' | 'imperial'>('metric');
  const [weightInt, setWeightInt] = useState(75);
  const [weightDec, setWeightDec] = useState(0);

  const intScrollRef = useRef<ScrollView>(null);
  const decScrollRef = useRef<ScrollView>(null);

  const progressBarStyle = useAnimatedStyle(() => {
    return {
      width: withTiming(`${(2 / 15) * 100}%`, { duration: 400 }),
    };
  });

  const getIntRange = (sys = system) => sys === 'metric' ? METRIC_INT_RANGE : IMPERIAL_INT_RANGE;

  const intList = Array.from({ length: getIntRange()[1] - getIntRange()[0] + 1 }, (_, i) => i + getIntRange()[0]);
  const decList = DECIMAL_RANGE;

  useEffect(() => {
    setTimeout(() => {
      const intIndex = weightInt - getIntRange()[0];
      intScrollRef.current?.scrollTo({ y: intIndex * ITEM_HEIGHT, animated: false });
      decScrollRef.current?.scrollTo({ y: weightDec * ITEM_HEIGHT, animated: false });
    }, 100);
  }, []);

  const handleSystemChange = (newSystem: 'metric' | 'imperial') => {
    if (newSystem === system) return;
    
    setSystem(newSystem);

    const currentWeightInKg = system === 'metric' 
      ? weightInt + (weightDec / 10) 
      : (weightInt + (weightDec / 10)) / 2.20462;
      
    const newTargetWeight = newSystem === 'metric' 
      ? currentWeightInKg 
      : currentWeightInKg * 2.20462;

    const [min, max] = getIntRange(newSystem);
    let clampedInt = Math.floor(newTargetWeight);
    clampedInt = Math.min(max, Math.max(min, clampedInt));
    
    let newDec = Math.round((newTargetWeight - clampedInt) * 10);
    if (newDec === 10) { newDec = 0; clampedInt += 1; }

    setWeightInt(clampedInt);
    setWeightDec(newDec);

    setTimeout(() => {
      intScrollRef.current?.scrollTo({ y: (clampedInt - min) * ITEM_HEIGHT, animated: true });
      decScrollRef.current?.scrollTo({ y: newDec * ITEM_HEIGHT, animated: true });
    }, 100);
  };

  const handleIntScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const offsetY = event.nativeEvent.contentOffset.y;
    const index = Math.round(offsetY / ITEM_HEIGHT);
    const [min, max] = getIntRange();
    const newVal = Math.min(max, Math.max(min, index + min));
    if (newVal !== weightInt) setWeightInt(newVal);
  };

  const handleDecScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const offsetY = event.nativeEvent.contentOffset.y;
    const index = Math.round(offsetY / ITEM_HEIGHT);
    const newVal = Math.min(9, Math.max(0, index));
    if (newVal !== weightDec) setWeightDec(newVal);
  };

  const handleContinue = () => {
    const value = parseFloat(`${weightInt}.${weightDec}`);
    onboardingStore.setWeight(value, system === 'metric' ? 'kg' : 'lbs');
    router.push('/onboarding/experience');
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
          {t('onboarding.weight.title')}
        </Animated.Text>

        {/* Toggle système */}
        <Animated.View style={styles.toggleContainer} entering={ZoomIn.delay(600).springify()}>
          <TouchableOpacity
            style={[styles.toggleButton, system === 'metric' && styles.toggleButtonActive]}
            onPress={() => handleSystemChange('metric')}
          >
            <Text style={[styles.toggleText, system === 'metric' && styles.toggleTextActive]}>
              {t('onboarding.weight.metric')}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.toggleButton, system === 'imperial' && styles.toggleButtonActive]}
            onPress={() => handleSystemChange('imperial')}
          >
            <Text style={[styles.toggleText, system === 'imperial' && styles.toggleTextActive]}>
              {t('onboarding.weight.imperial')}
            </Text>
          </TouchableOpacity>
        </Animated.View>

        {/* Affichage du poids au dessus du picker (Ancien design conservé) */}
        <Animated.View style={styles.displayBox} entering={FadeIn.delay(700)}>
          <Text style={styles.displayText}>
            {weightInt} , {weightDec}{' '}
            <Text style={styles.unitText}>{system === 'metric' ? 'kg' : 'lbs'}</Text>
          </Text>
        </Animated.View>

        <View style={{ flex: 1 }} />

        {/* Picker animé 100% fonctionnel */}
        <Animated.View style={styles.pickerContainer} entering={FadeIn.delay(800)}>
          {/* Ligne pour marquer la sélection visuellement (amélioration) */}
          <View style={styles.highlightLine} pointerEvents="none" />
          
          <View style={styles.pickerColumn}>
            <ScrollView
              ref={intScrollRef}
              showsVerticalScrollIndicator={false}
              snapToInterval={ITEM_HEIGHT}
              decelerationRate="fast"
              onScroll={handleIntScroll}
              scrollEventThrottle={16}
              style={{ height: ITEM_HEIGHT * VISIBLE_ITEMS }}
            >
              <View style={{ height: ITEM_HEIGHT }} />
              {intList.map((val) => (
                <View key={`int-${val}`} style={styles.pickerItem}>
                  <Text style={val === weightInt ? styles.pickerTextSelected : styles.pickerTextFaded}>
                    {val}
                  </Text>
                </View>
              ))}
              <View style={{ height: ITEM_HEIGHT }} />
            </ScrollView>
          </View>

          <Text style={styles.pickerComma}>,</Text>

          <View style={styles.pickerColumn}>
            <ScrollView
              ref={decScrollRef}
              showsVerticalScrollIndicator={false}
              snapToInterval={ITEM_HEIGHT}
              decelerationRate="fast"
              onScroll={handleDecScroll}
              scrollEventThrottle={16}
              style={{ height: ITEM_HEIGHT * VISIBLE_ITEMS }}
            >
              <View style={{ height: ITEM_HEIGHT }} />
              {decList.map((val) => (
                <View key={`dec-${val}`} style={styles.pickerItem}>
                  <Text style={val === weightDec ? styles.pickerTextSelected : styles.pickerTextFaded}>
                    {val}
                  </Text>
                </View>
              ))}
              <View style={{ height: ITEM_HEIGHT }} />
            </ScrollView>
          </View>

          <Text style={styles.pickerUnit}>{system === 'metric' ? 'kg' : 'lbs'}</Text>
        </Animated.View>

        <View style={{ flex: 1 }} />
      </View>

      {/* Footer */}
      <View style={styles.footer}>
        <AnimatedTouchable onPress={handleContinue} style={styles.continueButton} delay={900}>
          <Text style={styles.continueButtonText}>{t('onboarding.weight.continue')}</Text>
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
    marginBottom: 40,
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
    fontFamily: Fonts.bold,
    fontSize: 28,
    textAlign: 'center',
    marginBottom: 30,
  },
  toggleContainer: {
    flexDirection: 'row',
    backgroundColor: colors.card,
    borderRadius: 30,
    padding: 4,
    marginBottom: 30,
    width: '100%',
  },
  toggleButton: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
    borderRadius: 30,
  },
  toggleButtonActive: {
    backgroundColor: colors.primary,
  },
  toggleText: {
    color: colors.textMuted,
    fontFamily: Fonts.medium,
    fontSize: 14,
  },
  toggleTextActive: {
    color: colors.background,
    fontFamily: Fonts.semiBold,
  },
  displayBox: {
    backgroundColor: colors.card,
    width: '100%',
    paddingVertical: 20,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 20,
  },
  displayText: {
    color: colors.text,
    fontSize: 32,
    fontFamily: Fonts.bold,
  },
  unitText: {
    fontSize: 20,
    color: colors.textMuted,
    fontFamily: Fonts.medium,
  },
  pickerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  highlightLine: {
    position: 'absolute',
    top: ITEM_HEIGHT,
    height: ITEM_HEIGHT,
    width: width * 0.5,
    borderTopWidth: 2,
    borderBottomWidth: 2,
    borderColor: colors.border,
    zIndex: -1,
  },
  pickerColumn: {
    width: 80,
    alignItems: 'center',
  },
  pickerItem: {
    justifyContent: 'center',
    alignItems: 'center',
    height: ITEM_HEIGHT,
  },
  pickerTextSelected: {
    color: colors.text,
    fontSize: 32,
    fontFamily: Fonts.bold,
  },
  pickerTextFaded: {
    color: colors.textSecondary,
    fontSize: 24,
    fontFamily: Fonts.semiBold,
  },
  pickerComma: {
    color: colors.text,
    fontSize: 32,
    fontFamily: Fonts.bold,
    marginHorizontal: 10,
    alignSelf: 'flex-start',
    marginTop: 8,
  },
  pickerUnit: {
    color: colors.text,
    fontSize: 20,
    fontFamily: Fonts.bold,
    marginLeft: 15,
    alignSelf: 'flex-start',
    marginTop: 10,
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
  continueButtonText: {
    color: colors.primaryText,
    fontSize: 16,
    fontFamily: Fonts.bold,
  },
});