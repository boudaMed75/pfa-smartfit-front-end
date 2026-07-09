import React from 'react';
import { StyleSheet, View, Text, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Fonts } from '@/constants/theme';
import { useTheme } from '@/context/theme';
import { useTranslation } from 'react-i18next';

export interface WeeklySummaryProps {
  stats?: {
    totalWorkouts?: number;
    totalDurationMinutes?: number;
    totalVolumeKg?: number;
  } | null;
  isLoading?: boolean;
}

export const WeeklySummary: React.FC<WeeklySummaryProps> = ({ stats, isLoading }) => {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const router = useRouter();
  const styles = makeStyles(colors);

  const workoutsCount = stats?.totalWorkouts ?? 0;
  const durationMin = stats?.totalDurationMinutes ?? 0;
  const volumeKg = stats?.totalVolumeKg ?? 0;

  const formatDurationLabel = (mins: number) => {
    if (mins <= 0) return '0min';
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    if (h > 0 && m > 0) return `${h}h ${m}min`;
    if (h > 0) return `${h}h`;
    return `${m}min`;
  };

  return (
    <View style={styles.summarySection}>
      <View style={styles.summaryHeader}>
        <Text style={styles.summaryTitle}>{t('home.weeklySummary')}</Text>
        <TouchableOpacity onPress={() => router.push('/activity')}>
          <Text style={styles.seeMoreText}>{t('home.seeMore')}</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.summaryStatsRow}>
        <TouchableOpacity 
          style={styles.summaryStatItem}
          onPress={() => router.push('/activity')}
        >
          <Text style={styles.statValue}>{isLoading ? '...' : workoutsCount}</Text>
          <Text style={styles.statLabel}>{t('home.workouts')}</Text>
          {workoutsCount > 0 && (
            <View style={styles.statPillGreen}>
              <Ionicons name="caret-up" size={12} color={colors.green} />
              <Text style={[styles.statPillText, { color: colors.green }]}> {workoutsCount}</Text>
            </View>
          )}
        </TouchableOpacity>

        <View style={styles.summaryStatItem}>
          <Text style={styles.statValue}>{isLoading ? '...' : formatDurationLabel(durationMin)}</Text>
          <Text style={styles.statLabel}>{t('home.duration')}</Text>
          {durationMin > 0 && (
            <View style={styles.statPillGreen}>
              <Ionicons name="caret-up" size={12} color={colors.green} />
              <Text style={[styles.statPillText, { color: colors.green }]}> {formatDurationLabel(durationMin)}</Text>
            </View>
          )}
        </View>

        <View style={styles.summaryStatItem}>
          <Text style={styles.statValue}>{isLoading ? '...' : `${Math.round(volumeKg)} kg`}</Text>
          <Text style={styles.statLabel}>{t('home.volume')}</Text>
          {volumeKg > 0 && (
            <View style={styles.statPillGreen}>
              <Ionicons name="caret-up" size={12} color={colors.green} />
              <Text style={[styles.statPillText, { color: colors.green }]}> {Math.round(volumeKg)} kg</Text>
            </View>
          )}
        </View>
      </View>
    </View>
  );
};

const makeStyles = (colors: any) => StyleSheet.create({
  summarySection: {
    paddingHorizontal: 20,
    marginTop: 10,
  },
  summaryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  summaryTitle: {
    color: colors.text,
    fontFamily: Fonts.bold,
    fontSize: 16,
  },
  seeMoreText: {
    color: colors.primary,
    fontFamily: Fonts.semiBold,
    fontSize: 14,
  },
  summaryStatsRow: {
    flexDirection: 'row',
    justifyContent: 'flex-start',
    gap: 30,
  },
  summaryStatItem: {
    alignItems: 'flex-start',
  },
  statValue: {
    color: colors.text,
    fontFamily: Fonts.bold,
    fontSize: 16,
    marginBottom: 4,
  },
  statLabel: {
    color: colors.textMuted,
    fontFamily: Fonts.regular,
    fontSize: 13,
    marginBottom: 8,
  },
  statPillGreen: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.greenBg,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statPillText: {
    fontFamily: Fonts.bold,
    fontSize: 12,
  },
});
