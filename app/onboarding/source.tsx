import { globalStyles } from '@/constants/globalStyles';
import { Fonts } from '@/constants/theme';
import { FontAwesome, FontAwesome5, Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Animated, {
  FadeIn,
  FadeInDown,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '@/context/theme';

export default function SourceStepScreen() {
  const { colors } = useTheme();
  const styles = makeStyles(colors);
  const router = useRouter();
  const { t } = useTranslation();
  const [selectedSource, setSelectedSource] = useState<string | null>(null);

  const SOURCES = [
    { 
      id: 'social', 
      key: 'social',
      icon: () => (
        <View style={{flexDirection: 'row', alignItems: 'center'}}>
          <FontAwesome name="facebook-square" size={18} color="#1877F2" />
          <FontAwesome name="instagram" size={18} color="#E1306C" style={{marginLeft: 2}} />
        </View>
      ) 
    },
    { 
      id: 'friends', 
      key: 'friends',
      icon: () => <Text style={{fontSize: 18}}>👫</Text> 
    },
    { 
      id: 'tiktok', 
      key: 'tiktok',
      icon: () => <FontAwesome5 name="tiktok" size={18} color="#FE2C55" /> 
    },
    { 
      id: 'google', 
      key: 'google',
      icon: () => <FontAwesome name="google" size={18} color="#DB4437" /> 
    },
    { 
      id: 'news', 
      key: 'news',
      icon: () => <Ionicons name="newspaper-outline" size={20} color={colors.textMuted} /> 
    },
    { 
      id: 'appstore', 
      key: 'appstore',
      icon: () => <Ionicons name="logo-google-playstore" size={18} color="#0F9D58" /> 
    },
    { 
      id: 'other', 
      key: 'other',
      icon: () => (
        <View style={styles.otherIconContainer}>
          <Ionicons name="ellipsis-horizontal" size={14} color={colors.textMuted} />
        </View>
      ) 
    },
  ];

  const AnimatedTouchable = ({ onPress, style, children, delay = 0, disabled = false }: any) => (
    <Animated.View entering={FadeIn.delay(delay).duration(300)}>
      <TouchableOpacity onPress={onPress} style={style} activeOpacity={0.8} disabled={disabled}>
        {children}
      </TouchableOpacity>
    </Animated.View>
  );

  const progressBarStyle = useAnimatedStyle(() => ({
    width: withTiming(`${(15 / 15) * 100}%`, { duration: 400 }),
  }));

  const handleContinue = () => {
    if (selectedSource) {
      // End of onboarding!
      router.replace('/onboarding/signup');
    }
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

      <ScrollView style={styles.content} contentContainerStyle={{ paddingBottom: 40 }}>
        
        <Animated.Text style={styles.title} entering={FadeInDown.delay(400).springify()}>
          {t('onboarding.source.title')}
        </Animated.Text>

        <View style={styles.optionsContainer}>
          {SOURCES.map((source, index) => {
            const isSelected = selectedSource === source.id;
            return (
              <Animated.View
                key={source.id}
                entering={FadeInDown.delay(500 + index * 80).springify()}
              >
                <TouchableOpacity
                  style={[styles.optionCard, isSelected && styles.selectedOptionCard]}
                  activeOpacity={0.7}
                  onPress={() => setSelectedSource(source.id)}
                >
                  <Text style={[styles.optionText, isSelected && styles.selectedOptionText]}>
                    {t(`onboarding.source.${source.key}`)}
                  </Text>
                  
                  <View style={styles.iconContainer}>
                    {source.icon()}
                  </View>
                </TouchableOpacity>
              </Animated.View>
            );
          })}
        </View>

      </ScrollView>

      {/* Footer */}
      <View style={styles.footer}>
        <AnimatedTouchable
          style={[styles.continueButton, !selectedSource && styles.continueButtonDisabled]} 
          onPress={handleContinue}
          disabled={!selectedSource}
          delay={1200}
        >
          <Text style={[styles.continueButtonText, !selectedSource && styles.continueButtonTextDisabled]}>
            {t('onboarding.source.continue')}
          </Text>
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
    marginBottom: 30,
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
    textAlign: 'center',
    marginBottom: 30,
  },
  optionsContainer: {
    gap: 12,
  },
  optionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.card,
    paddingHorizontal: 20,
    paddingVertical: 18,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  selectedOptionCard: {
    backgroundColor: colors.card,
    borderColor: colors.primary,
  },
  optionText: {
    color: colors.text,
    fontSize: 16,
    fontFamily: Fonts.semiBold,
  },
  selectedOptionText: {
    color: colors.primary,
  },
  iconContainer: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  otherIconContainer: {
    backgroundColor: colors.border,
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 2,
    justifyContent: 'center',
    alignItems: 'center',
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
    color: colors.primaryText,
    fontSize: 16,
    fontFamily: Fonts.bold,
  },
  continueButtonTextDisabled: {
    color: colors.textSecondary,
  },
});
