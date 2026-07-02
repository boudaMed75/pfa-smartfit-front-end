import { globalStyles } from '@/constants/globalStyles';
import { Fonts } from '@/constants/theme';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import React, { useEffect, useSyncExternalStore } from 'react';
import { Dimensions, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Animated, {
  FadeIn,
  FadeInDown,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
  withDelay,
} from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '@/context/theme';
import { onboardingStore } from '@/store/onboardingStore';

const { width } = Dimensions.get('window');

const AnimatedTouchable = ({ onPress, style, children, delay = 0 }: any) => (
  <Animated.View entering={FadeIn.delay(delay).duration(300)}>
    <TouchableOpacity onPress={onPress} style={style} activeOpacity={0.8}>
      {children}
    </TouchableOpacity>
  </Animated.View>
);

export default function CommitmentStepScreen() {
  const { colors } = useTheme();
  const styles = makeStyles(colors);
  const router = useRouter();
  const { t } = useTranslation();
  
  const data = useSyncExternalStore(onboardingStore.subscribe, onboardingStore.get);
  const duration = data.commitmentDuration || '3months';

  // Barres animées
  const barLeftHeight = useSharedValue(0);
  const barRightHeight = useSharedValue(0);

  const barLeftStyle = useAnimatedStyle(() => ({
    height: `${barLeftHeight.value}%`,
  }));

  const barRightStyle = useAnimatedStyle(() => ({
    height: `${barRightHeight.value}%`,
  }));

  useEffect(() => {
    barLeftHeight.value = withTiming(30, { duration: 800 });
    barRightHeight.value = withDelay(200, withTiming(90, { duration: 800 }));
  }, []);

  const progressBarStyle = useAnimatedStyle(() => ({
    width: withTiming(`${(8 / 15) * 100}%`, { duration: 400 }),
  }));

  const handleContinue = () => {
    router.push('/onboarding/equipment');
  };

  const getDynamicContent = () => {
    switch (duration) {
      case 'year':
        return { titleKey: 'year', num: "1", unitKey: 'year_unit' };
      case 'month':
        return { titleKey: 'month', num: "1", unitKey: 'month_unit' };
      case '3months':
      default:
        return { titleKey: '3months', num: "3", unitKey: 'months_unit' };
    }
  };

  const content = getDynamicContent();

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
          {t(`onboarding.commitment.${content.titleKey}`)}
        </Animated.Text>

        <Animated.View style={styles.chartContainer} entering={FadeIn.delay(600)}>
          {/* Barre gauche - Quelques semaines */}
          <View style={styles.barWrapper}>
            <Animated.View style={[{ width: '100%', borderRadius: 8, borderBottomLeftRadius: 0, borderBottomRightRadius: 0, overflow: 'hidden' }, barLeftStyle]}>
              <LinearGradient
                colors={['#FF8C00', '#D35400', '#000000']}
                style={styles.bar}
                start={{ x: 0, y: 0 }}
                end={{ x: 0, y: 1 }}
              >
                <Text style={styles.barText}>{t('onboarding.commitment.weeks')}</Text>
              </LinearGradient>
            </Animated.View>
          </View>

          {/* Barre droite - Dynamique */}
          <View style={styles.barWrapper}>
            <Animated.View style={[{ width: '100%', borderRadius: 8, borderBottomLeftRadius: 0, borderBottomRightRadius: 0, overflow: 'hidden', borderWidth: 1, borderColor: '#00ff88' }, barRightStyle]}>
              <LinearGradient
                colors={['#1E88E5', '#0D47A1', '#000000']}
                style={styles.bar}
                start={{ x: 0, y: 0 }}
                end={{ x: 0, y: 1 }}
              >
                <Text style={[styles.barText, styles.barTextLarge]}>{content.num}</Text>
                <Text style={styles.barText}>{t(`onboarding.commitment.${content.unitKey}`)}</Text>
              </LinearGradient>
            </Animated.View>
          </View>
        </Animated.View>

        <Animated.Text style={styles.xAxisLabel} entering={FadeIn.delay(800)}>
          {t('onboarding.commitment.progress')}
        </Animated.Text>
      </View>

      {/* Footer */}
      <View style={styles.footer}>
        <AnimatedTouchable onPress={handleContinue} style={styles.continueButton} delay={1000}>
          <Text style={styles.continueButtonText}>{t('onboarding.commitment.commit')}</Text>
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
    marginBottom: 50,
    lineHeight: 38,
  },
  chartContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-around',
    width: '80%',
    height: 280,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    paddingBottom: 2,
  },
  barWrapper: {
    width: '45%',
    height: '100%',
    justifyContent: 'flex-end',
  },
  bar: {
    width: '100%',
    borderRadius: 8,
    borderBottomLeftRadius: 0,
    borderBottomRightRadius: 0,
    alignItems: 'center',
    paddingTop: 20,
    paddingHorizontal: 5,
  },
  barText: {
    color: colors.text,
    fontFamily: Fonts.bold,
    fontSize: 14,
    textAlign: 'center',
  },
  barTextLarge: {
    fontSize: 32,
    marginBottom: -5,
  },
  xAxisLabel: {
    color: colors.text,
    fontFamily: Fonts.semiBold,
    fontSize: 14,
    marginTop: 20,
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
  continueButtonText: {
    color: colors.primaryText,
    fontSize: 16,
    fontFamily: Fonts.bold,
  },
});