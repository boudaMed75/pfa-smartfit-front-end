import React, { useState } from 'react';
import { StyleSheet, View, Text, TouchableOpacity, Dimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '@/context/theme';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Image } from 'expo-image';
import { Fonts, Colors } from '@/constants/theme';
import Animated, { FadeInDown, useAnimatedStyle, withTiming } from 'react-native-reanimated';
import { onboardingStore } from '@/store/onboardingStore';

const { width } = Dimensions.get('window');

export default function GenderStepScreen() {
  const { colors } = useTheme();
  const styles = makeStyles(colors);
  const router = useRouter();
  const [selectedGender, setSelectedGender] = useState<'male' | 'female' | null>(null);

  const progressBarStyle = useAnimatedStyle(() => {
    return {
      width: withTiming(`${(1 / 15) * 100}%`, { duration: 400 }),
    };
  });

  const handleContinue = () => {
    if (selectedGender) {
      onboardingStore.setGender(selectedGender);
      router.push('/onboarding/weight');
    }
  };

  return (
    <SafeAreaView style={styles.root} edges={['top', 'bottom']}>
      
      {/* Header: Back Button & Progress Bar */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color={colors.textMuted} />
        </TouchableOpacity>
        
        <View style={styles.progressContainer}>
          <View style={styles.progressBarBg}>
            <Animated.View style={[styles.progressBarFill, progressBarStyle]} />
          </View>
        </View>
        
        {/* Empty view for flex balancing */}
        <View style={{ width: 40 }} />
      </View>

      <Animated.View style={styles.content} entering={FadeInDown.delay(200).springify().damping(15)}>
        <Text style={styles.title}>What's your gender?</Text>
        <Text style={styles.subtitle}>This helps us personalize your experience</Text>

        <View style={styles.optionsContainer}>
          {/* Male Option */}
          <TouchableOpacity 
            style={styles.optionCard} 
            activeOpacity={0.8}
            onPress={() => setSelectedGender('male')}
          >
            <View style={styles.imageContainer}>
              <Image 
                source={{ uri: 'https://images.unsplash.com/photo-1581009146145-b5ef050c2e1e?q=80&w=400&auto=format&fit=crop' }} 
                style={styles.genderImage} 
                contentFit="contain"
              />
              {selectedGender !== 'male' && <View style={styles.darkOverlay} />}
            </View>
            <Text style={[
              styles.optionLabel,
              selectedGender === 'male' && styles.selectedOptionLabel
            ]}>Male</Text>
          </TouchableOpacity>

          {/* Female Option */}
          <TouchableOpacity 
            style={styles.optionCard} 
            activeOpacity={0.8}
            onPress={() => setSelectedGender('female')}
          >
            <View style={styles.imageContainer}>
              <Image 
                source={{ uri: 'https://images.unsplash.com/photo-1571019614242-c5c5dee9f50b?q=80&w=400&auto=format&fit=crop' }} 
                style={styles.genderImage} 
                contentFit="contain"
              />
              {selectedGender !== 'female' && <View style={styles.darkOverlay} />}
            </View>
            <Text style={[
              styles.optionLabel,
              selectedGender === 'female' && styles.selectedOptionLabel
            ]}>Female</Text>
          </TouchableOpacity>
        </View>
      </Animated.View>

      {/* Footer: Continue Button */}
      <View style={styles.footer}>
        <TouchableOpacity 
          style={[styles.continueButton, !selectedGender && styles.continueButtonDisabled]}
          disabled={!selectedGender}
          onPress={handleContinue}
        >
          <Text style={[styles.continueButtonText, !selectedGender && styles.continueButtonTextDisabled]}>
            Continue
          </Text>
        </TouchableOpacity>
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
    fontSize: 28,
    fontFamily: Fonts.bold,
    textAlign: 'center',
    marginBottom: 10,
  },
  subtitle: {
    color: colors.textMuted,
    fontSize: 14,
    fontFamily: Fonts.regular,
    textAlign: 'center',
    marginBottom: 60,
  },
  optionsContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 30,
    width: '100%',
  },
  optionCard: {
    alignItems: 'center',
    width: width * 0.4,
  },
  imageContainer: {
    width: '100%',
    height: 350,
    borderRadius: 20,
    overflow: 'hidden',
    position: 'relative',
    marginBottom: 15,
  },
  genderImage: {
    width: '100%',
    height: '100%',
  },
  darkOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.6)',
  },
  optionLabel: {
    color: colors.textMuted,
    fontSize: 16,
    fontFamily: Fonts.semiBold,
  },
  selectedOptionLabel: {
    color: colors.primary,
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
  continueButtonDisabled: {
    backgroundColor: colors.border,
  },
  continueButtonText: {
    color: colors.primaryText,
    fontSize: 16,
    fontFamily: Fonts.bold,
  },
  continueButtonTextDisabled: {
    color: colors.textSecondary,
  },
});