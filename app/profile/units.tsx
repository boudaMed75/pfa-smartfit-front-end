import React, { useState } from 'react';
import { StyleSheet, View, Text, TouchableOpacity, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Fonts } from '@/constants/theme';
import { useTheme } from '@/context/theme';
import { useTranslation } from 'react-i18next';
import Animated, { FadeInDown } from 'react-native-reanimated';

const UNIT_OPTIONS = [
  { key: 'metric', labelKey: 'metric', descKey: 'metricDesc' },
  { key: 'imperial', labelKey: 'imperial', descKey: 'imperialDesc' },
];

export default function UnitsScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const { colors } = useTheme();
  const styles = makeStyles(colors);
  const [selected, setSelected] = useState('metric');

  return (
    <SafeAreaView style={styles.root} edges={['top']}>
      <Animated.View entering={FadeInDown.delay(100).duration(400)} style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{t('profile.settings.units')}</Text>
      </Animated.View>
      <ScrollView contentContainerStyle={styles.content}>
        {UNIT_OPTIONS.map((opt, i) => (
          <Animated.View key={opt.key} entering={FadeInDown.delay(200 + i * 80).duration(400)}>
            <TouchableOpacity
              style={[styles.optionCard, { backgroundColor: colors.backgroundSecondary, borderColor: selected === opt.key ? colors.primary : 'transparent' }]}
              onPress={() => setSelected(opt.key)}
            >
              <View style={styles.optionContent}>
                <Text style={[styles.optionLabel, { color: colors.text }]}>{t(`profile.settings.${opt.labelKey}`)}</Text>
                <Text style={[styles.optionDesc, { color: colors.textMuted }]}>{t(`profile.settings.${opt.descKey}`)}</Text>
              </View>
              {selected === opt.key && (
                <View style={[styles.checked, { backgroundColor: colors.primary }]}>
                  <Ionicons name="checkmark" size={18} color="#FFFFFF" />
                </View>
              )}
            </TouchableOpacity>
          </Animated.View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const makeStyles = (colors: any) => StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 15 },
  backButton: { marginRight: 20, width: 40, height: 40, borderRadius: 12, backgroundColor: colors.backgroundSecondary, justifyContent: 'center', alignItems: 'center' },
  headerTitle: { color: colors.text, fontSize: 22, fontFamily: Fonts.bold },
  content: { padding: 20, gap: 12 },
  optionCard: { flexDirection: 'row', alignItems: 'center', padding: 20, borderRadius: 20, borderWidth: 2 },
  optionContent: { flex: 1 },
  optionLabel: { fontSize: 16, fontFamily: Fonts.semiBold },
  optionDesc: { fontSize: 13, fontFamily: Fonts.regular, marginTop: 4 },
  checked: { width: 28, height: 28, borderRadius: 14, justifyContent: 'center', alignItems: 'center' },
});
