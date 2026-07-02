import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Fonts } from '@/constants/theme';
import { useTheme } from '@/context/theme';
import Animated, { FadeInDown } from 'react-native-reanimated';
import Body from 'react-native-body-highlighter';
import { activityService } from '@/api-service/sportif/activity-service/activityService';
import { WorkoutActivityResponseDTO, PerformedExerciseResponseDTO } from '@/models/activity';

const mapMuscleToSlug = (name: string | null): string => {
  if (!name) return 'chest';
  const n = name.toLowerCase();
  if (n.includes('chest') || n.includes('pect')) return 'chest';
  if (n.includes('bicep')) return 'biceps';
  if (n.includes('tricep')) return 'triceps';
  if (n.includes('lower back') || n.includes('lomb')) return 'lower-back';
  if (n.includes('upper back') || n.includes('dos') || n.includes('lat')) return 'upper-back';
  if (n.includes('back')) return 'upper-back';
  if (n.includes('shoulder') || n.includes('deltoid') || n.includes('épaul')) return 'deltoids';
  if (n.includes('ab') || n.includes('core')) return 'abs';
  if (n.includes('quad') || n.includes('jambe') || n.includes('leg')) return 'quadriceps';
  if (n.includes('hamstring') || n.includes('ischio')) return 'hamstrings';
  if (n.includes('glute') || n.includes('fess')) return 'gluteal';
  if (n.includes('calv') || n.includes('mollet')) return 'calves';
  if (n.includes('forearm') || n.includes('avant')) return 'forearm';
  if (n.includes('neck') || n.includes('cou')) return 'neck';
  if (n.includes('trapezius') || n.includes('trap')) return 'trapezius';
  if (n.includes('oblique')) return 'obliques';
  if (n.includes('adductor')) return 'adductors';
  return 'chest';
};

// ── Exercise Block ────────────────────────────────────────────────────────────
function ExerciseBlock({
  ex,
  colors,
  index,
}: {
  ex: PerformedExerciseResponseDTO;
  colors: any;
  index: number;
}) {
  return (
    <Animated.View entering={FadeInDown.delay(300 + index * 60).duration(400)}>
      <View style={[eb.container, { borderTopColor: colors.sectionDivider }]}>
        {/* Exercise header */}
        <View style={eb.header}>
          <View style={[eb.imgBox, { backgroundColor: colors.card }]}>
            {ex.gifUrl ? (
              <Image source={{ uri: ex.gifUrl }} style={eb.img} contentFit="contain" />
            ) : (
              <Ionicons name="barbell-outline" size={28} color={colors.textMuted} />
            )}
          </View>
          <Text style={[eb.name, { color: colors.text }]}>
            {ex.name.charAt(0).toUpperCase() + ex.name.slice(1)}
          </Text>
        </View>

        {/* Sets */}
        {ex.sets && ex.sets.length > 0 ? (
          ex.sets.map((set, i) => {
            const isOdd = i % 2 === 0;
            return (
              <View
                key={set.id ?? i}
                style={[eb.setRow, { backgroundColor: isOdd ? colors.background : colors.backgroundSecondary }]}
              >
                <Text style={[eb.setNum, { color: colors.blue }]}>{set.setOrder ?? i + 1}</Text>
                <View style={{ flex: 1 }}>
                  <Text style={[eb.setInfo, { color: colors.text }]}>
                    {set.weight ?? 0}kg × {set.reps ?? 0} reps
                  </Text>
                  {set.isPersonalRecord && (
                    <View style={eb.recordRow}>
                      <MaterialCommunityIcons name="medal" size={14} color="#FFD700" />
                      <Text style={eb.recordText}> 1RM</Text>
                    </View>
                  )}
                </View>
              </View>
            );
          })
        ) : (
          <View style={[eb.setRow, { backgroundColor: colors.backgroundSecondary }]}>
            <Text style={[eb.setInfo, { color: colors.textMuted }]}>Aucune série enregistrée</Text>
          </View>
        )}
      </View>
    </Animated.View>
  );
}

