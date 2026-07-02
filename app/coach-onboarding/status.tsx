import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { coachOnboardingService, CoachProfileStatus } from '@/api-service/coach-service/coachOnboardingService';
import { useAuth } from '@/context/auth';
import {
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  ActivityIndicator,
} from 'react-native';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '@/context/theme';
import { Fonts } from '@/constants/theme';

export default function StatusScreen() {
  const { colors } = useTheme();
  const styles = makeStyles(colors);
  const router = useRouter();
  const { user } = useAuth();

  const [status, setStatus] = useState<CoachProfileStatus | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchStatus = async () => {
      if (!user?.id) return;
      try {
        const profile = await coachOnboardingService.getProfile(user.id);
        setStatus(profile.coachProfileStatus);
      } catch (error: any) {
        console.warn("Information: Impossible de récupérer le statut du serveur, par défaut: PENDING.", error?.serverMessage || error.message);
        setStatus(CoachProfileStatus.PENDING);
      } finally {
        setIsLoading(false);
      }
    };
    fetchStatus();
  }, [user?.id]);

  return (
    <SafeAreaView style={styles.root} edges={['top', 'bottom']}>
      {/* Header */}
      <View style={styles.header}>
        <Animated.View entering={FadeInDown.delay(100).springify()}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <Ionicons name="arrow-back" size={28} color={colors.text} />
          </TouchableOpacity>
        </Animated.View>
        <Text style={styles.headerTitle}>Suivi de la demande</Text>
      </View>

      <View style={styles.content}>
        {isLoading ? (
          <ActivityIndicator size="large" color={colors.primary} style={{ marginTop: 50 }} />
        ) : status === CoachProfileStatus.APPROVED ? (
          <>
            <Animated.View entering={FadeInDown.delay(300).springify()} style={styles.iconContainer}>
              <Ionicons name="checkmark-circle" size={100} color={colors.primary} />
            </Animated.View>
            <Animated.Text style={styles.title} entering={FadeInDown.delay(400).springify()}>
              Félicitations !
            </Animated.Text>
            <Animated.Text style={styles.subtitle} entering={FadeInDown.delay(500).springify()}>
              Votre profil a été approuvé. Vous êtes maintenant coach sur FitSphere.
            </Animated.Text>
          </>
        ) : status === CoachProfileStatus.REJECTED ? (
          <>
            <Animated.View entering={FadeInDown.delay(300).springify()} style={styles.iconContainer}>
              <Ionicons name="close-circle" size={100} color="red" />
            </Animated.View>
            <Animated.Text style={styles.title} entering={FadeInDown.delay(400).springify()}>
              Demande Rejetée
            </Animated.Text>
            <Animated.Text style={styles.subtitle} entering={FadeInDown.delay(500).springify()}>
              Malheureusement, votre demande n'a pas été retenue pour le moment.
            </Animated.Text>
          </>
        ) : (
          <>
            <Animated.View entering={FadeInDown.delay(300).springify()} style={styles.iconContainer}>
              <Ionicons name="time-outline" size={100} color={colors.primary} />
            </Animated.View>

            <Animated.Text style={styles.title} entering={FadeInDown.delay(400).springify()}>
              En cours de traitement
            </Animated.Text>
            
            <Animated.Text style={styles.subtitle} entering={FadeInDown.delay(500).springify()}>
              Votre profil est actuellement en cours d'examen par l'équipe FitSphere. 
              Nous reviendrons vers vous très prochainement par e-mail ou via l'application.
            </Animated.Text>

            <Animated.View entering={FadeInDown.delay(600).springify()} style={styles.stepsContainer}>
              <View style={styles.stepRow}>
                <Ionicons name="checkmark-circle" size={24} color={colors.primary} />
                <Text style={styles.stepText}>Demande envoyée</Text>
              </View>
              <View style={styles.stepLine} />
              <View style={styles.stepRow}>
                <Ionicons name="ellipse-outline" size={24} color={colors.primary} />
                <Text style={styles.stepTextActive}>Examen en cours</Text>
              </View>
              <View style={styles.stepLineInactive} />
              <View style={styles.stepRow}>
                <Ionicons name="ellipse-outline" size={24} color={colors.border} />
                <Text style={styles.stepTextInactive}>Réponse de FitSphere</Text>
              </View>
            </Animated.View>
          </>
        )}
      </View>

      {/* Footer */}
      <View style={styles.footer}>
        <Animated.View entering={FadeIn.delay(800).duration(300)}>
          <TouchableOpacity
            style={styles.continueButton}
            onPress={() => router.back()}
            activeOpacity={0.8}
          >
            <Text style={styles.continueButtonText}>
              Retour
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
  backButton: {
    marginRight: 20,
  },
  headerTitle: {
    color: colors.text,
    fontSize: 20,
    fontFamily: Fonts.bold,
  },
  content: {
    flex: 1,
    paddingHorizontal: 30,
    alignItems: 'center',
    marginTop: 40,
  },
  iconContainer: {
    marginBottom: 30,
  },
  title: {
    color: colors.text,
    fontFamily: Fonts.bold,
    fontSize: 26,
    marginBottom: 16,
    textAlign: 'center',
  },
  subtitle: {
    color: colors.textSecondary,
    fontFamily: Fonts.medium,
    fontSize: 16,
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 40,
  },
  stepsContainer: {
    width: '100%',
    paddingHorizontal: 20,
  },
  stepRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  stepText: {
    color: colors.text,
    fontFamily: Fonts.medium,
    fontSize: 16,
    marginLeft: 12,
  },
  stepTextActive: {
    color: colors.primary,
    fontFamily: Fonts.bold,
    fontSize: 16,
    marginLeft: 12,
  },
  stepTextInactive: {
    color: colors.textMuted,
    fontFamily: Fonts.regular,
    fontSize: 16,
    marginLeft: 12,
  },
  stepLine: {
    width: 2,
    height: 30,
    backgroundColor: colors.primary,
    marginLeft: 11,
    marginVertical: 4,
  },
  stepLineInactive: {
    width: 2,
    height: 30,
    backgroundColor: colors.border,
    marginLeft: 11,
    marginVertical: 4,
  },
  footer: {
    paddingHorizontal: 20,
    paddingBottom: 20,
    paddingTop: 10,
  },
  continueButton: {
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    width: '100%',
    paddingVertical: 18,
    borderRadius: 30,
    alignItems: 'center',
  },
  continueButtonText: {
    color: colors.text,
    fontSize: 16,
    fontFamily: Fonts.bold,
  },
});
