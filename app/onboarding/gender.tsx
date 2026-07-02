import React, { useState } from 'react';
import { StyleSheet, View, Text, TouchableOpacity, Dimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '@/context/theme';
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { useRouter } from 'expo-router';
import { Fonts } from '@/constants/theme';
import Animated, { FadeInDown, useAnimatedStyle, withTiming, withSpring, interpolateColor } from 'react-native-reanimated';
import { onboardingStore } from '@/store/onboardingStore';

const { width } = Dimensions.get('window');

// Custom animated component for the gender card
const GenderCard = ({ 
  gender, 
  iconName, 
  label, 
  isSelected, 
  onSelect 
}: { 
  gender: 'male' | 'female', 
  iconName: keyof typeof Ionicons.glyphMap, 
  label: string, 
  isSelected: boolean, 
  onSelect: () => void 
}) => {
  const { colors } = useTheme();

  const animatedStyle = useAnimatedStyle(() => {
    return {
      transform: [
        { scale: withSpring(isSelected ? 1.05 : 1, { damping: 15, stiffness: 200 }) }
      ],
      borderColor: withTiming(isSelected ? colors.primary : colors.border, { duration: 300 }),
      backgroundColor: withTiming(isSelected ? `${colors.primary}15` : colors.card, { duration: 300 })
    };
  });

  const iconColor = isSelected ? colors.primary : colors.textMuted;
  const textColor = isSelected ? colors.primary : colors.textMuted;

  return (
    <TouchableOpacity activeOpacity={0.9} onPress={onSelect} style={{ width: '45%' }}>
      <Animated.View style={[styles.card, animatedStyle]}>
        <View style={[styles.iconWrapper, { backgroundColor: isSelected ? colors.primary : colors.backgroundSecondary }]}>
          <Ionicons name={iconName} size={40} color={isSelected ? colors.primaryText : colors.textMuted} />
        </View>
        <Text style={[styles.cardLabel, { color: textColor, fontFamily: isSelected ? Fonts.bold : Fonts.semiBold }]}>
          {label}
        </Text>
      </Animated.View>
    </TouchableOpacity>
  );
};

export default function GenderStepScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const { t } = useTranslation();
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
    <SafeAreaView style={[styles.root, { backgroundColor: colors.background }]} edges={['top', 'bottom']}>
      
      {/* Header: Back Button & Progress Bar */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color={colors.textMuted} />
        </TouchableOpacity>
        
        <View style={styles.progressContainer}>
          <View style={[styles.progressBarBg, { backgroundColor: colors.border }]}>
            <Animated.View style={[styles.progressBarFill, { backgroundColor: colors.primary }, progressBarStyle]} />
          </View>
        </View>
        
        <View style={{ width: 40 }} />
      </View>

      <Animated.View style={styles.content} entering={FadeInDown.delay(200).springify().damping(15)}>
        <Text style={[styles.title, { color: colors.text }]}>{t('onboarding.gender.title')}</Text>
        <Text style={[styles.subtitle, { color: colors.textMuted }]}>{t('onboarding.gender.subtitle')}</Text>

        <View style={styles.optionsContainer}>
          <GenderCard 
            gender="male"
            iconName="male"
            label={t('onboarding.gender.male')}
            isSelected={selectedGender === 'male'}
            onSelect={() => setSelectedGender('male')}
          />
          <GenderCard 
            gender="female"
            iconName="female"
            label={t('onboarding.gender.female')}
            isSelected={selectedGender === 'female'}
            onSelect={() => setSelectedGender('female')}
          />
        </View>
      </Animated.View>

      {/* Footer: Continue Button */}
      <View style={styles.footer}>
        <TouchableOpacity 
          style={[styles.continueButton, { backgroundColor: selectedGender ? colors.primary : colors.border }]}
          disabled={!selectedGender}
          onPress={handleContinue}
          activeOpacity={0.8}
        >
          <Text style={[styles.continueButtonText, { color: selectedGender ? colors.primaryText : colors.textSecondary }]}>
            {t('onboarding.gender.continue')}
          </Text>
        </TouchableOpacity>
      </View>

    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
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
    borderRadius: 2,
    width: '100%',
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    borderRadius: 2,
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: 28,
    fontFamily: Fonts.bold,
    textAlign: 'center',
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 15,
    fontFamily: Fonts.regular,
    textAlign: 'center',
    marginBottom: 60,
  },
  optionsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    paddingHorizontal: 10,
  },
  card: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 40,
    borderRadius: 24,
    borderWidth: 2,
  },
  iconWrapper: {
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  cardLabel: {
    fontSize: 18,
  },
  footer: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  continueButton: {
    width: '100%',
    paddingVertical: 18,
    borderRadius: 30,
    alignItems: 'center',
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.1,
    shadowRadius: 5,
    elevation: 5,
  },
  continueButtonText: {
    fontSize: 16,
    fontFamily: Fonts.bold,
  },
});