import React from 'react';
import { StyleSheet, View, Text, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Colors } from '@/constants/theme';
import { useRouter } from 'expo-router';
import AnimatedButton from '@/components/AnimatedButton';

const EXERCISES = [
  { id: '1', title: 'Squat', subtitle: '3 séries x 12 reps', icon: 'human' as const },
  { id: '2', title: 'Pompes', subtitle: '3 séries x 10 reps', icon: 'arm-flex' as const },
  { id: '3', title: 'Tirage', subtitle: '3 séries x 12 reps', icon: 'rowing' as const },
  { id: '4', title: 'Fentes', subtitle: '3 séries x 10 reps', icon: 'walk' as const },
  { id: '5', title: 'Planche', subtitle: '3 séries x 45 sec', icon: 'human-handsdown' as const },
];

export default function WorkoutNewScreen() {
  const router = useRouter();

  return (
    <SafeAreaView style={styles.root} edges={['top']}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 120 }}>
        <Text style={styles.pageTitle}>Full Body Workout</Text>
        <Text style={styles.pageSubtitle}>45 min • 5 exercices • Intermédiaire</Text>

        {/* Discover Exercises Button */}
        <TouchableOpacity 
          style={styles.discoverCard} 
          activeOpacity={0.8}
          onPress={() => router.push('/workout/exercise-library')}
        >
          <View style={styles.discoverContent}>
            <View style={styles.discoverIconWrap}>
              <MaterialCommunityIcons name="dumbbell" size={24} color={Colors.dark.primary} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.discoverTitle}>Bibliothèque d'exercices</Text>
              <Text style={styles.discoverSubtitle}>Explorez des centaines d'exercices Wger</Text>
            </View>
            <MaterialCommunityIcons name="arrow-right" size={20} color={Colors.dark.primary} />
          </View>
        </TouchableOpacity>

        {/* AI Tracking Card */}
        <TouchableOpacity style={styles.aiTrackingCard} activeOpacity={0.8}>
          <View style={styles.aiGlow} />
          <View style={styles.aiTrackingContent}>
            <View style={styles.aiIconWrap}>
              <MaterialCommunityIcons name="camera-outline" size={28} color={Colors.dark.primary} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.aiTrackingTitle}>Suivi IA en temps réel</Text>
              <Text style={styles.aiTrackingSubtitle}>Activez la caméra pour le pose tracking</Text>
            </View>
            <MaterialCommunityIcons name="chevron-right" size={24} color={Colors.dark.primary} />
          </View>
        </TouchableOpacity>

        {/* Exercise List */}
        <View style={styles.exerciseList}>
          {EXERCISES.map((exercise, index) => (
            <TouchableOpacity key={exercise.id} style={styles.exerciseItem} activeOpacity={0.7}>
              <View style={styles.exerciseNumber}>
                <Text style={styles.exerciseNumberText}>{index + 1}</Text>
              </View>
              <View style={styles.exerciseInfo}>
                <Text style={styles.exerciseTitle}>{exercise.title}</Text>
                <Text style={styles.exerciseSubtitle}>{exercise.subtitle}</Text>
              </View>
              <TouchableOpacity 
                style={styles.playButton} 
onPress={() => router.push('/workout/workout-player')}
              >
                <MaterialCommunityIcons name="play-circle" size={36} color={Colors.dark.primary} />
              </TouchableOpacity>
            </TouchableOpacity>
          ))}
        </View>

        {/* Active Workout Preview */}
        <View style={styles.previewCard}>
          <Text style={styles.sectionTitle}>Suivi en direct</Text>
          <View style={styles.cameraPlaceholder}>
            <MaterialCommunityIcons name="camera-off" size={48} color={Colors.dark.textSecondary} />
            <Text style={styles.cameraText}>Appuyez pour activer la caméra</Text>
          </View>
          <View style={styles.metricsRow}>
            <View style={styles.metricBox}>
              <Text style={styles.metricValue}>8/12</Text>
              <Text style={styles.metricLabel}>REPS</Text>
            </View>
            <View style={styles.metricBox}>
              <Text style={styles.metricValue}>2/3</Text>
              <Text style={styles.metricLabel}>SÉRIES</Text>
            </View>
            <View style={styles.metricBox}>
              <Text style={styles.metricValue}>65%</Text>
              <Text style={styles.metricLabel}>PERF.</Text>
            </View>
          </View>
        </View>

        {/* Start button */}
        <View style={{ paddingHorizontal: 20 }}>
          <AnimatedButton
            title="Commencer l'entraînement"
            icon="play"
            onPress={() => router.push('/workout/workout-player')}
            variant="primary"
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: Colors.dark.background,
  },
  pageTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: Colors.dark.text,
    paddingHorizontal: 20,
    paddingTop: 16,
  },
  pageSubtitle: {
    fontSize: 14,
    color: Colors.dark.textSecondary,
    paddingHorizontal: 20,
    marginTop: 4,
    marginBottom: 20,
  },
  discoverCard: {
    marginHorizontal: 20,
    backgroundColor: Colors.dark.glassBg,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: Colors.dark.glassBorder,
    marginBottom: 16,
    overflow: 'hidden',
  },
  discoverContent: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    gap: 12,
  },
  discoverIconWrap: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: 'rgba(0, 255, 136, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  discoverTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: Colors.dark.text,
  },
  discoverSubtitle: {
    fontSize: 12,
    color: Colors.dark.textSecondary,
    marginTop: 2,
  },
  aiTrackingCard: {
    marginHorizontal: 20,
    borderRadius: 20,
    backgroundColor: Colors.dark.backgroundSecondary,
    borderWidth: 1,
    borderColor: Colors.dark.primary,
    overflow: 'hidden',
    marginBottom: 24,
  },
  aiGlow: {
    position: 'absolute',
    top: -20,
    left: -20,
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: Colors.dark.glow,
  },
  aiTrackingContent: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 18,
    gap: 14,
  },
  aiIconWrap: {
    width: 50,
    height: 50,
    borderRadius: 15,
    backgroundColor: 'rgba(0, 255, 136, 0.15)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  aiTrackingTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: Colors.dark.text,
  },
  aiTrackingSubtitle: {
    fontSize: 12,
    color: Colors.dark.textSecondary,
    marginTop: 2,
  },
  exerciseList: {
    paddingHorizontal: 20,
    marginBottom: 24,
  },
  exerciseItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.dark.glassBg,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Colors.dark.glassBorder,
    padding: 16,
    marginBottom: 10,
  },
  exerciseNumber: {
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: 'rgba(0, 255, 136, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 14,
  },
  exerciseNumberText: {
    color: Colors.dark.primary,
    fontWeight: 'bold',
    fontSize: 14,
  },
  exerciseInfo: {
    flex: 1,
  },
  exerciseTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.dark.text,
  },
  exerciseSubtitle: {
    fontSize: 13,
    color: Colors.dark.textSecondary,
    marginTop: 2,
  },
  playButton: {
    padding: 4,
  },
  previewCard: {
    marginHorizontal: 20,
    backgroundColor: Colors.dark.glassBg,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: Colors.dark.glassBorder,
    padding: 20,
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: Colors.dark.text,
    marginBottom: 16,
  },
  cameraPlaceholder: {
    height: 180,
    backgroundColor: 'rgba(0,0,0,0.3)',
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  cameraText: {
    fontSize: 13,
    color: Colors.dark.textSecondary,
    marginTop: 8,
  },
  metricsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  metricBox: {
    alignItems: 'center',
  },
  metricValue: {
    fontSize: 22,
    fontWeight: 'bold',
    color: Colors.dark.primary,
  },
  metricLabel: {
    fontSize: 11,
    color: Colors.dark.textSecondary,
    marginTop: 4,
    letterSpacing: 1,
  },
  startButton: {
    marginHorizontal: 20,
    backgroundColor: Colors.dark.primary,
    borderRadius: 16,
    paddingVertical: 18,
    alignItems: 'center',
    shadowColor: '#00FF88',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.4,
    shadowRadius: 20,
    elevation: 8,
  },
  startButtonText: {
    color: '#0D1317',
    fontSize: 16,
    fontWeight: 'bold',
  },
});
