import AsyncStorage from '@react-native-async-storage/async-storage';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Colors, Fonts } from '@/constants/theme';

export default function BecomeCoachScreen() {
  const router = useRouter();

  const chooseCoachFlow = async (nextRoute: '/auth/login1' | '/onboarding/gender') => {
    await AsyncStorage.setItem('selectedRole', 'coach');
    router.push(nextRoute);
  };

  return (
    <SafeAreaView style={styles.root} edges={['top', 'bottom']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <MaterialCommunityIcons name="arrow-left" size={24} color={Colors.dark.text} />
        </TouchableOpacity>
      </View>

      <View style={styles.content}>
        <Animated.View entering={FadeInDown.delay(100).springify()} style={styles.iconWrap}>
          <MaterialCommunityIcons name="whistle" size={54} color={Colors.dark.primary} />
        </Animated.View>

        <Animated.Text entering={FadeInDown.delay(200).springify()} style={styles.title}>
          Devenir coach
        </Animated.Text>
        <Animated.Text entering={FadeInDown.delay(300).springify()} style={styles.subtitle}>
          Avez-vous deja un compte FitSphere ?
        </Animated.Text>

        <View style={styles.actions}>
          <Animated.View entering={FadeInDown.delay(400).springify()}>
            <TouchableOpacity
              style={styles.primaryButton}
              onPress={() => chooseCoachFlow('/auth/login1')}
              activeOpacity={0.85}
            >
              <Text style={styles.primaryButtonText}>Oui, se connecter</Text>
            </TouchableOpacity>
          </Animated.View>

          <Animated.View entering={FadeInDown.delay(500).springify()}>
            <TouchableOpacity
              style={styles.secondaryButton}
              onPress={() => chooseCoachFlow('/onboarding/gender')}
              activeOpacity={0.85}
            >
              <Text style={styles.secondaryButtonText}>Non, creer mon compte</Text>
            </TouchableOpacity>
          </Animated.View>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: Colors.dark.background,
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 10,
  },
  backButton: {
    width: 42,
    height: 42,
    justifyContent: 'center',
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  iconWrap: {
    width: 96,
    height: 96,
    borderRadius: 48,
    borderWidth: 1,
    borderColor: Colors.dark.glassBorder,
    backgroundColor: Colors.dark.glassBg,
    justifyContent: 'center',
    alignItems: 'center',
    alignSelf: 'center',
    marginBottom: 28,
  },
  title: {
    color: Colors.dark.text,
    fontFamily: Fonts.bold,
    fontSize: 32,
    textAlign: 'center',
    marginBottom: 12,
  },
  subtitle: {
    color: Colors.dark.textSecondary,
    fontFamily: Fonts.medium,
    fontSize: 16,
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 42,
  },
  actions: {
    gap: 16,
  },
  primaryButton: {
    height: 56,
    borderRadius: 28,
    backgroundColor: Colors.dark.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryButtonText: {
    color: '#000',
    fontFamily: Fonts.bold,
    fontSize: 16,
  },
  secondaryButton: {
    height: 56,
    borderRadius: 28,
    borderWidth: 1,
    borderColor: Colors.dark.glassBorder,
    backgroundColor: Colors.dark.glassBg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryButtonText: {
    color: Colors.dark.text,
    fontFamily: Fonts.bold,
    fontSize: 16,
  },
});
