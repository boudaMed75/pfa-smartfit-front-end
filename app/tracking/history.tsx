import React, { useEffect, useState } from 'react';
import {
  StyleSheet,
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useTheme } from '@/context/theme';
import { Fonts } from '@/constants/theme';
import { activityService } from '@/api-service/sportif/activity-service/activityService';
import { WorkoutActivitySummaryDTO } from '@/models/activity';
import { FeedPost } from '@/components/home/FeedPost';

// ── Helpers ───────────────────────────────────────────────────────────────────
const formatDuration = (start: string, end?: string): string => {
  if (!end) return '—';
  const diff = Math.floor((new Date(end).getTime() - new Date(start).getTime()) / 1000);
  const h = Math.floor(diff / 3600);
  const m = Math.floor((diff % 3600) / 60);
  if (h > 0) return `${h}h ${m}min`;
  return `${m}min`;
};

const formatTimeAgo = (isoDate: string): string => {
  const date = new Date(isoDate);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffH = Math.floor(diffMs / (1000 * 60 * 60));
  const diffD = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  if (diffH < 1) return 'Just now';
  if (diffH < 24) return `${diffH}h ago`;
  if (diffD === 1) return 'Yesterday';
  return date.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
};

const mapExercises = (activity: WorkoutActivitySummaryDTO) => {
  if (!activity.exercises || activity.exercises.length === 0) return [];
  return activity.exercises.map(ex => ({
    name: ex.name.charAt(0).toUpperCase() + ex.name.slice(1),
    sets: ex.sets?.length ?? 0,
    image: ex.gifUrl ?? '',
  }));
};

