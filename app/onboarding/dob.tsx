import { Fonts } from '@/constants/theme';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import React, { useState } from 'react';
import { Platform, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '@/context/theme';
import { onboardingStore } from '@/store/onboardingStore';
import DateTimePicker from '@react-native-community/datetimepicker';

export default function DateOfBirthScreen() {
  const { colors } = useTheme();
  const styles = makeStyles(colors);
  const router = useRouter();
  const { t } = useTranslation();
  const [date, setDate] = useState(new Date(2000, 0, 1));
  const [dob, setDob] = useState('');
  const [show, setShow] = useState(false);

  const onChange = (event: any, selectedDate?: Date) => {
    const currentDate = selectedDate || date;
    setShow(Platform.OS === 'ios');
    setDate(currentDate);
    
    if (event.type === 'set' || Platform.OS === 'ios') {
      const day = currentDate.getDate().toString().padStart(2, '0');
      const month = (currentDate.getMonth() + 1).toString().padStart(2, '0');
      const year = currentDate.getFullYear();
      setDob(`${day}/${month}/${year}`);
    }
  };

  const showDatepicker = () => {
    setShow(true);
  };

  const handleContinue = () => {
    if (dob.trim().length >= 8) { // basic validation for format
      onboardingStore.setDateOfBirth(dob.trim());
      router.push('/onboarding/last');
    }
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
          {t('onboarding.dob.title')}
        </Animated.Text>
        <Animated.Text style={styles.subtitle} entering={FadeInDown.delay(350).springify()}>
          {t('onboarding.dob.subtitle')}
        </Animated.Text>
        <Animated.View entering={FadeInDown.delay(400).springify()}>
          <TouchableOpacity onPress={showDatepicker} style={styles.input}>
            <Text style={{ color: dob ? colors.text : '#888888', fontFamily: Fonts.regular, fontSize: 16 }}>
              {dob || t('onboarding.dob.placeholder')}
            </Text>
          </TouchableOpacity>
        </Animated.View>

        {show && (
          <DateTimePicker
            testID="dateTimePicker"
            value={date}
            mode="date"
            is24Hour={true}
            onChange={onChange}
            maximumDate={new Date()}
          />
        )}

        <Animated.View entering={FadeInDown.delay(500).springify()}>
          <TouchableOpacity
            style={[styles.continueButton, dob.trim().length < 8 && styles.disabledButton]}
            onPress={handleContinue}
            disabled={dob.trim().length < 8}
          >
            <Text style={[styles.continueText, dob.trim().length < 8 && styles.disabledText]}>{t('onboarding.dob.continue')}</Text>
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
  title: { color: colors.text, fontFamily: Fonts.bold, fontSize: 32, marginBottom: 10 },
  subtitle: { color: colors.textSecondary, fontFamily: Fonts.regular, fontSize: 16, marginBottom: 30 },
  input: {
    backgroundColor: colors.card,
    borderRadius: 12,
    padding: 16,
    justifyContent: 'center',
    minHeight: 56,
    marginBottom: 30,
    borderWidth: 1,
    borderColor: colors.border,
  },
  continueButton: { backgroundColor: colors.primary, paddingVertical: 16, borderRadius: 30, alignItems: 'center' },
  disabledButton: { backgroundColor: colors.border },
  continueText: { color: colors.background, fontFamily: Fonts.bold, fontSize: 16 },
  disabledText: { color: colors.textSecondary },
});
