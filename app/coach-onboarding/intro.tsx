import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React from 'react';
import {
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  Image,
} from 'react-native';
import Animated, { FadeInDown, FadeIn } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '@/context/theme';
import { Fonts } from '@/constants/theme';

export default function CoachIntroScreen() {
  const { colors } = useTheme();
  const styles = makeStyles(colors);
  const router = useRouter();

  return (
    <SafeAreaView style={styles.root} edges={['top', 'bottom']}>
      {/* Header */}
      <View style={styles.header}>
        <Animated.View entering={FadeInDown.delay(200).springify()}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <Ionicons name="close" size={28} color={colors.text} />
          </TouchableOpacity>
        </Animated.View>
      </View>

      <View style={styles.content}>
        <Animated.View entering={FadeInDown.delay(300).springify()} style={styles.iconContainer}>
          <Ionicons name="ribbon-outline" size={60} color={colors.primary} />
        </Animated.View>

        <Animated.Text style={styles.title} entering={FadeInDown.delay(400).springify()}>
          Devenez Coach FitSphere
        </Animated.Text>

        <Animated.Text style={styles.subtitle} entering={FadeInDown.delay(500).springify()}>
          Partagez votre expertise, créez des programmes sur mesure et aidez d'autres passionnés à atteindre leurs objectifs.
        </Animated.Text>
        
        <View style={styles.perksContainer}>
          {[
            { icon: 'people-outline', text: 'Accompagnez des athlètes du monde entier' },
            { icon: 'trending-up-outline', text: 'Développez votre activité et vos revenus' },
            { icon: 'construct-outline', text: 'Accédez à des outils de création avancés' },
          ].map((perk, index) => (
            <Animated.View key={index} entering={FadeInDown.delay(600 + index * 100).springify()} style={styles.perkRow}>
              <View style={styles.perkIcon}>
                <Ionicons name={perk.icon as any} size={24} color={colors.primary} />
              </View>
              <Text style={styles.perkText}>{perk.text}</Text>
            </Animated.View>
          ))}
        </View>
      </View>

      <View style={styles.footer}>
        <Animated.View entering={FadeIn.delay(1000).duration(300)}>
          <TouchableOpacity
            style={styles.continueButton}
            onPress={() => router.push('/coach-onboarding/specialties')}
            activeOpacity={0.8}
          >
            <Text style={styles.continueButtonText}>Commencer</Text>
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
    paddingHorizontal: 20,
    paddingTop: 10,
    marginBottom: 10,
    flexDirection: 'row',
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
  },
  content: {
    flex: 1,
    paddingHorizontal: 24,
    justifyContent: 'center',
  },
  iconContainer: {
    alignItems: 'center',
    marginBottom: 24,
  },
  title: {
    color: colors.text,
    fontFamily: Fonts.bold,
    fontSize: 28,
    textAlign: 'center',
    marginBottom: 16,
  },
  subtitle: {
    color: colors.textSecondary,
    fontFamily: Fonts.medium,
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 40,
    lineHeight: 24,
  },
  perksContainer: {
    gap: 20,
  },
  perkRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  perkIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.card,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  perkText: {
    color: colors.text,
    fontFamily: Fonts.medium,
    fontSize: 15,
    flex: 1,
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
