import React, { useState } from 'react';
import { StyleSheet, View, Text, TouchableOpacity, ScrollView, Switch } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Fonts } from '@/constants/theme';
import { useTheme } from '@/context/theme';
import { useTranslation } from 'react-i18next';
import Animated, { FadeInDown } from 'react-native-reanimated';

const TOGGLES = [
  { icon: 'chart-bell-curve', labelKey: 'graphAvgLine', color: '#3B82F6' },
  { icon: 'flag-variant', labelKey: 'graphPRMarkers', color: '#10B981' },
  { icon: 'sine-wave', labelKey: 'graphSmooth', color: '#8B5CF6' },
  { icon: 'chart-bar', labelKey: 'graphVolume', color: '#F59E0B' },
];

export default function GraphSettingsScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const { colors } = useTheme();
  const styles = makeStyles(colors);
  const [settings, setSettings] = useState([true, true, false, true]);

  const toggle = (index: number) => {
    const next = [...settings];
    next[index] = !next[index];
    setSettings(next);
  };

  return (
    <SafeAreaView style={styles.root} edges={['top']}>
      <Animated.View entering={FadeInDown.delay(100).duration(400)} style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{t('profile.settings.graphSettings')}</Text>
      </Animated.View>
      <ScrollView contentContainerStyle={styles.content}>
        {TOGGLES.map((item, index) => (
          <Animated.View key={item.labelKey} entering={FadeInDown.delay(200 + index * 80).duration(400)}>
            <View style={[styles.card, { backgroundColor: colors.backgroundSecondary }]}>
              <View style={[styles.iconBox, { backgroundColor: item.color + '15' }]}>
                <MaterialCommunityIcons name={item.icon as any} size={22} color={item.color} />
              </View>
              <Text style={[styles.label, { color: colors.text, flex: 1 }]}>{t(`profile.settings.${item.labelKey}`)}</Text>
              <Switch
                value={settings[index]}
                onValueChange={() => toggle(index)}
                trackColor={{ false: colors.border, true: item.color + '60' }}
                thumbColor={settings[index] ? item.color : colors.textMuted}
              />
            </View>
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
  content: { padding: 20, gap: 10 },
  card: { flexDirection: 'row', alignItems: 'center', padding: 16, borderRadius: 20, gap: 14 },
  iconBox: { width: 44, height: 44, borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
  label: { fontSize: 15, fontFamily: Fonts.semiBold },
});
