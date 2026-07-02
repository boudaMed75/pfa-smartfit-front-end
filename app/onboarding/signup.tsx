import { globalStyles } from '@/constants/globalStyles';
import { Fonts } from '@/constants/theme';
import { FontAwesome, Ionicons } from '@expo/vector-icons';
import * as Google from 'expo-auth-session/providers/google';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import * as WebBrowser from 'expo-web-browser';
import React, { useEffect } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '@/context/theme';

// Complète la session d'authentification (nécessaire pour le web/redirections)
WebBrowser.maybeCompleteAuthSession();

const AnimatedTouchable = ({ onPress, style, children, delay = 0, disabled = false }: any) => (
  <Animated.View entering={FadeInDown.delay(delay).springify()}>
    <TouchableOpacity onPress={onPress} style={style} activeOpacity={0.8} disabled={disabled}>
      {children}
    </TouchableOpacity>
  </Animated.View>
);

export default function SignupScreen() {
  const { colors } = useTheme();
  const styles = makeStyles(colors);
  const router = useRouter();
  const { t } = useTranslation();

  // Configuration du hook Google Auth
  const [request, response, promptAsync] = Google.useAuthRequest({
    androidClientId: '828721106306-6bhgkp315heoot888ps5jfhvl9s92njl.apps.googleusercontent.com',
    iosClientId: process.env.EXPO_PUBLIC_GOOGLE_CLIENT_ID,
    webClientId: process.env.EXPO_PUBLIC_GOOGLE_CLIENT_ID,
  });

  useEffect(() => {
    if (response?.type === 'success') {
      const { authentication } = response;
      console.log('Connexion Google Réussie ! Token:', authentication?.accessToken);
      // TODO: Envoyer ce token au backend (SpringBoot) pour vérification et création de compte
      // ex: authService.googleLogin(authentication.accessToken)

      // En attendant l'API backend, on redirige directement vers l'app
      router.replace('/(tabs)');
    }
  }, [response]);

  const handleContinueWithGoogle = () => {
    promptAsync();
  };

  const handleContinueWithEmail = () => {
    // Redirige vers la première étape du onboarding (prénom)
    router.push('/onboarding/first');
  };

  return (
    <SafeAreaView style={styles.root} edges={['top', 'bottom']}>

      <View style={styles.header}>
        <Animated.View entering={FadeInDown.delay(200).springify()}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <Ionicons name="arrow-back" size={24} color={colors.textMuted} />
          </TouchableOpacity>
        </Animated.View>
      </View>

      <View style={styles.content}>

        <Animated.View style={styles.titleContainer} entering={FadeInDown.delay(300).springify()}>
          <Text style={styles.title}>{t('onboarding.signup.title')}</Text>
          <Text style={styles.subtitle}>{t('onboarding.signup.subtitle')}</Text>
        </Animated.View>

        <View style={styles.buttonsContainer}>

          <AnimatedTouchable style={styles.googleButton} onPress={handleContinueWithGoogle} delay={400}>
            <View style={styles.googleIconContainer}>
              <FontAwesome name="google" size={20} color="#DB4437" />
            </View>
            <Text style={styles.googleButtonText}>{t('onboarding.signup.google')}</Text>
          </AnimatedTouchable>

          <Animated.View style={styles.dividerContainer} entering={FadeInDown.delay(500).springify()}>
            <View style={styles.dividerLine} />
            <Text style={styles.dividerText}>{t('onboarding.signup.or')}</Text>
            <View style={styles.dividerLine} />
          </Animated.View>

          <AnimatedTouchable style={styles.emailButton} onPress={handleContinueWithEmail} delay={600}>
            <Text style={styles.emailButtonText}>{t('onboarding.signup.email')}</Text>
          </AnimatedTouchable>

        </View>

      </View>

      <Animated.View style={styles.footer} entering={FadeIn.delay(800)}>
        <Text style={styles.termsText}>
          {t('onboarding.signup.terms')}{'\n'}
          <Text style={styles.linkText}>{t('onboarding.signup.privacy')}</Text> and <Text style={styles.linkText}>{t('onboarding.signup.tos')}</Text>
        </Text>
      </Animated.View>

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
    marginBottom: 40,
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
    justifyContent: 'center',
  },
  titleContainer: {
    alignItems: 'center',
    marginBottom: 60,
  },
  title: {
    color: colors.text,
    fontFamily: Fonts.bold,
    fontSize: 34,
    textAlign: 'center',
    marginBottom: 20,
  },
  subtitle: {
    color: colors.textMuted,
    fontFamily: Fonts.medium,
    fontSize: 16,
    textAlign: 'center',
    paddingHorizontal: 20,
    lineHeight: 24,
  },
  buttonsContainer: {
    width: '100%',
  },
  googleButton: {
    backgroundColor: colors.card,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
    paddingVertical: 18,
    borderRadius: 30,
    marginBottom: 30,
    borderWidth: 1,
    borderColor: colors.border,
  },
  googleIconContainer: {
    position: 'absolute',
    left: 20,
  },
  googleButtonText: {
    color: colors.text,
    fontSize: 16,
    fontFamily: Fonts.bold,
  },
  dividerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 30,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: colors.border,
  },
  dividerText: {
    color: colors.textMuted,
    paddingHorizontal: 15,
    fontFamily: Fonts.medium,
  },
  emailButton: {
    backgroundColor: colors.primary,
    width: '100%',
    paddingVertical: 18,
    borderRadius: 30,
    alignItems: 'center',
  },
  emailButtonText: {
    color: colors.primaryText,
    fontSize: 16,
    fontFamily: Fonts.bold,
  },
  footer: {
    paddingHorizontal: 20,
    paddingBottom: 40,
  },
  termsText: {
    color: colors.textSecondary,
    fontSize: 13,
    fontFamily: Fonts.regular,
    textAlign: 'center',
    lineHeight: 20,
  },
  linkText: {
    color: colors.primary,
  },
});