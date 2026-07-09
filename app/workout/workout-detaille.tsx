import React, { useState, useEffect } from 'react';
import { 
  StyleSheet, 
  View, 
  Text, 
  ScrollView, 
  TouchableOpacity,
  Dimensions,
  Platform
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Colors, Fonts } from '@/constants/theme';
import { useTheme } from '@/context/theme';
import { exerciceReferenceClientService } from '@/api-service/client-service/exerciceReferenceClientService';
import { seanceEntrainementClientService } from '@/api-service/client-service/seanceEntrainementClientService';
import { SeanceEntrainementDto, ExerciceReferenceDto } from '@/models/seanceEntrainement';

const { width } = Dimensions.get('window');

const MUSCLE_COVERS: Record<string, string> = {
  PECTORAUX: 'https://images.unsplash.com/photo-1571019614242-c5c5dee9f50b?q=80&w=2070&auto=format&fit=crop',
  CHEST: 'https://images.unsplash.com/photo-1571019614242-c5c5dee9f50b?q=80&w=2070&auto=format&fit=crop',
  PECS: 'https://images.unsplash.com/photo-1571019614242-c5c5dee9f50b?q=80&w=2070&auto=format&fit=crop',
  DOS: 'https://images.unsplash.com/photo-1594381898411-846e7d193883?q=80&w=2070&auto=format&fit=crop',
  BACK: 'https://images.unsplash.com/photo-1594381898411-846e7d193883?q=80&w=2070&auto=format&fit=crop',
  EPAULES: 'https://images.unsplash.com/photo-1581009146145-b5ef050c2e1e?q=80&w=2070&auto=format&fit=crop',
  SHOULDERS: 'https://images.unsplash.com/photo-1581009146145-b5ef050c2e1e?q=80&w=2070&auto=format&fit=crop',
  JAMBES: 'https://images.unsplash.com/photo-1526506190301-3ddf28a7e0ad?q=80&w=2070&auto=format&fit=crop',
  LEGS: 'https://images.unsplash.com/photo-1526506190301-3ddf28a7e0ad?q=80&w=2070&auto=format&fit=crop',
  QUADRICEPS: 'https://images.unsplash.com/photo-1526506190301-3ddf28a7e0ad?q=80&w=2070&auto=format&fit=crop',
  BRAS: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?q=80&w=2070&auto=format&fit=crop',
  ARMS: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?q=80&w=2070&auto=format&fit=crop',
  BICEPS: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?q=80&w=2070&auto=format&fit=crop',
  TRICEPS: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?q=80&w=2070&auto=format&fit=crop',
  ABDOS: 'https://images.unsplash.com/photo-1540497077202-7c8a39991618?q=80&w=2070&auto=format&fit=crop',
  ABS: 'https://images.unsplash.com/photo-1540497077202-7c8a39991618?q=80&w=2070&auto=format&fit=crop',
  FESSIERS: 'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?q=80&w=2070&auto=format&fit=crop',
  GLUTES: 'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?q=80&w=2070&auto=format&fit=crop',
};

function getCoverFromMuscle(muscleCible?: string): string {
  if (!muscleCible) return 'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?q=80&w=2070&auto=format&fit=crop';
  const key = muscleCible.toUpperCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  for (const [muscle, url] of Object.entries(MUSCLE_COVERS)) {
    if (key.includes(muscle)) return url;
  }
  return 'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?q=80&w=2070&auto=format&fit=crop';
}

