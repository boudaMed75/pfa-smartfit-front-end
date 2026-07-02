import { globalStyles } from '@/constants/globalStyles';
import { Fonts } from '@/constants/theme';
import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import React from 'react';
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
  withTiming,
} from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '@/context/theme';

const { width } = Dimensions.get('window');

const AnimatedTouchable = ({ onPress, style, children, delay = 0 }: any) => (
  <Animated.View entering={FadeIn.delay(delay).duration(300)}>
    <TouchableOpacity onPress={onPress} style={style} activeOpacity={0.8}>
      {children}
    </TouchableOpacity>
  </Animated.View>
);

export default function PushStepScreen() {
  const { colors } = useTheme();
  const styles = makeStyles(colors);
  const router = useRouter();
  const { t } = useTranslation();

  const BULLETS = [
    t('onboarding.push.subtitle1'),
    t('onboarding.push.subtitle2'),
    t('onboarding.push.subtitle3'),
  ];

  const progressBarStyle = useAnimatedStyle(() => ({
    width: withTiming(`${(11 / 15) * 100}%`, { duration: 400 }),
  }));

  const handleContinue = () => {
    router.push('/onboarding/understand');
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
        {/* Image */}
        <Animated.View style={styles.graphicContainer} entering={FadeInDown.delay(300).springify()}>
          <Image
            source={{ uri: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?q=80&w=400&auto=format&fit=crop' }}
            style={styles.mainImage}
            contentFit="cover"
          />
          <View style={styles.imageOverlay} />
        </Animated.View>

        <Animated.Text style={styles.title} entering={FadeInDown.delay(500).springify()}>
          {t('onboarding.push.title')}{'\n'}
          <Text style={styles.highlightGreen}>{t('onboarding.push.highlighted')}</Text>
        </Animated.Text>

        <View style={styles.bulletsContainer}>
          {BULLETS.map((text, index) => (
            <Animated.View
              key={index}
              style={styles.bulletRow}
              entering={FadeInDown.delay(600 + index * 200).springify()}
            >
              <Ionicons name="checkmark-circle" size={24} color={colors.primary} style={styles.bulletIcon} />
              <Text style={styles.bulletText}>{text}</Text>
            </Animated.View>
          ))}
        </View>
      </View>

      {/* Footer */}
      <View style={styles.footer}>
        <AnimatedTouchable onPress={handleContinue} style={styles.continueButton} delay={1200}>
          <Text style={styles.continueButtonText}>{t('onboarding.push.continue')}</Text>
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
    alignItems: 'center',
  },
  graphicContainer: {
    width: width * 0.7,
    height: width * 0.7,
    borderRadius: 20,
    overflow: 'hidden',
    marginBottom: 40,
    position: 'relative',
  },
  mainImage: {
    width: '100%',
    height: '100%',
  },
  imageOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.3)',
  },
  title: {
    color: colors.text,
    fontFamily: Fonts.bold,
    fontSize: 28,
    textAlign: 'center',
    marginBottom: 30,
    lineHeight: 38,
  },
  highlightGreen: {
    color: colors.primary,
  },
  bulletsContainer: {
    width: '100%',
    paddingHorizontal: 10,
    gap: 20,
  },
  bulletRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  bulletIcon: {
    marginTop: 2,
    marginRight: 15,
  },
  bulletText: {
    color: colors.textMuted,
    fontFamily: Fonts.medium,
    fontSize: 16,
    lineHeight: 24,
    flex: 1,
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