const eb = StyleSheet.create({
  container: { borderTopWidth: 1, marginTop: 10 },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 12 },
  imgBox: { width: 50, height: 50, borderRadius: 8, justifyContent: 'center', alignItems: 'center', marginRight: 14, overflow: 'hidden' },
  img: { width: '90%', height: '90%' },
  name: { fontSize: 16, fontFamily: Fonts.bold, flex: 1 },
  setRow: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 10 },
  setNum: { width: 28, fontSize: 15, fontFamily: Fonts.bold },
  setInfo: { fontSize: 15, fontFamily: Fonts.regular },
  recordRow: { flexDirection: 'row', alignItems: 'center', marginTop: 2 },
  recordText: { color: '#FFD700', fontSize: 12, fontFamily: Fonts.semiBold },
});

// ── Helpers ───────────────────────────────────────────────────────────────────
const formatDuration = (start: string, end?: string): string => {
  if (!end) return '—';
  const diff = Math.floor((new Date(end).getTime() - new Date(start).getTime()) / 1000);
  const h = Math.floor(diff / 3600);
  const m = Math.floor((diff % 3600) / 60);
  const s = diff % 60;
  if (h > 0) return `${h}h ${m}min`;
  if (m > 0) return `${m}min ${s}s`;
  return `${s}s`;
};

