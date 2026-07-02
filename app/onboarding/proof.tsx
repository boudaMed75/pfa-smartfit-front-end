import { globalStyles } from '@/constants/globalStyles';
import { Fonts } from '@/constants/theme';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import React from 'react';
import { Dimensions, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Animated, {
  FadeIn,
  FadeInDown,
  useAnimatedStyle,
  useSharedValue,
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

export default function ProofStepScreen() {
  const { colors } = useTheme();
  const styles = makeStyles(colors);
  const router = useRouter();
  const { t } = useTranslation();

  const progressBarStyle = useAnimatedStyle(() => ({
    width: withTiming(`${(13 / 15) * 100}%`, { duration: 400 }),
  }));

  const handleContinue = () => {
    router.push('/onboarding/ratings');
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
        
        <Animated.Text style={styles.smallGreenTitle} entering={FadeInDown.delay(300).springify()}>
          {t('onboarding.proof.title')}
        </Animated.Text>
        
        <Animated.Text style={styles.mainTitle} entering={FadeInDown.delay(400).springify()}>
          {t('onboarding.proof.logged')}{'\n'}
          <Text style={styles.highlightGreen}>{t('onboarding.proof.sets')}</Text>
        </Animated.Text>
        
        <Animated.Text style={styles.subtitle} entering={FadeInDown.delay(500).springify()}>
          {t('onboarding.proof.description')}
        </Animated.Text>

        {/* Graphic Area */}
        <Animated.View style={styles.graphicContainer} entering={FadeIn.delay(600)}>
          
          {/* Main Illustration Placeholder */}
          <Image 
            source={{ uri: 'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?q=80&w=400&auto=format&fit=crop' }} 
            style={styles.mainImage}
            contentFit="cover"
          />
          {/* Dark Overlay to make it look like an illustration background */}
          <View style={styles.imageOverlay} />

          {/* Floating Card 1: Streak */}
          <Animated.View style={[styles.floatingCard, styles.cardLeft]} entering={FadeInDown.delay(800).springify()}>
            <Ionicons name="flame" size={24} color="#FFA000" />
            <View style={{ marginLeft: 8 }}>
              <Text style={styles.floatingCardLabel}>{t('onboarding.proof.streak')}</Text>
              <Text style={styles.floatingCardValue}>{t('onboarding.proof.streakVal')}</Text>
            </View>
          </Animated.View>

          {/* Floating Card 2: PR */}
          <Animated.View style={[styles.floatingCard, styles.cardRight]} entering={FadeInDown.delay(1000).springify()}>
            <MaterialCommunityIcons name="medal" size={24} color="#FFD700" />
            <View style={{ marginLeft: 8 }}>
              <Text style={styles.floatingCardLabel}>{t('onboarding.proof.pr')}</Text>
              <Text style={styles.floatingCardValue}>{t('onboarding.proof.prVal')}<Text style={{fontSize: 12}}>{t('onboarding.proof.prUnit')}</Text></Text>
            </View>
          </Animated.View>

        </Animated.View>

      </View>

      {/* Footer */}
      <View style={styles.footer}>
        <AnimatedTouchable style={styles.continueButton} onPress={handleContinue} delay={1200}>
          <Text style={styles.continueButtonText}>{t('onboarding.proof.continue')}</Text>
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
    alignItems: 'center',
  },
  smallGreenTitle: {
    color: colors.primary,
    fontFamily: Fonts.bold,
    fontSize: 14,
    marginBottom: 15,
    marginTop: 10,
  },
  mainTitle: {
    color: colors.text,
    fontFamily: Fonts.bold,
    fontSize: 28,
    textAlign: 'center',
    marginBottom: 20,
    lineHeight: 38,
  },
  highlightGreen: {
    color: colors.primary,
  },
  subtitle: {
    color: colors.textMuted,
    fontFamily: Fonts.regular,
    fontSize: 15,
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 40,
    paddingHorizontal: 10,
  },
  graphicContainer: {
    flex: 1,
    width: '100%',
    position: 'relative',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 20,
    marginBottom: 40,
  },
  mainImage: {
    width: width * 0.8,
    height: width * 0.8,
    borderRadius: 20,
  },
  imageOverlay: {
    position: 'absolute',
    width: width * 0.8,
    height: width * 0.8,
    borderRadius: 20,
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  floatingCard: {
    position: 'absolute',
    backgroundColor: colors.card,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 8,
  },
  cardLeft: {
    left: 10,
    bottom: 40,
  },
  cardRight: {
    right: 10,
    top: 60,
  },
  floatingCardLabel: {
    color: colors.textMuted,
    fontSize: 10,
    fontFamily: Fonts.bold,
    letterSpacing: 1,
  },
  floatingCardValue: {
    color: colors.text,
    fontSize: 20,
    fontFamily: Fonts.bold,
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
