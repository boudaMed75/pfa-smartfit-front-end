import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { coachOnboardingService } from '@/api-service/coach-service/coachOnboardingService';
import { useAuth } from '@/context/auth';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  Alert,
} from 'react-native';
import Animated, { FadeIn, FadeInDown, useAnimatedStyle, withTiming } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '@/context/theme';
import { Fonts } from '@/constants/theme';
import { coachOnboardingStore } from '@/store/coachOnboardingStore';

export default function BioScreen() {
  const { colors } = useTheme();
  const styles = makeStyles(colors);
  const router = useRouter();
  const [bio, setBio] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { user } = useAuth();

  const progressBarStyle = useAnimatedStyle(() => {
    return {
      width: withTiming(`${(3 / 4) * 100}%`, { duration: 400 }),
    };
  });

  const handleContinue = async () => {
    if (bio.trim().length > 10) {
      coachOnboardingStore.setBio(bio);
      const finalData = coachOnboardingStore.get();
      
      if (!user?.id || !finalData.experienceYears) {
        Alert.alert('Erreur', 'Données manquantes. Veuillez vérifier vos informations.');
        return;
      }

      setIsLoading(true);
      try {
        await coachOnboardingService.submitProfile(user.id, {
          specialties: finalData.specialties,
          experienceYears: finalData.experienceYears,
          bio: finalData.bio
        });
        
        coachOnboardingStore.reset();
        router.push('/coach-onboarding/success');
      } catch (error: any) {
        Alert.alert('Erreur', error.serverMessage || 'Impossible de soumettre votre demande.');
      } finally {
        setIsLoading(false);
      }
    }
  };

  const isFormValid = bio.trim().length > 10;

  return (
    <SafeAreaView style={styles.root} edges={['top', 'bottom']}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <Ionicons name="arrow-back" size={24} color={colors.textMuted} />
          </TouchableOpacity>

          <View style={styles.progressContainer}>
            <View style={styles.progressBarBg}>
              <Animated.View style={[styles.progressBarFill, progressBarStyle]} />
            </View>
          </View>

          <View style={{ width: 40 }} />
        </View>

        <ScrollView style={styles.content} contentContainerStyle={{ paddingBottom: 40 }}>
          <Animated.Text style={styles.title} entering={FadeInDown.delay(200).springify()}>
            Présentez-vous en quelques mots
          </Animated.Text>
          <Animated.Text style={styles.subtitle} entering={FadeInDown.delay(300).springify()}>
            Parlez de votre parcours, de votre philosophie et de ce qui vous anime en tant que coach.
          </Animated.Text>

          <Animated.View entering={FadeInDown.delay(400).springify()} style={styles.inputContainer}>
            <TextInput
              style={styles.textInput}
              placeholder="Je suis un passionné de fitness depuis plus de..."
              placeholderTextColor={colors.textMuted}
              multiline
              textAlignVertical="top"
              value={bio}
              onChangeText={setBio}
              maxLength={500}
            />
            <Text style={styles.characterCount}>
              {bio.length}/500
            </Text>
          </Animated.View>
        </ScrollView>

        {/* Footer */}
        <View style={styles.footer}>
          <Animated.View entering={FadeIn.delay(600).duration(300)}>
            <TouchableOpacity
              style={[styles.continueButton, (!isFormValid || isLoading) && styles.continueButtonDisabled]}
              onPress={handleContinue}
              disabled={!isFormValid || isLoading}
              activeOpacity={0.8}
            >
              <Text style={[styles.continueButtonText, (!isFormValid || isLoading) && styles.continueButtonTextDisabled]}>
                {isLoading ? 'Envoi en cours...' : 'Continuer'}
              </Text>
            </TouchableOpacity>
          </Animated.View>
        </View>
      </KeyboardAvoidingView>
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
    marginBottom: 10,
  },
  subtitle: {
    color: colors.textSecondary,
    fontFamily: Fonts.medium,
    fontSize: 16,
    marginBottom: 30,
  },
  inputContainer: {
    backgroundColor: colors.card,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 16,
    height: 250,
  },
  textInput: {
    flex: 1,
    color: colors.text,
    fontFamily: Fonts.regular,
    fontSize: 16,
  },
  characterCount: {
    color: colors.textMuted,
    fontFamily: Fonts.regular,
    fontSize: 12,
    textAlign: 'right',
    marginTop: 8,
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
    color: colors.background,
    fontSize: 16,
    fontFamily: Fonts.bold,
  },
  continueButtonTextDisabled: {
    color: colors.textSecondary,
  },
});