const formatDate = (isoDate: string): string => {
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

// ── Main Screen ───────────────────────────────────────────────────────────────
export default function WorkoutDetailScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const s = makeStyles(colors);
  const { activityId } = useLocalSearchParams<{ activityId: string }>();

  const [activity, setActivity] = useState<WorkoutActivityResponseDTO | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!activityId) return;
    const fetchActivity = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const data = await activityService.getActivityById(Number(activityId));
        setActivity(data);
      } catch (err) {
        console.error('Failed to fetch activity:', err);
        setError('Impossible de charger cette activité.');
      } finally {
        setIsLoading(false);
      }
    };
    fetchActivity();
  }, [activityId]);

  return (
    <SafeAreaView style={s.root} edges={['top']}>

      {/* Header */}
      <Animated.View entering={FadeInDown.delay(0).duration(400)} style={[s.header, { borderBottomColor: colors.sectionDivider }]}>
        <TouchableOpacity onPress={() => router.back()} style={s.headerBtn}>
          <Ionicons name="arrow-back" size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={s.headerTitle}>Workout</Text>
        <TouchableOpacity style={s.headerBtn}>
          <Ionicons name="ellipsis-vertical" size={22} color={colors.text} />
        </TouchableOpacity>
      </Animated.View>

      {/* Loading */}
      {isLoading && (
        <View style={s.centeredBox}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={[s.loadingText, { color: colors.textMuted }]}>Chargement...</Text>
        </View>
      )}

      {/* Error */}
      {!isLoading && error && (
        <View style={s.centeredBox}>
          <Ionicons name="cloud-offline-outline" size={48} color={colors.textMuted} />
          <Text style={[s.errorText, { color: colors.textMuted }]}>{error}</Text>
        </View>
      )}

      {/* Content */}
      {!isLoading && !error && (
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={s.scroll}>

          {/* User Info */}
          <Animated.View entering={FadeInDown.delay(80).duration(400)} style={s.userRow}>
            <Image
              source={{ uri: 'https://ui-avatars.com/api/?name=Moi&background=333333&color=fff&size=150' }}
              style={s.avatar}
            />
            <View>
              <Text style={[s.userName, { color: colors.text }]}>Moi</Text>
              <Text style={[s.userTime, { color: colors.textMuted }]}>
                {activity ? formatDate(activity.startTime) : '—'}
              </Text>
            </View>
          </Animated.View>

          {/* Workout Title */}
          <Animated.Text entering={FadeInDown.delay(140).duration(400)} style={[s.workoutTitle, { color: colors.text }]}>
            {activity?.title ?? 'Workout'}
          </Animated.Text>

          <View style={[s.divider, { backgroundColor: colors.sectionDivider }]} />

          {/* Body diagram + stats */}
          <Animated.View entering={FadeInDown.delay(180).duration(400)} style={s.bodySection}>
            {/* Body diagrams */}
            <View style={s.bodyImages}>
              {(() => {
                const mappedData: { slug: string; intensity: number }[] = [];
                if (activity?.exercises) {
                  activity.exercises.forEach(ex => {
                    if (ex.target) mappedData.push({ slug: mapMuscleToSlug(ex.target), intensity: 2 });
                    if (ex.secondaryMuscles) {
                      ex.secondaryMuscles.forEach(m => mappedData.push({ slug: mapMuscleToSlug(m), intensity: 1 }));
                    }
                  });
                }
                
                // Remove duplicates, keeping highest intensity
                const uniqueDataMap = new Map<string, number>();
                mappedData.forEach(item => {
                  if (!uniqueDataMap.has(item.slug) || uniqueDataMap.get(item.slug)! < item.intensity) {
                    uniqueDataMap.set(item.slug, item.intensity);
                  }
                });
                
                const finalData = Array.from(uniqueDataMap.entries()).map(([slug, intensity]) => ({ slug, intensity }));

                return (
                  <>
                    <View style={s.bodyImgContainer}>
                      <Body
                        data={finalData}
                        gender="male"
                        side="front"
                        scale={0.8}
                        colors={['#66B2FF', colors.primary]}
                      />
                    </View>
                    <View style={s.bodyImgContainer}>
                      <Body
                        data={finalData}
                        gender="male"
                        side="back"
                        scale={0.8}
                        colors={['#66B2FF', colors.primary]}
                      />
                    </View>
                  </>
                );
              })()}
            </View>

            {/* Stats */}
            <View style={s.statsCol}>
              <Text style={[s.statLabel, { color: colors.textMuted }]}>Duration</Text>
              <Text style={[s.statValue, { color: colors.text }]}>
                {activity ? formatDuration(activity.startTime, activity.endTime) : '—'}
              </Text>

              <Text style={[s.statLabel, { color: colors.textMuted, marginTop: 12 }]}>Volume</Text>
              <Text style={[s.statValue, { color: colors.text }]}>
                {activity?.totalVolumeKg != null ? `${activity.totalVolumeKg} kg` : '—'}
              </Text>

              <Text style={[s.statLabel, { color: colors.textMuted, marginTop: 12 }]}>Calories</Text>
              <Text style={[s.statValue, { color: colors.text }]}>
                {activity?.caloriesBurned ?? '—'}
              </Text>

              <Text style={[s.statLabel, { color: colors.textMuted, marginTop: 12 }]}>Records</Text>
              <View style={s.recordBadge}>
                <MaterialCommunityIcons name="medal" size={18} color="#FFD700" />
                <Text style={[s.statValue, { color: colors.text }]}> {activity?.recordsCount ?? 0}</Text>
              </View>
            </View>
          </Animated.View>

          <View style={[s.divider, { backgroundColor: colors.sectionDivider }]} />

          {/* View Analysis Button */}
          <Animated.View entering={FadeInDown.delay(220).duration(400)}>
            <TouchableOpacity style={[s.analysisBtn, { backgroundColor: colors.blue }]}>
              <Text style={[s.analysisBtnText, { color: '#FFFFFF' }]}>View Analysis</Text>
            </TouchableOpacity>
          </Animated.View>

          {/* Invite row */}
          <Animated.View entering={FadeInDown.delay(240).duration(400)} style={s.inviteRow}>
            <Text style={[s.inviteLabel, { color: colors.textMuted }]}>With someone who didn't log?</Text>
            <TouchableOpacity style={[s.inviteBtn, { borderColor: colors.blue }]}>
              <Text style={[s.inviteBtnText, { color: colors.blue }]}>Invite To Lyfta</Text>
            </TouchableOpacity>
          </Animated.View>

          <View style={[s.divider, { backgroundColor: colors.sectionDivider }]} />

          {/* Like section */}
          <Animated.View entering={FadeInDown.delay(260).duration(400)} style={s.likeSection}>
            <Text style={[s.likeTitle, { color: colors.text }]}>Be the first to give a Like!</Text>
            <View style={s.likeActions}>
              <TouchableOpacity style={s.likeBtn}>
                <Ionicons name="thumbs-up-outline" size={24} color={colors.textMuted} />
              </TouchableOpacity>
              <TouchableOpacity style={s.likeBtn}>
                <Ionicons name="arrow-redo-outline" size={24} color={colors.textMuted} />
              </TouchableOpacity>
            </View>
          </Animated.View>

          <View style={[s.divider, { backgroundColor: colors.sectionDivider }]} />

          {/* Exercises section header */}
          <Animated.View entering={FadeInDown.delay(280).duration(400)} style={s.exSectionHeader}>
            <Text style={[s.exSectionTitle, { color: colors.text }]}>Exercises</Text>
            <TouchableOpacity>
              <Ionicons name="information-circle-outline" size={24} color={colors.textMuted} />
            </TouchableOpacity>
          </Animated.View>

          {/* Exercise list */}
          {activity?.exercises && activity.exercises.length > 0 ? (
            activity.exercises.map((ex, i) => (
              <ExerciseBlock key={ex.id ?? i} ex={ex} colors={colors} index={i} />
            ))
          ) : (
            <Animated.View entering={FadeInDown.delay(300).duration(400)} style={s.emptyExercises}>
              <Ionicons name="barbell-outline" size={36} color={colors.textMuted} />
              <Text style={[s.emptyExercisesText, { color: colors.textMuted }]}>
                Aucun exercice enregistré
              </Text>
            </Animated.View>
          )}

          <View style={{ height: 40 }} />
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

// ── Styles ────────────────────────────────────────────────────────────────────
function makeStyles(colors: any) {
  return StyleSheet.create({
    root: { flex: 1, backgroundColor: colors.background },
    header: {
      flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
      paddingHorizontal: 16, paddingVertical: 14, borderBottomWidth: 1,
    },
    headerBtn: { padding: 4 },
    headerTitle: { fontSize: 18, fontFamily: Fonts.bold, color: colors.text },
    scroll: { paddingBottom: 20 },
    centeredBox: {
      flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12,
    },
    loadingText: { fontSize: 14, fontFamily: Fonts.regular },
    errorText: { fontSize: 14, fontFamily: Fonts.regular, textAlign: 'center', paddingHorizontal: 30 },
    userRow: {
      flexDirection: 'row', alignItems: 'center',
      paddingHorizontal: 16, paddingTop: 16, paddingBottom: 12, gap: 12,
    },
    avatar: { width: 44, height: 44, borderRadius: 22, backgroundColor: colors.card },
    userName: { fontSize: 15, fontFamily: Fonts.bold },
    userTime: { fontSize: 12, fontFamily: Fonts.regular, marginTop: 2 },
    workoutTitle: { fontSize: 20, fontFamily: Fonts.bold, paddingHorizontal: 16, marginBottom: 14 },
    divider: { height: 1, marginVertical: 4 },
    bodySection: { flexDirection: 'row', paddingHorizontal: 16, paddingVertical: 16, alignItems: 'center' },
    bodyImages: { flexDirection: 'row', flex: 1, gap: 8, justifyContent: 'center', alignItems: 'center' },
    bodyImgContainer: { flex: 1, height: 180, justifyContent: 'center', alignItems: 'center' },
    statsCol: { width: 110, paddingLeft: 16 },
    statLabel: { fontSize: 12, fontFamily: Fonts.regular },
    statValue: { fontSize: 18, fontFamily: Fonts.bold },
    recordBadge: { flexDirection: 'row', alignItems: 'center' },
    analysisBtn: { borderRadius: 30, marginHorizontal: 16, marginVertical: 16, paddingVertical: 15, alignItems: 'center' },
    analysisBtnText: { fontSize: 16, fontFamily: Fonts.bold },
    inviteRow: {
      flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
      paddingHorizontal: 16, paddingBottom: 14, flexWrap: 'wrap', gap: 8,
    },
    inviteLabel: { fontSize: 13, fontFamily: Fonts.regular, flex: 1 },
    inviteBtn: { borderWidth: 1, borderRadius: 20, paddingHorizontal: 14, paddingVertical: 7 },
    inviteBtnText: { fontSize: 13, fontFamily: Fonts.semiBold },
    likeSection: { paddingHorizontal: 16, paddingVertical: 14 },
    likeTitle: { fontSize: 15, fontFamily: Fonts.bold, marginBottom: 12 },
    likeActions: { flexDirection: 'row', gap: 24 },
    likeBtn: { padding: 4 },
    exSectionHeader: {
      flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
      paddingHorizontal: 16, paddingVertical: 14,
    },
    exSectionTitle: { fontSize: 16, fontFamily: Fonts.bold },
    emptyExercises: { alignItems: 'center', paddingVertical: 30, gap: 8 },
    emptyExercisesText: { fontSize: 14, fontFamily: Fonts.regular },
  });
}
