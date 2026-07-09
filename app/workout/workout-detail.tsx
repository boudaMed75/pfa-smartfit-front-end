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
import { exerciceService } from '@/api-service/shared/exerciceService';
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

        {/* API Info Chips */}
        {(ex.bodyPart || ex.target || ex.equipment) && (
          <View style={eb.chipsRow}>
            {ex.bodyPart && (
              <View style={[eb.chip, { backgroundColor: colors.backgroundSecondary, borderColor: colors.border || 'rgba(0,0,0,0.1)' }]}>
                <MaterialCommunityIcons name="human" size={12} color={colors.primary} />
                <Text style={[eb.chipText, { color: colors.text }]}>{ex.bodyPart}</Text>
              </View>
            )}
            {ex.target && (
              <View style={[eb.chip, { backgroundColor: colors.primary + '22', borderColor: 'transparent' }]}>
                <MaterialCommunityIcons name="target" size={12} color={colors.primary} />
                <Text style={[eb.chipText, { color: colors.primary }]}>{ex.target}</Text>
              </View>
            )}
            {ex.equipment && (
              <View style={[eb.chip, { backgroundColor: colors.primary + '15', borderColor: 'transparent' }]}>
                <MaterialCommunityIcons name="dumbbell" size={12} color={colors.primary} />
                <Text style={[eb.chipText, { color: colors.primary }]}>{ex.equipment}</Text>
              </View>
            )}
          </View>
        )}
        {ex.secondaryMuscles && ex.secondaryMuscles.length > 0 && (
          <View style={eb.secRow}>
            <Text style={[eb.secLabel, { color: colors.textMuted }]}>Muscles secondaires : </Text>
            <Text style={[eb.secValue, { color: colors.textMuted }]}>{ex.secondaryMuscles.join(', ')}</Text>
          </View>
        )}

        {/* Sets */}
        {ex.sets && ex.sets.length > 0 ? (
          ex.sets.map((set, i) => {
            const isOdd = i % 2 === 0;
            return (
              <View
                key={set.id ?? i}
                style={[eb.setRow, { backgroundColor: isOdd ? colors.background : colors.backgroundSecondary }]}
              >
                <Text style={[eb.setNum, { color: colors.primary }]}>{set.setOrder ?? i + 1}</Text>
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
  chipsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, paddingHorizontal: 16, paddingBottom: 10 },
  chip: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12, borderWidth: 1 },
  chipText: { fontSize: 12, fontFamily: Fonts.semiBold },
  secRow: { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: 16, paddingBottom: 10 },
  secLabel: { fontSize: 12, fontFamily: Fonts.semiBold },
  secValue: { fontSize: 12, fontFamily: Fonts.regular },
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

const getComputedVolume = (act?: WorkoutActivityResponseDTO | null): string => {
  if (!act) return '—';
  let vol = act.totalVolumeKg;
  if ((vol == null || vol === 0) && act.exercises) {
    vol = 0;
    for (const ex of act.exercises) {
      if (ex.sets) {
        for (const s of ex.sets) {
          vol += (s.weight || 0) * (s.reps || 0);
        }
      }
    }
  }
  return vol != null && vol > 0 ? `${Math.round(vol)} kg` : '—';
};

const getComputedRecordsCount = (act?: WorkoutActivityResponseDTO | null): number => {
  if (!act) return 0;
  if (act.recordsCount != null && act.recordsCount > 0) return act.recordsCount;
  let recs = 0;
  if (act.exercises) {
    for (const ex of act.exercises) {
      if (ex.sets) {
        for (const s of ex.sets) {
          if (s.isPersonalRecord) recs++;
        }
      }
    }
  }
  return recs;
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
        
        if (data && data.exercises && data.exercises.length > 0) {
          const enrichedExercises = await Promise.all(
            data.exercises.map(async (ex) => {
              if (ex.target && ex.bodyPart && ex.equipment && ex.secondaryMuscles) {
                return ex;
              }
              try {
                if (ex.exerciseDbId) {
                  const detail = await exerciceService.getExerciceById(String(ex.exerciseDbId));
                  return {
                    ...ex,
                    target: ex.target || detail.target || undefined,
                    bodyPart: ex.bodyPart || detail.bodyPart || undefined,
                    equipment: ex.equipment || detail.equipment || undefined,
                    secondaryMuscles: ex.secondaryMuscles || detail.secondaryMuscles || undefined,
                    gifUrl: ex.gifUrl || detail.gifUrl || undefined,
                  };
                }
              } catch (e) {
                // Fallback silencieux en cas d'erreur réseau sur les détails
              }
              return ex;
            })
          );
          data.exercises = enrichedExercises;
        }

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
        <Text style={s.headerTitle}>Détail de la séance</Text>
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

          {/* Workout Title & Badges */}
          <Animated.View entering={FadeInDown.delay(140).duration(400)} style={s.titleContainer}>
            <Text style={[s.workoutTitle, { color: colors.text }]}>
              {activity?.title ?? "Séance d'entraînement"}
            </Text>
            {activity && (
              <View style={s.badgeRow}>
                <View style={[s.badge, { backgroundColor: activity.activityType === 'CARDIO' ? '#FF6B6B22' : colors.primary + '22' }]}>
                  <MaterialCommunityIcons 
                    name={activity.activityType === 'CARDIO' ? 'run' : 'dumbbell'} 
                    size={14} 
                    color={activity.activityType === 'CARDIO' ? '#FF6B6B' : colors.primary} 
                  />
                  <Text style={[s.badgeText, { color: activity.activityType === 'CARDIO' ? '#FF6B6B' : colors.primary }]}>
                    {activity.activityType === 'CARDIO' ? 'CARDIO' : 'MUSCULATION'}
                  </Text>
                </View>
                <View style={[s.badge, { backgroundColor: colors.primary + '22' }]}>
                  <Ionicons name="checkmark-circle-outline" size={14} color={colors.primary} />
                  <Text style={[s.badgeText, { color: colors.primary }]}>
                    {activity.status === 'COMPLETED' ? 'Terminé' : activity.status === 'IN_PROGRESS' ? 'En cours' : 'Planifié'}
                  </Text>
                </View>
              </View>
            )}
          </Animated.View>

          {/* Description Card */}
          {activity?.description ? (
            <Animated.View entering={FadeInDown.delay(160).duration(400)} style={[s.descCard, { backgroundColor: colors.card, borderColor: colors.sectionDivider }]}>
              <Text style={[s.descTitle, { color: colors.textMuted }]}>Description</Text>
              <Text style={[s.descText, { color: colors.text }]}>{activity.description}</Text>
            </Animated.View>
          ) : null}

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
                      ex.secondaryMuscles.forEach((m: string) => mappedData.push({ slug: mapMuscleToSlug(m), intensity: 1 }));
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
                        data={finalData as any}
                        gender="male"
                        side="front"
                        scale={0.8}
                        colors={['#1A4D33', colors.primary]}
                      />
                    </View>
                    <View style={s.bodyImgContainer}>
                      <Body
                        data={finalData as any}
                        gender="male"
                        side="back"
                        scale={0.8}
                        colors={['#1A4D33', colors.primary]}
                      />
                    </View>
                  </>
                );
              })()}
            </View>

            {/* Stats */}
            <View style={s.statsCol}>
              <Text style={[s.statLabel, { color: colors.textMuted }]}>Durée</Text>
              <Text style={[s.statValue, { color: colors.text }]}>
                {activity ? formatDuration(activity.startTime, activity.endTime) : '—'}
              </Text>

              {activity?.activityType === 'CARDIO' ? (
                <>
                  <Text style={[s.statLabel, { color: colors.textMuted, marginTop: 12 }]}>Distance</Text>
                  <Text style={[s.statValue, { color: colors.text }]}>
                    {activity.distanceMeters ? (activity.distanceMeters >= 1000 ? `${(activity.distanceMeters / 1000).toFixed(2)} km` : `${activity.distanceMeters} m`) : '—'}
                  </Text>

                  <Text style={[s.statLabel, { color: colors.textMuted, marginTop: 12 }]}>Rythme moyen</Text>
                  <Text style={[s.statValue, { color: colors.text }]}>
                    {activity.averagePace ? `${activity.averagePace} min/km` : '—'}
                  </Text>

                  {activity.elevationGainMeters != null && (
                    <>
                      <Text style={[s.statLabel, { color: colors.textMuted, marginTop: 12 }]}>Dénivelé</Text>
                      <Text style={[s.statValue, { color: colors.text }]}>
                        +{activity.elevationGainMeters} m
                      </Text>
                    </>
                  )}
                </>
              ) : (
                <>
                  <Text style={[s.statLabel, { color: colors.textMuted, marginTop: 12 }]}>Volume</Text>
                  <Text style={[s.statValue, { color: colors.text }]}>
                    {getComputedVolume(activity)}
                  </Text>
                </>
              )}

              <Text style={[s.statLabel, { color: colors.textMuted, marginTop: 12 }]}>Calories</Text>
              <Text style={[s.statValue, { color: colors.text }]}>
                {activity?.caloriesBurned != null ? `${activity.caloriesBurned} kcal` : '—'}
              </Text>

              <Text style={[s.statLabel, { color: colors.textMuted, marginTop: 12 }]}>Records</Text>
              <View style={s.recordBadge}>
                <MaterialCommunityIcons name="medal" size={18} color="#FFD700" />
                <Text style={[s.statValue, { color: colors.text }]}> {getComputedRecordsCount(activity)}</Text>
              </View>
            </View>
          </Animated.View>

          <View style={[s.divider, { backgroundColor: colors.sectionDivider }]} />

          {/* View Analysis Button */}
          <Animated.View entering={FadeInDown.delay(220).duration(400)}>
            <TouchableOpacity style={[s.analysisBtn, { backgroundColor: colors.primary }]}>
              <Text style={[s.analysisBtnText, { color: colors.primaryText }]}>Voir l'analyse détaillée</Text>
            </TouchableOpacity>
          </Animated.View>

          {/* Invite row */}
          <Animated.View entering={FadeInDown.delay(240).duration(400)} style={s.inviteRow}>
            <Text style={[s.inviteLabel, { color: colors.textMuted }]}>Vous étiez accompagné(e) ?</Text>
            <TouchableOpacity style={[s.inviteBtn, { borderColor: colors.primary, backgroundColor: colors.primary + '11' }]}>
              <Text style={[s.inviteBtnText, { color: colors.primary }]}>Inviter un ami</Text>
            </TouchableOpacity>
          </Animated.View>

          <View style={[s.divider, { backgroundColor: colors.sectionDivider }]} />

          {/* Like section */}
          <Animated.View entering={FadeInDown.delay(260).duration(400)} style={s.likeSection}>
            <Text style={[s.likeTitle, { color: colors.text }]}>Soyez le premier à aimer cette séance !</Text>
            <View style={s.likeActions}>
              <TouchableOpacity style={[s.likeBtn, { backgroundColor: colors.backgroundSecondary, borderColor: colors.border, borderWidth: 1, borderRadius: 20, paddingHorizontal: 16, paddingVertical: 8, flexDirection: 'row', alignItems: 'center', gap: 6 }]}>
                <Ionicons name="thumbs-up-outline" size={20} color={colors.primary} />
                <Text style={{ color: colors.text, fontFamily: Fonts.medium, fontSize: 13 }}>J'aime</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[s.likeBtn, { backgroundColor: colors.backgroundSecondary, borderColor: colors.border, borderWidth: 1, borderRadius: 20, paddingHorizontal: 16, paddingVertical: 8, flexDirection: 'row', alignItems: 'center', gap: 6 }]}>
                <Ionicons name="share-social-outline" size={20} color={colors.primary} />
                <Text style={{ color: colors.text, fontFamily: Fonts.medium, fontSize: 13 }}>Partager</Text>
              </TouchableOpacity>
            </View>
          </Animated.View>

          <View style={[s.divider, { backgroundColor: colors.sectionDivider }]} />

          {/* Exercises section header */}
          <Animated.View entering={FadeInDown.delay(280).duration(400)} style={s.exSectionHeader}>
            <Text style={[s.exSectionTitle, { color: colors.text }]}>Exercices réalisés</Text>
            <TouchableOpacity>
              <Ionicons name="information-circle-outline" size={22} color={colors.primary} />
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
    titleContainer: { paddingHorizontal: 16, marginBottom: 14 },
    workoutTitle: { fontSize: 20, fontFamily: Fonts.bold, marginBottom: 8 },
    badgeRow: { flexDirection: 'row', gap: 8, flexWrap: 'wrap' },
    badge: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12 },
    badgeText: { fontSize: 12, fontFamily: Fonts.bold },
    descCard: { marginHorizontal: 16, marginBottom: 14, padding: 12, borderRadius: 12, borderWidth: 1 },
    descTitle: { fontSize: 12, fontFamily: Fonts.semiBold, marginBottom: 4 },
    descText: { fontSize: 14, fontFamily: Fonts.regular },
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
