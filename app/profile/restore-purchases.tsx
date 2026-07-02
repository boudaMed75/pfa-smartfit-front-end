import React from 'react';
import { StyleSheet, View, Text, TouchableOpacity, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Fonts } from '@/constants/theme';
import { useTheme } from '@/context/theme';
import { useTranslation } from 'react-i18next';
import Animated, { FadeInDown } from 'react-native-reanimated';

export default function RestorePurchasesScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const { colors } = useTheme();
  const styles = makeStyles(colors);

  const handleRestore = () => {
    Alert.alert(t('profile.settings.restore'), t('profile.settings.restoreDesc'));
  };

  return (
    <SafeAreaView style={styles.root} edges={['top']}>
      <Animated.View entering={FadeInDown.delay(100).duration(400)} style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{t('profile.settings.restore')}</Text>
      </Animated.View>
      <View style={styles.content}>
        <Animated.View entering={FadeInDown.delay(200).duration(400)} style={styles.iconWrap}>
          <MaterialCommunityIcons name="refresh" size={48} color={colors.primary} />
        </Animated.View>
        <Animated.Text entering={FadeInDown.delay(250).duration(400)} style={[styles.text, { color: colors.textMuted }]}>{t('profile.settings.restoreDesc')}</Animated.Text>
        <Animated.View entering={FadeInDown.delay(300).duration(400)}>
          <TouchableOpacity style={[styles.restoreBtn, { backgroundColor: colors.primary }]} onPress={handleRestore}>
            <MaterialCommunityIcons name="refresh" size={20} color="#FFFFFF" />
            <Text style={styles.restoreBtnText}>{t('profile.settings.restoreBtn')}</Text>
          </TouchableOpacity>
        </Animated.View>
      </View>
    </SafeAreaView>
  );
}

const makeStyles = (colors: any) => StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 15 },
  backButton: { marginRight: 20, width: 40, height: 40, borderRadius: 12, backgroundColor: colors.backgroundSecondary, justifyContent: 'center', alignItems: 'center' },
  headerTitle: { color: colors.text, fontSize: 22, fontFamily: Fonts.bold },
  content: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 20, padding: 40 },
  iconWrap: { width: 96, height: 96, borderRadius: 48, backgroundColor: colors.primary + '15', justifyContent: 'center', alignItems: 'center' },
  text: { fontSize: 15, fontFamily: Fonts.regular, textAlign: 'center', lineHeight: 22 },
  restoreBtn: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 40, paddingVertical: 14, borderRadius: 30 },
  restoreBtnText: { color: '#FFFFFF', fontSize: 16, fontFamily: Fonts.bold },
});