const MOCK_SEANCES: SeanceEntrainementDto[] = [
  {
    id: 'mock-1',
    titre: 'Échauffement & Mobilité',
    jourSemaine: 1,
    description: 'Préparation articulaire et activation musculaire',
    dureeEstimeeMinutes: 20,
    exercices: [
      { id: 'mock-e1', nom: 'Jumping Jacks', muscleCible: 'FULL_BODY', exerciceName: 'Jumping Jacks', sets: 3, repetitions: 15 },
      { id: 'mock-e2', nom: 'Rotation des épaules', muscleCible: 'SHOULDERS', exerciceName: 'Shoulder Rolls', sets: 2, repetitions: 10 },
      { id: 'mock-e3', nom: 'Fentes avant', muscleCible: 'LEGS', exerciceName: 'Forward Lunges', sets: 3, repetitions: 12 },
    ],
  },
  {
    id: 'mock-2',
    titre: 'Force & Hypertrophie',
    jourSemaine: 2,
    description: 'Travail de force avec charges progressives',
    dureeEstimeeMinutes: 50,
    exercices: [
      { id: 'mock-e4', nom: 'Développé couché', muscleCible: 'CHEST', exerciceName: 'Bench Press', sets: 4, repetitions: 10 },
      { id: 'mock-e5', nom: 'Tirage horizontal', muscleCible: 'BACK', exerciceName: 'Seated Row', sets: 4, repetitions: 12 },
      { id: 'mock-e6', nom: 'Squat barre', muscleCible: 'LEGS', exerciceName: 'Barbell Squat', sets: 4, repetitions: 8 },
    ],
  },
];

