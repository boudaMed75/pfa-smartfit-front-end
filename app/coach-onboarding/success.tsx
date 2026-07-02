import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useEffect } from 'react';
import {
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

export default function SuccessScreen() {
  const { colors } = useTheme();
  const styles = makeStyles(colors);
  const router = useRouter();

  const progressBarStyle = useAnimatedStyle(() => {
    return {
      width: withTiming(`100%`, { duration: 400 }),
    };
  });



  const handleFinish = () => {
    router.replace('/(tabs)');
  };

  return (
    <SafeAreaView style={styles.root} edges={['top', 'bottom']}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.progressContainer}>
          <View style={styles.progressBarBg}>
            <Animated.View style={[styles.progressBarFill, progressBarStyle]} />
          </View>
        </View>
      </View>

      <View style={styles.content}>
        <Animated.View entering={FadeInDown.delay(200).springify()} style={styles.iconContainer}>
          <Ionicons name="checkmark-circle" size={100} color={colors.primary} />
        </Animated.View>

        <Animated.Text style={styles.title} entering={FadeInDown.delay(300).springify()}>
          Demande Envoyée
        </Animated.Text>
        
        <Animated.Text style={styles.subtitle} entering={FadeInDown.delay(400).springify()}>
          Votre demande pour devenir coach a bien été transmise. L'équipe de FitSphere va examiner votre profil et vous contactera très prochainement.
        </Animated.Text>
      </View>

      {/* Footer */}
      <View style={styles.footer}>
        <Animated.View entering={FadeIn.delay(600).duration(300)}>
          <TouchableOpacity
            style={styles.continueButton}
            onPress={handleFinish}
            activeOpacity={0.8}
          >
            <Text style={styles.continueButtonText}>
              Retour à l'accueil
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
    paddingHorizontal: 20,
    paddingTop: 10,
    marginBottom: 20,
  },
  progressContainer: {
    flex: 1,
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
    paddingHorizontal: 30,
    justifyContent: 'center',
    alignItems: 'center',
  },
  iconContainer: {
    marginBottom: 30,
  },
  title: {
    color: colors.text,
    fontFamily: Fonts.bold,
    fontSize: 32,
    marginBottom: 16,
    textAlign: 'center',
  },
  subtitle: {
    color: colors.textSecondary,
    fontFamily: Fonts.medium,
    fontSize: 16,
    textAlign: 'center',
    lineHeight: 24,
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
    color: colors.background,
    fontSize: 16,
    fontFamily: Fonts.bold,
  },
});
