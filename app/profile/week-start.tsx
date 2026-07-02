import React, { useState } from 'react';
import { StyleSheet, View, Text, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Fonts } from '@/constants/theme';
import { useTheme } from '@/context/theme';
import { useTranslation } from 'react-i18next';
import Animated, { FadeInDown } from 'react-native-reanimated';

const DAY_KEYS = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];

export default function WeekStartScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const { colors } = useTheme();
  const styles = makeStyles(colors);
  const [selected, setSelected] = useState('monday');

  return (
    <SafeAreaView style={styles.root} edges={['top']}>
      <Animated.View entering={FadeInDown.delay(100).duration(400)} style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{t('profile.settings.weekStart')}</Text>
      </Animated.View>
      <View style={styles.content}>
        {DAY_KEYS.map((dayKey, i) => (
          <Animated.View key={dayKey} entering={FadeInDown.delay(200 + i * 50).duration(400)} style={{ width: '100%' }}>
            <TouchableOpacity
              style={[styles.card, { backgroundColor: colors.backgroundSecondary, borderColor: selected === dayKey ? colors.primary : 'transparent' }]}
              onPress={() => setSelected(dayKey)}
            >
              <Text style={[styles.label, { color: colors.text }]}>{t(`profile.settings.days.${dayKey}`)}</Text>
              {selected === dayKey && (
                <View style={[styles.checked, { backgroundColor: colors.primary }]}>
                  <Ionicons name="checkmark" size={16} color="#FFFFFF" />
                </View>
              )}
            </TouchableOpacity>
          </Animated.View>
        ))}
      </View>
    </SafeAreaView>
  );
}

const makeStyles = (colors: any) => StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 15 },
  backButton: { marginRight: 20, width: 40, height: 40, borderRadius: 12, backgroundColor: colors.backgroundSecondary, justifyContent: 'center', alignItems: 'center' },
  headerTitle: { color: colors.text, fontSize: 22, fontFamily: Fonts.bold },
  content: { flex: 1, padding: 20, gap: 10 },
  card: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 16, borderRadius: 16, borderWidth: 2 },
  label: { fontSize: 16, fontFamily: Fonts.semiBold },
  checked: { width: 26, height: 26, borderRadius: 13, justifyContent: 'center', alignItems: 'center' },
});
