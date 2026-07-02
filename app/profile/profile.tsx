import React from 'react';
import { StyleSheet, View, Text, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Fonts } from '@/constants/theme';
import { useTheme } from '@/context/theme';
import { useTranslation } from 'react-i18next';
import Animated, { FadeInDown } from 'react-native-reanimated';

export default function ProfileScreen() {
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
        <Text style={styles.headerTitle}>{t('profile.settings.profile')}</Text>
        <TouchableOpacity style={styles.editBtn} onPress={() => router.push('/profile/edit-profile')}>
          <MaterialCommunityIcons name="pencil-outline" size={22} color={colors.primary} />
        </TouchableOpacity>
      </Animated.View>
      <View style={styles.content}>
        <Animated.View entering={FadeInDown.delay(200).duration(400)} style={[styles.avatar, { backgroundColor: colors.primary + '15' }]}>
          <MaterialCommunityIcons name="account" size={48} color={colors.primary} />
        </Animated.View>
        <Animated.Text entering={FadeInDown.delay(250).duration(400)} style={[styles.name, { color: colors.text }]}>Your Name</Animated.Text>
        <Animated.Text entering={FadeInDown.delay(300).duration(400)} style={[styles.email, { color: colors.textMuted }]}>email@example.com</Animated.Text>
        <Animated.View entering={FadeInDown.delay(350).duration(400)}>
          <TouchableOpacity style={[styles.editProfileBtn, { backgroundColor: colors.backgroundSecondary }]} onPress={() => router.push('/profile/edit-profile')}>
            <MaterialCommunityIcons name="account-edit" size={20} color={colors.text} />
            <Text style={[styles.editProfileText, { color: colors.text }]}>{t('profile.settings.editProfile')}</Text>
          </TouchableOpacity>
        </Animated.View>
      </View>
    </SafeAreaView>
  );
}

const makeStyles = (colors: any) => StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingVertical: 15 },
  backButton: { width: 40, height: 40, borderRadius: 12, backgroundColor: colors.backgroundSecondary, justifyContent: 'center', alignItems: 'center' },
  headerTitle: { flex: 1, marginLeft: 16, color: colors.text, fontSize: 22, fontFamily: Fonts.bold },
  editBtn: { width: 40, height: 40, borderRadius: 12, backgroundColor: colors.primary + '15', justifyContent: 'center', alignItems: 'center' },
  content: { flex: 1, alignItems: 'center', padding: 40, gap: 16 },
  avatar: { width: 120, height: 120, borderRadius: 60, alignItems: 'center', justifyContent: 'center' },
  name: { fontSize: 26, fontFamily: Fonts.bold },
  email: { fontSize: 15, fontFamily: Fonts.regular },
  editProfileBtn: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 24, paddingVertical: 12, borderRadius: 20 },
  editProfileText: { fontSize: 15, fontFamily: Fonts.semiBold },
});
