import { globalStyles } from '@/constants/globalStyles';
import { Fonts } from '@/constants/theme';
import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import React from 'react';
import { Dimensions, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Animated, {
  FadeIn,
  FadeInDown,
  useAnimatedStyle,
  withTiming,
} from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '@/context/theme';

const { width } = Dimensions.get('window');

const AnimatedTouchable = ({ onPress, style, children, delay = 0, disabled = false }: any) => (
  <Animated.View entering={FadeIn.delay(delay).duration(300)}>
    <TouchableOpacity onPress={onPress} style={style} activeOpacity={0.8} disabled={disabled}>
      {children}
    </TouchableOpacity>
  </Animated.View>
);

export default function RatingsStepScreen() {
  const { colors } = useTheme();
  const styles = makeStyles(colors);
  const router = useRouter();
  const { t } = useTranslation();

  const progressBarStyle = useAnimatedStyle(() => ({
    width: withTiming(`${(14 / 15) * 100}%`, { duration: 400 }),
  }));

  const handleContinue = () => {
    router.push('/onboarding/source');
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

      <ScrollView style={styles.content} contentContainerStyle={{ paddingBottom: 40, alignItems: 'center' }}>
        
        {/* Avatar Collage Graphic Placeholder */}
        <Animated.View style={styles.graphicContainer} entering={FadeInDown.delay(300).springify()}>
          <Image 
            source={{ uri: 'https://images.unsplash.com/photo-1526506190301-3ddf28a7e0ad?q=80&w=400&auto=format&fit=crop' }} 
            style={styles.mainImage}
            contentFit="cover"
          />
          <View style={styles.imageOverlay} />
        </Animated.View>

        {/* Stars */}
        <Animated.View style={styles.starsContainer} entering={FadeInDown.delay(400).springify()}>
          {/* Left Laurel Wreath (simulated with leaf) */}
          <Ionicons name="leaf-outline" size={32} color={colors.primary} style={{ transform: [{ scaleX: -1 }, { rotate: '30deg' }] }} />
          
          <View style={styles.starsRow}>
            {[1, 2, 3, 4, 5].map((i) => (
              <Ionicons key={i} name="star" size={32} color="#FF9800" style={{ marginHorizontal: 2 }} />
            ))}
          </View>

          {/* Right Laurel Wreath */}
          <Ionicons name="leaf-outline" size={32} color={colors.primary} style={{ transform: [{ rotate: '30deg' }] }} />
        </Animated.View>

        <Animated.Text style={styles.title} entering={FadeInDown.delay(500).springify()}>
          {t('onboarding.ratings.over')}<Text style={styles.highlightGreen}>{t('onboarding.ratings.count')}</Text>{'\n'}
          {t('onboarding.ratings.stars')}
        </Animated.Text>

        <Animated.Text style={styles.testimonial} entering={FadeInDown.delay(600).springify()}>
          {t('onboarding.ratings.review')}
        </Animated.Text>

        <Animated.Text style={styles.author} entering={FadeInDown.delay(700).springify()}>
          {t('onboarding.ratings.author')}
        </Animated.Text>

      </ScrollView>

      <View style={styles.footer}>
        <AnimatedTouchable style={styles.continueButton} onPress={handleContinue} delay={900}>
          <Text style={styles.continueButtonText}>{t('onboarding.ratings.continue')}</Text>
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
  graphicContainer: {
    width: width * 0.8,
    height: width * 0.6,
    borderRadius: 20,
    overflow: 'hidden',
    marginBottom: 30,
    position: 'relative',
  },
  mainImage: {
    width: '100%',
    height: '100%',
  },
  imageOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.4)',
  },
  starsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  starsRow: {
    flexDirection: 'row',
    marginHorizontal: 15,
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
  testimonial: {
    color: colors.textMuted,
    fontFamily: Fonts.regular,
    fontSize: 15,
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 20,
    paddingHorizontal: 10,
  },
  author: {
    color: colors.textMuted,
    fontFamily: Fonts.medium,
    fontSize: 16,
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
