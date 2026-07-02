import { globalStyles } from '@/constants/globalStyles';
import { Fonts } from '@/constants/theme';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import React, { useState } from 'react';
import { Alert, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '@/context/theme';
import { onboardingStore } from '@/store/onboardingStore';

export default function PasswordScreen() {
  const { colors } = useTheme();
  const styles = makeStyles(colors);
  const router = useRouter();
  const { t } = useTranslation();
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const handleSignUp = async () => {
    if (password !== confirmPassword) {
      Alert.alert(t('onboarding.password.mismatchTitle'), t('onboarding.password.mismatchMsg'));
      return;
    }
    if (password.length < 6) {
      Alert.alert(t('onboarding.password.weakTitle'), t('onboarding.password.weakMsg'));
      return;
    }

    onboardingStore.setPassword(password);

    // Directement naviguer vers le backend integration
    router.push('/onboarding/loading');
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
        <Animated.Text style={styles.title} entering={FadeInDown.delay(300).springify()}>
          {t('onboarding.password.title')}
        </Animated.Text>
        <Animated.View style={styles.inputContainer} entering={FadeInDown.delay(400).springify()}>
          <TextInput
            style={styles.input}
            placeholder={t('onboarding.password.placeholder')}
            placeholderTextColor="#888888"
            secureTextEntry={!showPassword}
            value={password}
            onChangeText={setPassword}
            autoFocus
          />
          <TouchableOpacity onPress={() => setShowPassword(!showPassword)} style={styles.eyeIcon}>
            <Ionicons name={showPassword ? 'eye-off' : 'eye'} size={24} color={colors.textMuted} />
          </TouchableOpacity>
        </Animated.View>
        <Animated.View style={styles.inputContainer} entering={FadeInDown.delay(500).springify()}>
          <TextInput
            style={styles.input}
            placeholder={t('onboarding.password.confirmPlaceholder')}
            placeholderTextColor="#888888"
            secureTextEntry={!showConfirmPassword}
            value={confirmPassword}
            onChangeText={setConfirmPassword}
          />
          <TouchableOpacity onPress={() => setShowConfirmPassword(!showConfirmPassword)} style={styles.eyeIcon}>
            <Ionicons name={showConfirmPassword ? 'eye-off' : 'eye'} size={24} color={colors.textMuted} />
          </TouchableOpacity>
        </Animated.View>
        <Animated.View entering={FadeInDown.delay(600).springify()}>
          <TouchableOpacity
            style={[styles.signUpButton, (!password || !confirmPassword) && styles.disabledButton]}
            onPress={handleSignUp}
            disabled={!password || !confirmPassword}
          >
            <Text style={[styles.signUpText, (!password || !confirmPassword) && styles.disabledText]}>{t('onboarding.password.signup')}</Text>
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
  header: { paddingHorizontal: 20, paddingTop: 10 },
  backButton: { width: 40, height: 40, justifyContent: 'center' },
  content: { flex: 1, paddingHorizontal: 20, justifyContent: 'center' },
  title: { color: colors.text, fontFamily: Fonts.bold, fontSize: 32, marginBottom: 30 },
  inputContainer: { position: 'relative', marginBottom: 20 },
  input: {
    backgroundColor: colors.card,
    borderRadius: 12,
    padding: 16,
    paddingRight: 50,
    color: colors.text,
    fontFamily: Fonts.regular,
    fontSize: 16,
    borderWidth: 1,
    borderColor: colors.border,
  },
  eyeIcon: { position: 'absolute', right: 16, top: 16 },
  signUpButton: { backgroundColor: colors.primary, paddingVertical: 16, borderRadius: 30, alignItems: 'center', marginTop: 20 },
  disabledButton: { backgroundColor: colors.border },
  signUpText: { color: colors.background, fontFamily: Fonts.bold, fontSize: 16 },
  disabledText: { color: colors.textSecondary },
});
