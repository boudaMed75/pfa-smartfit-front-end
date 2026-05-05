import React, { useState } from 'react';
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

const { width } = Dimensions.get('window');

const WORKOUTS = [
  { id: 'w1', title: 'Compound', exercises: '5 Exercises', badge: 'Compound' },
  { id: 'w2', title: 'Core Essentials', exercises: '5 Exercises', badge: 'Core' },
  { id: 'w3', title: 'Lower Body', exercises: '5 Exercises', badge: 'Lower Body' },
  { id: 'w4', title: 'Upper Body', exercises: '6 Exercises', badge: 'Upper Body' },
];

const EXERCISES_COMPOUND = [
  { id: 'e1', title: 'Deadlift', subtitle: '3 Set • 5 reps', image: 'https://wger.de/media/exercise-images/105/Deadlift-1.png' },
  { id: 'e2', title: 'Bench Press', subtitle: '3 Set • 8 reps • 10kg', image: 'https://wger.de/media/exercise-images/88/Bench-press-1.png' },
  { id: 'e3', title: 'Full Squat', subtitle: '3 Set • 8 reps • 10kg', image: 'https://wger.de/media/exercise-images/111/Squat-1.png' },
  { id: 'e4', title: 'Barbell Standing Military Press', subtitle: '3 Set • 12 reps', image: 'https://wger.de/media/exercise-images/120/Military-press-1.png' },
  { id: 'e5', title: 'Bent Over Row', subtitle: '3 Set • 12 reps', image: 'https://wger.de/media/exercise-images/107/Bent-over-row-1.png' },
];

const EXERCISES_CORE = [
  { id: 'c1', title: 'Hyperextension', subtitle: '3 Set • 15 reps', image: 'https://wger.de/media/exercise-images/145/Hyperextension-1.png' },
  { id: 'c2', title: 'Reverse Crunch', subtitle: '3 Set • 20 reps', image: 'https://wger.de/media/exercise-images/138/Reverse-crunch-1.png' },
  { id: 'c3', title: 'Cable Twist', subtitle: '2 Set • 15 reps', image: 'https://wger.de/media/exercise-images/142/Cable-twist-1.png' },
  { id: 'c4', title: 'Front Plank with Twist', subtitle: '2 Set • 15 reps', image: 'https://wger.de/media/exercise-images/133/Plank-1.png' },
  { id: 'c5', title: 'Front Plank', subtitle: '3 Set', image: 'https://wger.de/media/exercise-images/133/Plank-1.png' },
];

export default function WorkoutDetailleScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const initialWorkoutId = typeof params.id === 'string' ? params.id : 'w1';
  
  const [activeWorkoutId, setActiveWorkoutId] = useState(initialWorkoutId);

  const activeWorkout = WORKOUTS.find(w => w.id === activeWorkoutId) || WORKOUTS[0];
  const exercisesToDisplay = activeWorkoutId === 'w2' ? EXERCISES_CORE : EXERCISES_COMPOUND;

  return (
    <SafeAreaView style={styles.root}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.headerIcon}>
          <Ionicons name="arrow-back" size={28} color="#FFFFFF" />
        </TouchableOpacity>
        <View style={styles.headerRight}>
          <TouchableOpacity style={styles.headerIcon}>
            <Ionicons name="arrow-redo-outline" size={24} color="#FFFFFF" />
          </TouchableOpacity>
          <TouchableOpacity style={styles.headerIcon}>
            <Ionicons name="bookmark-outline" size={24} color="#FFFFFF" />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        
        {/* Title */}
        <Text style={styles.mainTitle}>Workouts in program</Text>

        {/* Horizontal Workout Selector */}
        <View style={styles.horizontalSelectorContainer}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.horizontalSelector}>
            {WORKOUTS.map((workout) => {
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
                      <Text style={styles.workoutBadgeText}>{workout.badge}</Text>
                    </View>
                  </View>
                  <Text style={styles.workoutCardTitle} numberOfLines={1}>{workout.title}</Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>

        {/* Divider */}
        <View style={styles.divider} />

        {/* Active Workout Header inside list */}
        <View style={styles.activeWorkoutHeader}>
          <View style={styles.activeWorkoutImageContainer}>
            <Image 
              source={{ uri: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?q=80&w=2070&auto=format&fit=crop' }} 
              style={styles.workoutImage}
              contentFit="cover"
            />
            <View style={styles.workoutImageOverlay} />
            <View style={styles.workoutBadge}>
              <Text style={styles.workoutBadgeText}>{activeWorkout.badge}</Text>
            </View>
          </View>
          <Text style={styles.activeWorkoutTitle}>{activeWorkout.title}</Text>
        </View>

        {/* Exercises List */}
        <View style={styles.exercisesList}>
          {exercisesToDisplay.map((exercise) => (
            <TouchableOpacity 
              key={exercise.id} 
              style={styles.exerciseItem}
              activeOpacity={0.7}
              onPress={() => router.push({ pathname: '/exercise-details', params: { title: exercise.title } })}
            >
              <View style={styles.exerciseImageWrapper}>
                <Image 
                  source={{ uri: exercise.image }}
                  style={styles.exerciseImage}
                  contentFit="contain"
                />
              </View>
              <View style={styles.exerciseInfo}>
                <Text style={styles.exerciseTitle}>{exercise.title}</Text>
                <Text style={styles.exerciseSubtitle}>{exercise.subtitle}</Text>
              </View>
            </TouchableOpacity>
          ))}
        </View>

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#000000',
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
    color: '#FFFFFF',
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
    backgroundColor: '#E60000',
    paddingHorizontal: 10,
    paddingVertical: 4,
    position: 'absolute',
  },
  workoutBadgeText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontFamily: Fonts.bold,
  },
  workoutCardTitle: {
    color: '#FFFFFF',
    fontFamily: Fonts.semiBold,
    fontSize: 14,
    textAlign: 'center',
  },
  divider: {
    height: 1,
    backgroundColor: '#222222',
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
    color: '#FFFFFF',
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
    backgroundColor: '#FFFFFF',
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
    color: '#FFFFFF',
    fontFamily: Fonts.bold,
    fontSize: 16,
    marginBottom: 6,
  },
  exerciseSubtitle: {
    color: '#888888',
    fontFamily: Fonts.regular,
    fontSize: 13,
  },
});
