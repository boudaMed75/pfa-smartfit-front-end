import React, { useState, useCallback } from 'react';
import { StyleSheet, View, Text, ActivityIndicator, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from 'expo-router';
import { Fonts } from '@/constants/theme';
import { useTheme } from '@/context/theme';
import { useTranslation } from 'react-i18next';
import { activityService } from '@/api-service/sportif/activity-service/activityService';
import { WorkoutActivitySummaryDTO } from '@/models/activity';
import { FeedPost } from '@/components/home/FeedPost';

export const MyActivitiesSection = () => {
  const { t, i18n } = useTranslation();
  const { colors } = useTheme();
  const styles = makeStyles(colors);

  const [activities, setActivities] = useState<WorkoutActivitySummaryDTO[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(0);
  const [hasMore, setHasMore] = useState(true);
  const [isFetchingMore, setIsFetchingMore] = useState(false);

  const fetchActivities = async (pageNumber: number) => {
    if (pageNumber === 0) {
      setIsLoading(true);
    } else {
      setIsFetchingMore(true);
    }
    setError(null);
    try {
      const data = await activityService.getMyActivities(pageNumber, 10);
      if (pageNumber === 0) {
        setActivities(data.content || []);
      } else {
        setActivities((prev) => [...prev, ...(data.content || [])]);
      }
      setHasMore(!data.last);
      setPage(pageNumber);
    } catch (err: any) {
      console.error('Failed to load activities:', err);
      setError(t('home.error'));
    } finally {
      setIsLoading(false);
      setIsFetchingMore(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      fetchActivities(0);
    }, [])
  );

  /** Convert duration seconds to readable string */
  const formatDuration = (start?: string, end?: string): string => {
    if (!start || !end) return '—';
    const startDate = new Date(start);
    const endDate = new Date(end);
    if (isNaN(startDate.getTime()) || isNaN(endDate.getTime())) return '—';
    const diff = Math.floor((endDate.getTime() - startDate.getTime()) / 1000);
    if (diff <= 0) return '—';
    const h = Math.floor(diff / 3600);
    const m = Math.floor((diff % 3600) / 60);
    const s = diff % 60;
    if (h > 0) return `${h}h ${m}m`;
    if (m > 0) return `${m}m${s > 0 ? ` ${s}s` : ''}`;
    return `${s}s`;
  };

  /** Format time ago from ISO string */
  const formatTimeAgo = (isoDate?: string): string => {
    if (!isoDate) return t('home.justNow');
    const date = new Date(isoDate);
    if (isNaN(date.getTime())) return t('home.justNow');
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffH = Math.floor(diffMs / (1000 * 60 * 60));
    const diffD = Math.floor(diffMs / (1000 * 60 * 60 * 24));
    if (diffH < 1) return t('home.justNow');
    if (diffH < 24) return t('home.hoursAgo', { hours: diffH });
    if (diffD === 1) return t('home.yesterday');
    return date.toLocaleDateString(i18n.language, {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });
  };

  /** Calculate total volume with fallback on exercises */
  const getVolume = (activity: WorkoutActivitySummaryDTO): string => {
    let vol = activity.totalVolumeKg;
    if ((vol == null || vol === 0) && activity.exercises) {
      vol = 0;
      for (const ex of activity.exercises) {
        if (ex.sets) {
          for (const s of ex.sets) {
            vol += (s.weight || 0) * (s.reps || 0);
          }
        }
      }
    }
    return vol != null && vol > 0 ? `${Math.round(vol)} kg` : '—';
  };

  /** Calculate PR count with fallback on exercises */
  const getRecordsCount = (activity: WorkoutActivitySummaryDTO): number => {
    if (activity.recordsCount != null && activity.recordsCount > 0) return activity.recordsCount;
    let recs = 0;
    if (activity.exercises) {
      for (const ex of activity.exercises) {
        if (ex.sets) {
          for (const s of ex.sets) {
            if (s.isPersonalRecord) recs++;
          }
        }
      }
    }
    return recs;
  };

  /** Map exercise list from API to FeedPost format */
  const mapExercises = (activity: WorkoutActivitySummaryDTO) => {
    if (!activity.exercises || !Array.isArray(activity.exercises) || activity.exercises.length === 0) return [];
    
    const getReliableImage = (exerciseName: string) => {
      const name = exerciseName.toLowerCase();
      if (name.includes('bench') || name.includes('chest') || name.includes('push')) {
        return 'https://images.unsplash.com/photo-1571019614242-c5c5dee9f50b?q=80&w=2070&auto=format&fit=crop';
      }
      if (name.includes('squat') || name.includes('leg') || name.includes('press')) {
        return 'https://images.unsplash.com/photo-1541534741688-6078c6bfb5c5?q=80&w=2069&auto=format&fit=crop';
      }
      if (name.includes('deadlift') || name.includes('back') || name.includes('row') || name.includes('pull')) {
        return 'https://images.unsplash.com/photo-1581009146145-b5ef050c2e1e?q=80&w=2070&auto=format&fit=crop';
      }
      if (name.includes('curl') || name.includes('arm') || name.includes('tricep') || name.includes('bicep')) {
        return 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?q=80&w=2070&auto=format&fit=crop';
      }
      if (name.includes('core') || name.includes('abs') || name.includes('plank') || name.includes('crunch')) {
        return 'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?q=80&w=2070&auto=format&fit=crop';
      }
      return 'https://images.unsplash.com/photo-1517838277536-f5f99be501cd?q=80&w=2070&auto=format&fit=crop';
    };
    
    return activity.exercises.map((ex) => {
      return {
        name: ex.name ? ex.name.charAt(0).toUpperCase() + ex.name.slice(1) : 'Exercice',
        sets: ex.sets?.length ?? 0,
        image: ex.gifUrl || getReliableImage(ex.name || ''),
      };
    });
  };

  return (
    <View style={styles.section}>
      {/* Section Header */}
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>{t('home.myActivities')}</Text>
        <Ionicons name="time-outline" size={20} color={colors.primary} />
      </View>

      {/* Loading */}
      {isLoading && (
        <View style={styles.centeredBox}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      )}

      {/* Error */}
      {!isLoading && error && (
        <View style={styles.centeredBox}>
          <Ionicons name="cloud-offline-outline" size={36} color={colors.textMuted} />
          <Text style={styles.emptyText}>{error}</Text>
        </View>
      )}

      {/* Empty state */}
      {!isLoading && !error && activities.length === 0 && (
        <View style={styles.centeredBox}>
          <Ionicons name="barbell-outline" size={48} color={colors.textMuted} />
          <Text style={styles.emptyTitle}>{t('home.emptyTitle')}</Text>
          <Text style={styles.emptySubtitle}>
            {t('home.emptySubtitle')}
          </Text>
        </View>
      )}

      {/* Activities list */}
      {!isLoading && !error && activities.map((activity, idx) => (
        <View key={activity.id ?? idx}>
          <FeedPost
            userName={t('home.me')}
            userAvatar={`https://ui-avatars.com/api/?name=${t('home.me')}&background=333333&color=fff&size=150`}
            timeAgo={formatTimeAgo(activity.startTime)}
            workoutTitle={activity.title || 'Workout'}
            duration={formatDuration(activity.startTime, activity.endTime)}
            volume={getVolume(activity)}
            recordsCount={getRecordsCount(activity)}
            exercises={mapExercises(activity)}
            activityId={activity.id}
          />
          <View style={styles.postDivider} />
        </View>
      ))}

      {/* Load more button */}
      {!isLoading && !error && hasMore && activities.length > 0 && (
        <TouchableOpacity 
          style={styles.loadMoreButton} 
          onPress={() => fetchActivities(page + 1)}
          disabled={isFetchingMore}
        >
          {isFetchingMore ? (
            <ActivityIndicator size="small" color={colors.background} />
          ) : (
            <Text style={styles.loadMoreText}>{t('home.loadMore')}</Text>
          )}
        </TouchableOpacity>
      )}
    </View>
  );
};

const makeStyles = (colors: any) => StyleSheet.create({
  section: {
    paddingTop: 10,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontFamily: Fonts.bold,
    color: colors.text,
  },
  centeredBox: {
    alignItems: 'center',
    paddingHorizontal: 30,
    paddingVertical: 40,
    gap: 10,
  },
  emptyTitle: {
    fontSize: 16,
    fontFamily: Fonts.bold,
    color: colors.text,
    marginTop: 8,
    textAlign: 'center',
  },
  emptySubtitle: {
    fontSize: 13,
    fontFamily: Fonts.regular,
    color: colors.textMuted,
    textAlign: 'center',
    marginTop: 4,
  },
  emptyText: {
    fontSize: 14,
    fontFamily: Fonts.regular,
    color: colors.textMuted,
    marginTop: 8,
    textAlign: 'center',
  },
  postDivider: {
    height: 1,
    backgroundColor: colors.sectionDivider,
    marginVertical: 16,
  },
  loadMoreButton: {
    backgroundColor: colors.primary,
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 20,
    alignSelf: 'center',
    marginTop: 10,
    marginBottom: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadMoreText: {
    color: colors.background,
    fontFamily: Fonts.medium,
    fontSize: 14,
  },
});