export default function WorkoutDetailleScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const initialWorkoutId = typeof params.id === 'string' ? params.id : '';
  const programmeId = typeof params.programmeId === 'string' ? params.programmeId : '';
  
  const [activeWorkoutId, setActiveWorkoutId] = useState(initialWorkoutId);
  const [workouts, setWorkouts] = useState<SeanceEntrainementDto[]>([]);
  const [exercises, setExercises] = useState<ExerciceReferenceDto[]>([]);
  const { colors } = useTheme();
  const styles = makeStyles(colors);

  useEffect(() => {
    if (programmeId) {
      seanceEntrainementClientService.getSeancesByProgramme(programmeId).then(data => {
        const finalWorkouts = (data && data.length > 0) ? data : MOCK_SEANCES;
        setWorkouts(finalWorkouts);
        if (!activeWorkoutId && finalWorkouts.length > 0) setActiveWorkoutId(finalWorkouts[0].id);
      }).catch(err => {
        console.error(err);
        setWorkouts(MOCK_SEANCES);
        if (!activeWorkoutId && MOCK_SEANCES.length > 0) setActiveWorkoutId(MOCK_SEANCES[0].id);
      });
    } else {
      setWorkouts(MOCK_SEANCES);
      if (!activeWorkoutId && MOCK_SEANCES.length > 0) setActiveWorkoutId(MOCK_SEANCES[0].id);
    }
  }, [programmeId]);

  useEffect(() => {
    if (activeWorkoutId) {
      exerciceReferenceClientService.getExercicesBySeance(activeWorkoutId).then(res => {
        if (res && res.length > 0) {
          setExercises(res);
        } else {
          const found = workouts.find(w => w.id === activeWorkoutId);
          if (found && found.exercices) {
            setExercises(found.exercices);
          } else {
            setExercises([]);
          }
        }
      }).catch(err => {
        console.error(err);
        const found = workouts.find(w => w.id === activeWorkoutId);
        if (found && found.exercices) {
          setExercises(found.exercices);
        } else {
          setExercises([]);
        }
      });
    }
  }, [activeWorkoutId, workouts]);

  const activeWorkout = workouts.find(w => w.id === activeWorkoutId) || workouts[0];

  return (
    <SafeAreaView style={styles.root}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.headerIcon}>
          <Ionicons name="arrow-back" size={28} color={colors.text} />
        </TouchableOpacity>
        <View style={styles.headerRight}>
          <TouchableOpacity style={styles.headerIcon}>
            <Ionicons name="arrow-redo-outline" size={24} color={colors.text} />
          </TouchableOpacity>
          <TouchableOpacity style={styles.headerIcon}>
            <Ionicons name="bookmark-outline" size={24} color={colors.text} />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        
        {/* Title */}
        <Text style={styles.mainTitle}>Séances du programme</Text>

        {/* Horizontal Workout Selector */}
        <View style={styles.horizontalSelectorContainer}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.horizontalSelector}>
            {workouts.map((workout, index) => {
              const isActive = activeWorkoutId === workout.id;
              return (
                <TouchableOpacity 
                  key={workout.id} 
                  style={[styles.workoutCard, isActive && styles.workoutCardActive]}
                  onPress={() => setActiveWorkoutId(workout.id)}
                  activeOpacity={0.8}
                >
                  <View style={styles.workoutImageContainer}>
                    <Image 
                      source={{ uri: getCoverFromMuscle(workout.exercices?.[0]?.muscleCible || workout.titre) }} 
                      style={styles.workoutImage}
                      contentFit="cover"
                    />
                    <View style={[styles.workoutImageOverlay, isActive && styles.workoutImageOverlayActive]} />
                    <View style={styles.workoutBadge}>
                      <Text style={styles.workoutBadgeText}>Jour {workout.jourSemaine || index + 1}</Text>
                    </View>
                  </View>
                  <Text style={[styles.workoutCardTitle, isActive && { color: colors.primary, fontFamily: Fonts.bold }]} numberOfLines={1}>{workout.titre}</Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>

        {/* Divider */}
        <View style={styles.divider} />

        {/* Active Workout Header inside list */}
        {activeWorkout && (
          <View style={styles.activeWorkoutHeader}>
            <View style={styles.activeWorkoutImageContainer}>
              <Image 
                source={{ uri: getCoverFromMuscle(activeWorkout.exercices?.[0]?.muscleCible || activeWorkout.titre) }} 
                style={styles.workoutImage}
                contentFit="cover"
              />
              <View style={styles.workoutImageOverlay} />
              <View style={styles.workoutBadge}>
                <Text style={styles.workoutBadgeText}>Jour {activeWorkout.jourSemaine || 1}</Text>
              </View>
            </View>
            <View style={{ flex: 1, marginLeft: 16 }}>
              <Text style={styles.activeWorkoutTitle}>{activeWorkout.titre}</Text>
              <Text style={{ color: colors.primary, fontSize: 13, fontFamily: Fonts.semiBold, marginTop: 4 }}>
                {exercises.length} exercice{exercises.length > 1 ? 's' : ''} • Vol. total : {exercises.reduce((acc, ex) => acc + ((ex.sets || 3) * (ex.repetitions || 10) * (ex.poids || 0)), 0)} kg
              </Text>
              {activeWorkout.description ? (
                <Text style={{ color: colors.textSecondary, fontSize: 13, fontFamily: Fonts.regular, marginTop: 4 }} numberOfLines={2}>
                  {activeWorkout.description}
                </Text>
              ) : null}
            </View>
          </View>
        )}

        {/* Exercises List */}
        <View style={styles.exercisesList}>
          {exercises.length > 0 ? exercises.map((exercise, idx) => (
            <TouchableOpacity 
              key={exercise.id || String(idx)} 
              style={[styles.exerciseItem, { backgroundColor: colors.card, padding: 14, borderRadius: 16, borderWidth: 1, borderColor: colors.border }]}
              activeOpacity={0.8}
              onPress={() => router.push({ pathname: '/workout/exercise-details', params: { title: exercise.nom || exercise.exerciceName } })}
            >
              <View style={styles.exerciseImageWrapper}>
                <Image 
                  source={{ uri: exercise.videoExplicative || 'https://images.unsplash.com/photo-1517838277536-f5f99be501cd?q=80&w=2070&auto=format&fit=crop' }}
                  style={styles.exerciseImage}
                  contentFit="cover"
                />
              </View>
              <View style={styles.exerciseInfo}>
                <Text style={styles.exerciseTitle}>{exercise.nom || exercise.exerciceName || 'Exercice'}</Text>
                <Text style={styles.exerciseSubtitle}>
                  {exercise.sets || 3} Séries • {exercise.repetitions || 10} Répétitions {exercise.poids ? `• ${exercise.poids}kg` : ''}
                </Text>
                {exercise.muscleCible ? (
                  <View style={{ flexDirection: 'row', marginTop: 6 }}>
                    <View style={{ backgroundColor: colors.primary + '22', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8 }}>
                      <Text style={{ color: colors.primary, fontSize: 11, fontFamily: Fonts.semiBold }}>{exercise.muscleCible}</Text>
                    </View>
                  </View>
                ) : null}
              </View>
              <View style={{ justifyContent: 'center', paddingLeft: 8 }}>
                <Ionicons name="chevron-forward" size={20} color={colors.primary} />
              </View>
            </TouchableOpacity>
          )) : (
            <View style={{ alignItems: 'center', paddingVertical: 40 }}>
              <Ionicons name="barbell-outline" size={40} color={colors.textMuted} />
              <Text style={{ color: colors.textMuted, fontFamily: Fonts.regular, marginTop: 10 }}>Aucun exercice pour cette séance.</Text>
            </View>
          )}
        </View>

      </ScrollView>
    </SafeAreaView>
  );
}

function makeStyles(colors: any) {
  return StyleSheet.create({
    root: {
      flex: 1,
      backgroundColor: colors.background,
    },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: 15,
      paddingVertical: 15,
    },
    headerIcon: {
      padding: 5,
    },
    headerRight: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 15,
    },
    scrollContent: {
      paddingBottom: 40,
    },
    mainTitle: {
      fontSize: 24,
      fontFamily: Fonts.bold,
      color: colors.text,
      paddingHorizontal: 20,
      marginBottom: 20,
    },
    horizontalSelectorContainer: {
      marginBottom: 25,
    },
    horizontalSelector: {
      paddingHorizontal: 15,
      gap: 15,
    },
    workoutCard: {
      width: 120,
    },
    workoutCardActive: {
      opacity: 1,
    },
    workoutImageContainer: {
      width: 120,
      height: 120,
      borderRadius: 16,
      overflow: 'hidden',
      position: 'relative',
      justifyContent: 'center',
      alignItems: 'center',
      marginBottom: 10,
    },
    workoutImage: {
      width: '100%',
      height: '100%',
    },
    workoutImageOverlay: {
      ...StyleSheet.absoluteFillObject,
      backgroundColor: 'rgba(0,0,0,0.6)',
    },
    workoutImageOverlayActive: {
      backgroundColor: 'rgba(0,0,0,0.3)',
    },
    workoutBadge: {
      backgroundColor: colors.primary,
      paddingHorizontal: 10,
      paddingVertical: 4,
      position: 'absolute',
    },
    workoutBadgeText: {
      color: colors.background,
      fontSize: 12,
      fontFamily: Fonts.bold,
    },
    workoutCardTitle: {
      color: colors.text,
      fontFamily: Fonts.semiBold,
      fontSize: 14,
      textAlign: 'center',
    },
    divider: {
      height: 1,
      backgroundColor: colors.border,
      marginHorizontal: 20,
      marginBottom: 30,
    },
    activeWorkoutHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 20,
      marginBottom: 30,
    },
    activeWorkoutImageContainer: {
      width: 80,
      height: 80,
      borderRadius: 12,
      overflow: 'hidden',
      position: 'relative',
      justifyContent: 'center',
      alignItems: 'center',
    },
    activeWorkoutTitle: {
      color: colors.text,
      fontFamily: Fonts.bold,
      fontSize: 20,
      marginLeft: 20,
      flex: 1,
    },
    exercisesList: {
      paddingHorizontal: 20,
    },
    exerciseItem: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 20,
    },
    exerciseImageWrapper: {
      width: 70,
      height: 70,
      backgroundColor: colors.backgroundSecondary,
      borderRadius: 12,
      justifyContent: 'center',
      alignItems: 'center',
      overflow: 'hidden',
    },
    exerciseImage: {
      width: '100%',
      height: '100%',
    },
    exerciseInfo: {
      flex: 1,
      marginLeft: 15,
      justifyContent: 'center',
    },
    exerciseTitle: {
      color: colors.text,
      fontFamily: Fonts.bold,
      fontSize: 16,
      marginBottom: 6,
    },
    exerciseSubtitle: {
      color: colors.textMuted,
      fontFamily: Fonts.regular,
      fontSize: 13,
    },
  });
}