// ── Main Screen ───────────────────────────────────────────────────────────────
export default function HistoryScreen() {
  const router = useRouter();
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
        setActivities(data.content);
      } else {
        setActivities(prev => [...prev, ...data.content]);
      }
      setHasMore(!data.last);
      setPage(pageNumber);
    } catch (err) {
      console.error('Failed to load activities:', err);
      setError('Impossible de charger l\'historique.');
    } finally {
      setIsLoading(false);
      setIsFetchingMore(false);
    }
  };

  useEffect(() => {
    fetchActivities(0);
  }, []);

  // Compute summary stats from real data
  const totalActivities = activities.length;
  const totalSeconds = activities.reduce((acc, a) => {
    if (!a.endTime) return acc;
    return acc + Math.floor((new Date(a.endTime).getTime() - new Date(a.startTime).getTime()) / 1000);
  }, 0);
  const totalHours = Math.floor(totalSeconds / 3600);
  const totalMinutes = Math.floor((totalSeconds % 3600) / 60);
  const totalCalories = activities.reduce((acc, a) => acc + (a.caloriesBurned ?? 0), 0);

  return (
    <SafeAreaView style={styles.root} edges={['top']}>

      {/* Header */}
      <Animated.View entering={FadeInDown.delay(0).duration(400)} style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color={colors.text} />
        </TouchableOpacity>
        <View>
          <Text style={styles.title}>History</Text>
          <Text style={styles.subtitle}>Your past workouts</Text>
        </View>
      </Animated.View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>

        {/* Stats Summary */}
        <Animated.View entering={FadeInDown.delay(80).duration(400)} style={styles.statsRow}>
          <View style={[styles.statBox, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.statValue, { color: colors.primary }]}>{totalActivities}</Text>
            <Text style={[styles.statLabel, { color: colors.textMuted }]}>Workouts</Text>
          </View>
          <View style={[styles.statBox, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.statValue, { color: colors.primary }]}>
              {totalHours > 0 ? `${totalHours}h ${totalMinutes}m` : `${totalMinutes}m`}
            </Text>
            <Text style={[styles.statLabel, { color: colors.textMuted }]}>Total time</Text>
          </View>
          <View style={[styles.statBox, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.statValue, { color: colors.primary }]}>
              {totalCalories >= 1000 ? `${(totalCalories / 1000).toFixed(1)}k` : totalCalories}
            </Text>
            <Text style={[styles.statLabel, { color: colors.textMuted }]}>Kcal</Text>
          </View>
        </Animated.View>

        <View style={[styles.sectionDivider, { backgroundColor: colors.sectionDivider }]} />

        {/* Activities Label */}
        <Animated.View entering={FadeInDown.delay(140).duration(400)} style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>All Activities</Text>
          <MaterialCommunityIcons name="history" size={20} color={colors.primary} />
        </Animated.View>

        {/* Loading */}
        {isLoading && (
          <View style={styles.centeredBox}>
            <ActivityIndicator size="large" color={colors.primary} />
          </View>
        )}

        {/* Error */}
        {!isLoading && error && (
          <View style={styles.centeredBox}>
            <Ionicons name="cloud-offline-outline" size={48} color={colors.textMuted} />
            <Text style={[styles.emptyTitle, { color: colors.textMuted }]}>{error}</Text>
          </View>
        )}

        {/* Empty state */}
        {!isLoading && !error && activities.length === 0 && (
          <Animated.View entering={FadeInDown.delay(200).duration(400)} style={styles.centeredBox}>
            <Ionicons name="barbell-outline" size={56} color={colors.textMuted} />
            <Text style={[styles.emptyTitle, { color: colors.text }]}>Aucune activité trouvée</Text>
            <Text style={[styles.emptySubtitle, { color: colors.textMuted }]}>
              Commencez votre premier entraînement pour le voir apparaître ici.
            </Text>
          </Animated.View>
        )}

        {/* Activity Feed */}
        {!isLoading && !error && activities.map((activity, index) => (
          <Animated.View key={activity.id} entering={FadeInDown.delay(200 + index * 60).duration(400)}>
            <FeedPost
              userName="Moi"
              userAvatar="https://ui-avatars.com/api/?name=Moi&background=333333&color=fff&size=150"
              timeAgo={formatTimeAgo(activity.startTime)}
              workoutTitle={activity.title}
              duration={formatDuration(activity.startTime, activity.endTime)}
              volume={activity.totalVolumeKg != null ? `${activity.totalVolumeKg} kg` : '—'}
              recordsCount={activity.recordsCount ?? 0}
              exercises={mapExercises(activity)}
              activityId={activity.id}
            />
            <View style={[styles.postDivider, { backgroundColor: colors.sectionDivider }]} />
          </Animated.View>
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
              <Text style={styles.loadMoreText}>Charger plus d'activités</Text>
            )}
          </TouchableOpacity>
        )}

      </ScrollView>
    </SafeAreaView>
  );
}

// ── Styles ────────────────────────────────────────────────────────────────────
const makeStyles = (colors: any) => StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 20,
    gap: 16,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.card,
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    fontSize: 24,
    fontFamily: Fonts.bold,
    color: colors.text,
  },
  subtitle: {
    fontSize: 14,
    fontFamily: Fonts.regular,
    color: colors.textMuted,
  },
  scrollContent: {
    paddingBottom: 40,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    marginBottom: 8,
    gap: 10,
  },
  statBox: {
    flex: 1,
    padding: 14,
    borderRadius: 14,
    alignItems: 'center',
    borderWidth: 1,
  },
  statValue: {
    fontSize: 20,
    fontFamily: Fonts.bold,
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 11,
    fontFamily: Fonts.regular,
  },
  sectionDivider: {
    height: 1,
    marginVertical: 20,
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
  },
  centeredBox: {
    alignItems: 'center',
    paddingVertical: 50,
    paddingHorizontal: 30,
    gap: 10,
  },
  emptyTitle: {
    fontSize: 16,
    fontFamily: Fonts.bold,
    textAlign: 'center',
    marginTop: 8,
  },
  emptySubtitle: {
    fontSize: 13,
    fontFamily: Fonts.regular,
    textAlign: 'center',
    marginTop: 4,
  },
  postDivider: {
    height: 1,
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
