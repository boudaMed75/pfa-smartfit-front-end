import React from 'react';
import { StyleSheet, View, Text, TouchableOpacity, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Fonts } from '@/constants/theme';
import { useTheme } from '@/context/theme';
import { useTranslation } from 'react-i18next';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { Image } from 'expo-image';

export default function UserProfileScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const { colors } = useTheme();
  const styles = makeStyles(colors);
  const { userId, name, username } = useLocalSearchParams<{ userId: string; name: string; username: string }>();

  return (
    <SafeAreaView style={styles.root} edges={['top']}>
      <Animated.View entering={FadeInDown.delay(100).duration(400)} style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{t('profile.userProfile.title')}</Text>
      </Animated.View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <Animated.View entering={FadeInDown.delay(200).duration(400)} style={styles.profileSection}>
          <View style={[styles.avatar, { backgroundColor: colors.primary + '15' }]}>
            <MaterialCommunityIcons name="account" size={48} color={colors.primary} />
          </View>
          <Text style={[styles.name, { color: colors.text }]}>{name}</Text>
          <Text style={[styles.username, { color: colors.textMuted }]}>{username}</Text>

          <View style={styles.statsRow}>
            <View style={styles.stat}>
              <Text style={[styles.statValue, { color: colors.text }]}>0</Text>
              <Text style={[styles.statLabel, { color: colors.textMuted }]}>{t('profile.userProfile.workouts')}</Text>
            </View>
            <View style={styles.stat}>
              <Text style={[styles.statValue, { color: colors.text }]}>0</Text>
              <Text style={[styles.statLabel, { color: colors.textMuted }]}>{t('profile.userProfile.followers')}</Text>
            </View>
            <View style={styles.stat}>
              <Text style={[styles.statValue, { color: colors.text }]}>0</Text>
              <Text style={[styles.statLabel, { color: colors.textMuted }]}>{t('profile.userProfile.following')}</Text>
            </View>
          </View>

          <View style={styles.actionsRow}>
            <TouchableOpacity style={[styles.followButton, { backgroundColor: colors.primary }]}>
              <Ionicons name="person-add" size={18} color="#FFFFFF" />
              <Text style={styles.followButtonText}>{t('profile.userProfile.follow')}</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.messageButton, { backgroundColor: colors.backgroundSecondary }]}>
              <Ionicons name="chatbubble-outline" size={18} color={colors.text} />
              <Text style={[styles.messageButtonText, { color: colors.text }]}>{t('profile.userProfile.message')}</Text>
            </TouchableOpacity>
          </View>
        </Animated.View>

        <View style={styles.sectionDivider} />

        <Animated.View entering={FadeInDown.delay(400).duration(400)} style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>{t('profile.userProfile.recentActivity')}</Text>
          <View style={[styles.emptyActivity, { backgroundColor: colors.backgroundSecondary }]}>
            <MaterialCommunityIcons name="dumbbell" size={32} color={colors.textMuted} />
            <Text style={[styles.emptyText, { color: colors.textMuted }]}>{t('profile.userProfile.noActivity')}</Text>
          </View>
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
  scrollContent: { paddingBottom: 40 },
  profileSection: { alignItems: 'center', paddingHorizontal: 20, paddingTop: 20 },
  avatar: { width: 96, height: 96, borderRadius: 48, justifyContent: 'center', alignItems: 'center', marginBottom: 16 },
  name: { fontSize: 22, fontFamily: Fonts.bold, marginBottom: 4 },
  username: { fontSize: 15, fontFamily: Fonts.regular, marginBottom: 20 },
  statsRow: { flexDirection: 'row', gap: 40, marginBottom: 24 },
  stat: { alignItems: 'center' },
  statValue: { fontSize: 20, fontFamily: Fonts.bold },
  statLabel: { fontSize: 13, fontFamily: Fonts.regular, marginTop: 2 },
  actionsRow: { flexDirection: 'row', gap: 12 },
  followButton: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 24, paddingVertical: 12, borderRadius: 30, gap: 8 },
  followButtonText: { color: '#FFFFFF', fontSize: 15, fontFamily: Fonts.bold },
  messageButton: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 24, paddingVertical: 12, borderRadius: 30, gap: 8 },
  messageButtonText: { fontSize: 15, fontFamily: Fonts.bold },
  sectionDivider: { height: 1, backgroundColor: colors.border, marginVertical: 24, marginHorizontal: 20 },
  section: { paddingHorizontal: 20 },
  sectionTitle: { fontSize: 18, fontFamily: Fonts.bold, marginBottom: 12 },
  emptyActivity: { borderRadius: 16, padding: 32, alignItems: 'center', gap: 12 },
  emptyText: { fontSize: 14, fontFamily: Fonts.regular },
});
