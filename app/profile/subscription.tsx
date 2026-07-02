import React from 'react';
import { StyleSheet, View, Text, TouchableOpacity, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Fonts } from '@/constants/theme';
import { useTheme } from '@/context/theme';
import { useTranslation } from 'react-i18next';
import Animated, { FadeInDown } from 'react-native-reanimated';

export default function SubscriptionScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const { colors } = useTheme();
  const styles = makeStyles(colors);

  return (
    <SafeAreaView style={styles.root} edges={['top']}>
      <Animated.View entering={FadeInDown.delay(100).duration(400)} style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{t('profile.settings.subscription')}</Text>
      </Animated.View>
      <ScrollView contentContainerStyle={styles.content}>
        <Animated.View entering={FadeInDown.delay(200).duration(400)} style={[styles.planCard, { backgroundColor: colors.backgroundSecondary }]}>
          <View style={styles.planIconWrap}>
            <MaterialCommunityIcons name="hexagon-slice-6" size={48} color={colors.primary} />
          </View>
          <Text style={[styles.planName, { color: colors.text }]}>{t('profile.settings.freePlan')}</Text>
          <Text style={[styles.planPrice, { color: colors.primary }]}>€0 / month</Text>
          <Text style={[styles.planDesc, { color: colors.textMuted }]}>Basic features included</Text>
        </Animated.View>
        <Animated.View entering={FadeInDown.delay(300).duration(400)}>
          <TouchableOpacity style={[styles.upgradeBtn, { backgroundColor: colors.primary }]}>
            <Text style={styles.upgradeBtnText}>{t('profile.settings.upgrade')}</Text>
          </TouchableOpacity>
        </Animated.View>
      </ScrollView>
    </SafeAreaView>
  );
}

const makeStyles = (colors: any) => StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 15 },
  backButton: { marginRight: 20, width: 40, height: 40, borderRadius: 12, backgroundColor: colors.backgroundSecondary, justifyContent: 'center', alignItems: 'center' },
  headerTitle: { color: colors.text, fontSize: 22, fontFamily: Fonts.bold },
  content: { padding: 20, alignItems: 'center', gap: 24 },
  planCard: { width: '100%', borderRadius: 24, padding: 30, alignItems: 'center', gap: 12 },
  planIconWrap: { width: 80, height: 80, borderRadius: 40, backgroundColor: colors.primary + '15', justifyContent: 'center', alignItems: 'center' },
  planName: { fontSize: 24, fontFamily: Fonts.bold },
  planPrice: { fontSize: 32, fontFamily: Fonts.bold },
  planDesc: { fontSize: 14, fontFamily: Fonts.regular, textAlign: 'center' },
  upgradeBtn: { width: '100%', paddingVertical: 16, borderRadius: 30, alignItems: 'center', shadowColor: colors.primary, shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.3, shadowRadius: 12, elevation: 8 },
  upgradeBtnText: { color: '#FFFFFF', fontSize: 16, fontFamily: Fonts.bold },
});
