import { globalStyles } from '@/constants/globalStyles';
import { Fonts } from '@/constants/theme';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useRef, useState } from 'react';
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
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { onboardingStore } from '@/store/onboardingStore';
import { useTheme } from '@/context/theme';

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
  const [system, setSystem] = useState<'metric' | 'imperial'>('metric');
  const [weightInt, setWeightInt] = useState(75);
  const [weightDec, setWeightDec] = useState(0);

  // Références pour les scroll views
  const intScrollRef = useRef<ScrollView>(null);
  const decScrollRef = useRef<ScrollView>(null);

  // Animation de la barre de progression
  const progressBarStyle = useAnimatedStyle(() => {
    return {
      width: withTiming(`${(2 / 15) * 100}%`, { duration: 400 }),
    };
  });

  React.useEffect(() => {
    // Positionnement initial du scroll à l'index correspondant
    setTimeout(() => {
      intScrollRef.current?.scrollTo({ y: (weightInt - getIntRange()[0]) * ITEM_HEIGHT, animated: false });
      decScrollRef.current?.scrollTo({ y: weightDec * ITEM_HEIGHT, animated: false });
    }, 50);
  }, []);

  // Changement de système → réinitialise les poids dans la nouvelle plage si nécessaire
  const handleSystemChange = (newSystem: 'metric' | 'imperial') => {
    setSystem(newSystem);
    const [min, max] = getIntRange(newSystem);
    // Ajuste la valeur entière pour qu'elle reste dans la plage
    const clampedInt = Math.min(max, Math.max(min, weightInt));
    setWeightInt(clampedInt);
    // Replace le scroll à la bonne position
    intScrollRef.current?.scrollTo({ y: (clampedInt - min) * ITEM_HEIGHT, animated: true });
  };

  const getIntRange = (sys = system) => sys === 'metric' ? METRIC_INT_RANGE : IMPERIAL_INT_RANGE;

  const handleIntScrollEnd = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const offsetY = event.nativeEvent.contentOffset.y;
    const index = Math.round(offsetY / ITEM_HEIGHT);
    const [min, max] = getIntRange();
    const newVal = Math.min(max, Math.max(min, index + min));
    setWeightInt(newVal);
  };

  const handleDecScrollEnd = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const offsetY = event.nativeEvent.contentOffset.y;
    const index = Math.round(offsetY / ITEM_HEIGHT);
    const newVal = Math.min(9, Math.max(0, index));
    setWeightDec(newVal);
  };

  const handleContinue = () => {
    const value = parseFloat(`${weightInt}.${weightDec}`);
    onboardingStore.setWeight(value, system === 'metric' ? 'kg' : 'lbs');
    router.push('/onboarding/experience');
  };

  const intList = Array.from({ length: getIntRange()[1] - getIntRange()[0] + 1 }, (_, i) => i + getIntRange()[0]);
  const decList = DECIMAL_RANGE;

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
          How much do you weigh?
        </Animated.Text>

        {/* Toggle système */}
        <Animated.View style={styles.toggleContainer} entering={ZoomIn.delay(600).springify()}>
          <TouchableOpacity
            style={[styles.toggleButton, system === 'metric' && styles.toggleButtonActive]}
            onPress={() => handleSystemChange('metric')}
          >
            <Text style={[styles.toggleText, system === 'metric' && styles.toggleTextActive]}>
              Metric system
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.toggleButton, system === 'imperial' && styles.toggleButtonActive]}
            onPress={() => handleSystemChange('imperial')}
          >
            <Text style={[styles.toggleText, system === 'imperial' && styles.toggleTextActive]}>
              Imperial system
            </Text>
          </TouchableOpacity>
        </Animated.View>

        {/* Affichage du poids */}
        <Animated.View style={styles.displayBox} entering={FadeIn.delay(700)}>
          <Text style={styles.displayText}>
            {weightInt} , {weightDec}{' '}
            <Text style={styles.unitText}>{system === 'metric' ? 'kg' : 'lbs'}</Text>
          </Text>
        </Animated.View>

        <View style={{ flex: 1 }} />

        {/* Picker animé */}
        <Animated.View style={styles.pickerContainer} entering={FadeIn.delay(800)}>
          {/* Colonne partie entière */}
          <View style={styles.pickerColumn}>
            <ScrollView
              ref={intScrollRef}
              showsVerticalScrollIndicator={false}
              snapToInterval={ITEM_HEIGHT}
              decelerationRate="fast"
              contentContainerStyle={{ paddingVertical: ITEM_HEIGHT }}
              onMomentumScrollEnd={handleIntScrollEnd}
              style={{ height: ITEM_HEIGHT * VISIBLE_ITEMS }}
            >
              {intList.map((val) => (
                <View key={val} style={[styles.pickerItem, { height: ITEM_HEIGHT }]}>
                  <Text style={val === weightInt ? styles.pickerTextSelected : styles.pickerTextFaded}>
                    {val}
                  </Text>
                </View>
              ))}
            </ScrollView>
          </View>

          <Text style={styles.pickerComma}>,</Text>

          {/* Colonne décimale */}
          <View style={styles.pickerColumn}>
            <ScrollView
              ref={decScrollRef}
              showsVerticalScrollIndicator={false}
              snapToInterval={ITEM_HEIGHT}
              decelerationRate="fast"
              contentContainerStyle={{ paddingVertical: ITEM_HEIGHT }}
              onMomentumScrollEnd={handleDecScrollEnd}
              style={{ height: ITEM_HEIGHT * VISIBLE_ITEMS }}
            >
              {decList.map((val) => (
                <View key={val} style={[styles.pickerItem, { height: ITEM_HEIGHT }]}>
                  <Text style={val === weightDec ? styles.pickerTextSelected : styles.pickerTextFaded}>
                    {val}
                  </Text>
                </View>
              ))}
            </ScrollView>
          </View>

          <Text style={styles.pickerUnit}>{system === 'metric' ? 'kg' : 'lbs'}</Text>
        </Animated.View>

        <View style={{ flex: 1 }} />
      </View>

      {/* Footer */}
      <View style={styles.footer}>
        <AnimatedTouchable onPress={handleContinue} style={styles.continueButton} delay={900}>
          <Text style={styles.continueButtonText}>Continue</Text>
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
    backgroundColor: colors.primary, // Accent coach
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
    backgroundColor: colors.primary, // Accent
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
    color: '#E0E0E0',
    fontFamily: Fonts.medium,
  },
  pickerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  pickerColumn: {
    width: 80,
    alignItems: 'center',
  },
  pickerItem: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  pickerTextSelected: {
    color: colors.text,
    fontSize: 32,
    fontFamily: Fonts.bold,
    backgroundColor: 'transparent',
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