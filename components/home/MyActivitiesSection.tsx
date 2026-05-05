import React, { useEffect, useState } from 'react';
import { StyleSheet, View, Text, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Fonts } from '@/constants/theme';
import { useTheme } from '@/context/theme';
import { activityService } from '@/api-service/sportif/activity-service/activityService';
import { WorkoutActivityResponseDTO } from '@/models/activity';
import { FeedPost } from '@/components/home/FeedPost';

export const MyActivitiesSection = () => {
  const { colors } = useTheme();
  const styles = makeStyles(colors);

  const [activities, setActivities] = useState<WorkoutActivityResponseDTO[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchActivities = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const data = await activityService.getMyActivities();
        setActivities(data);
      } catch (err: any) {
        console.error('Failed to load activities:', err);
        setError('Impossible de charger les activités.');
      } finally {
        setIsLoading(false);
      }
    };

    fetchActivities();
  }, []);

  /** Convert duration seconds to readable string */
  const formatDuration = (start: string, end?: string): string => {
    if (!end) return '—';
    const diff = Math.floor((new Date(end).getTime() - new Date(start).getTime()) / 1000);
    const h = Math.floor(diff / 3600);
    const m = Math.floor((diff % 3600) / 60);
    if (h > 0) return `${h}h ${m}min`;
    return `${m}min`;
  };

  /** Format time ago from ISO string */
  const formatTimeAgo = (isoDate: string): string => {
    const date = new Date(isoDate);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffH = Math.floor(diffMs / (1000 * 60 * 60));
    const diffD = Math.floor(diffMs / (1000 * 60 * 60 * 24));
    if (diffH < 1) return 'Just now';
    if (diffH < 24) return `${diffH}h ago`;
    if (diffD === 1) return 'Yesterday';
    return date.toLocaleDateString('fr-FR', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });
  };

  /** Map exercise list from API to FeedPost format */
  const mapExercises = (activity: WorkoutActivityResponseDTO) => {
    if (!activity.exercises || activity.exercises.length === 0) return [];
    return activity.exercises.map(ex => ({
      name: ex.name.charAt(0).toUpperCase() + ex.name.slice(1),
      sets: ex.sets?.length ?? 0,
      image: ex.gifUrl ?? '',
    }));
  };

  return (
    <View style={styles.section}>
      {/* Section Header */}
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>My Activities</Text>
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
          <Text style={styles.emptyTitle}>Aucune activité trouvée</Text>
          <Text style={styles.emptySubtitle}>
            Commencez votre premier entraînement pour le voir apparaître ici.
          </Text>
        </View>
      )}

      {/* Activities list */}
      {!isLoading && !error && activities.map((activity) => (
        <View key={activity.id}>
          <FeedPost
            userName="Moi"
            userAvatar={`https://ui-avatars.com/api/?name=Moi&background=333333&color=fff&size=150`}
            timeAgo={formatTimeAgo(activity.startTime)}
            workoutTitle={activity.title}
            duration={formatDuration(activity.startTime, activity.endTime)}
            volume={activity.totalVolumeKg != null ? `${activity.totalVolumeKg} kg` : '—'}
            recordsCount={activity.recordsCount ?? 0}
            exercises={mapExercises(activity)}
            activityId={activity.id}
          />
          <View style={styles.postDivider} />
        </View>
      ))}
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
});
