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
import { exerciceReferenceClientService } from '@/api-service/client-service/exerciceReferenceClientService';
import { seanceEntrainementClientService } from '@/api-service/client-service/seanceEntrainementClientService';
import { SeanceEntrainementDto, ExerciceReferenceDto } from '@/models/seanceEntrainement';

const { width } = Dimensions.get('window');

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
        setWorkouts(data);
        if (!activeWorkoutId && data.length > 0) setActiveWorkoutId(data[0].id);
      }).catch(console.error);
    }
  }, [programmeId]);

  useEffect(() => {
    if (activeWorkoutId) {
      exerciceReferenceClientService.getExercicesBySeance(activeWorkoutId).then(setExercises).catch(console.error);
    }
  }, [activeWorkoutId]);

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
        <Text style={styles.mainTitle}>Workouts in program</Text>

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
                      source={{ uri: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?q=80&w=2070&auto=format&fit=crop' }} 
                      style={styles.workoutImage}
                      contentFit="cover"
                    />
                    <View style={[styles.workoutImageOverlay, isActive && styles.workoutImageOverlayActive]} />
                    <View style={styles.workoutBadge}>
                      <Text style={styles.workoutBadgeText}>Jour {workout.jourSemaine || index + 1}</Text>
                    </View>
                  </View>
                  <Text style={styles.workoutCardTitle} numberOfLines={1}>{workout.titre}</Text>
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
                source={{ uri: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?q=80&w=2070&auto=format&fit=crop' }} 
                style={styles.workoutImage}
                contentFit="cover"
              />
              <View style={styles.workoutImageOverlay} />
              <View style={styles.workoutBadge}>
                <Text style={styles.workoutBadgeText}>Jour {activeWorkout.jourSemaine || 1}</Text>
              </View>
            </View>
            <Text style={styles.activeWorkoutTitle}>{activeWorkout.titre}</Text>
          </View>
        )}

        {/* Exercises List */}
        <View style={styles.exercisesList}>
          {exercises.map((exercise) => (
            <TouchableOpacity 
              key={exercise.id} 
              style={styles.exerciseItem}
              activeOpacity={0.7}
              onPress={() => router.push({ pathname: '/workout/exercise-details', params: { title: exercise.nom || exercise.exerciceName } })}
            >
              <View style={styles.exerciseImageWrapper}>
                <Image 
                  source={{ uri: exercise.videoExplicative || 'https://wger.de/media/exercise-images/105/Deadlift-1.png' }}
                  style={styles.exerciseImage}
                  contentFit="contain"
                />
              </View>
              <View style={styles.exerciseInfo}>
                <Text style={styles.exerciseTitle}>{exercise.nom || exercise.exerciceName}</Text>
                <Text style={styles.exerciseSubtitle}>{exercise.sets || 3} Set • {exercise.repetitions || 10} reps {exercise.poids ? `• ${exercise.poids}kg` : ''}</Text>
              </View>
            </TouchableOpacity>
          ))}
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
      height: 90,
      backgroundColor: colors.card,
      borderRadius: 12,
      justifyContent: 'center',
      alignItems: 'center',
      padding: 5,
    },
    exerciseImage: {
      width: '90%',
      height: '90%',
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
