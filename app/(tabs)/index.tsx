
import React, { useState, useCallback } from 'react';
import { StyleSheet, View, ScrollView, TouchableOpacity, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '@/context/theme';
import { useAuth } from '@/context/auth';
import { useRouter, useFocusEffect } from 'expo-router';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { Fonts } from '@/constants/theme';
import { useTranslation } from 'react-i18next';
import { analyticsService } from '@/api-service/sportif/analytics-service/analyticsService';
import { SportifWeeklyStatsDTO } from '@/models/analytics';

// Sub-components
import { HomeHeader } from '@/components/home/HomeHeader';
import { WeeklySummary } from '@/components/home/WeeklySummary';
import { FriendsSection } from '@/components/home/FriendsSection';
import { MyActivitiesSection } from '@/components/home/MyActivitiesSection';
import { FloatingWorkoutButton } from '@/components/home/FloatingWorkoutButton';

export default function HomeDashboard() {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const styles = makeStyles(colors);
  const { user } = useAuth();
  const router = useRouter();

  const [weeklyStats, setWeeklyStats] = useState<SportifWeeklyStatsDTO | null>(null);
  const [loadingStats, setLoadingStats] = useState(false);

  useFocusEffect(
    useCallback(() => {
      let isActive = true;
      const fetchStats = async () => {
        setLoadingStats(true);
        try {
          const report = await analyticsService.getLast12WeeksReport();
          if (isActive && report && report.weeks && report.weeks.length > 0) {
            setWeeklyStats(report.weeks[report.weeks.length - 1]);
          }
        } catch (err) {
          console.error('Failed to load weekly summary:', err);
        } finally {
          if (isActive) setLoadingStats(false);
        }
      };
      fetchStats();
      return () => { isActive = false; };
    }, [])
  );

  return (
    <SafeAreaView style={styles.root} edges={['top']}>
      <HomeHeader />

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        {user?.isCoach && (
          <TouchableOpacity 
            style={styles.coachButton}
            onPress={() => router.push('/(coach)')}
            activeOpacity={0.8}
          >
            <Ionicons name="barbell-outline" size={24} color={colors.background} />
            <Text style={styles.coachButtonText}>{t('tabs.index.coachAccess')}</Text>
            <Ionicons name="arrow-forward" size={20} color={colors.background} />
          </TouchableOpacity>
        )}

        <TouchableOpacity 
          style={styles.chatbotCard}
          onPress={() => router.push('/(tabs)/chat')}
          activeOpacity={0.8}
        >
          <View style={styles.chatbotIconContainer}>
            <MaterialCommunityIcons name="robot-outline" size={28} color={colors.primary} />
          </View>
          <View style={styles.chatbotTextContainer}>
            <Text style={styles.chatbotTitle}>{t('tabs.chat.coachName', 'Coach IA')}</Text>
            <Text style={styles.chatbotSubtitle}>Posez vos questions ou adaptez votre programme</Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color={colors.textMuted} />
        </TouchableOpacity>

        <WeeklySummary stats={weeklyStats} isLoading={loadingStats} />

        <View style={styles.sectionDivider} />

        <FriendsSection />

        <View style={styles.sectionDivider} />

        <MyActivitiesSection />
      </ScrollView>

      <FloatingWorkoutButton onPress={() => router.push('/workout/workout-session')} />
    </SafeAreaView>
  );
}

const makeStyles = (colors: any) => StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollContent: {
    paddingBottom: 100,
  },
  coachButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.primary,
    marginHorizontal: 20,
    marginTop: 10,
    marginBottom: 20,
    paddingVertical: 16,
    paddingHorizontal: 20,
    borderRadius: 16,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  coachButtonText: {
    color: colors.background,
    fontFamily: Fonts.bold,
    fontSize: 16,
    flex: 1,
    marginLeft: 12,
  },
  chatbotCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.card,
    marginHorizontal: 20,
    marginTop: 10,
    marginBottom: 20,
    paddingVertical: 16,
    paddingHorizontal: 16,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  chatbotIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(0, 255, 136, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  chatbotTextContainer: {
    flex: 1,
  },
  chatbotTitle: {
    color: colors.text,
    fontFamily: Fonts.bold,
    fontSize: 16,
    marginBottom: 4,
  },
  chatbotSubtitle: {
    color: colors.textMuted,
    fontFamily: Fonts.regular,
    fontSize: 13,
  },
  sectionDivider: {
    height: 1,
    backgroundColor: colors.sectionDivider,
    marginVertical: 25,
  },
});
