import React, { useEffect, useState } from 'react';
import { StyleSheet, View, Text, ScrollView, TouchableOpacity, ActivityIndicator, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Colors } from '@/constants/theme';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { getExercisesByBodyPart } from '@/src/services/exerciseDbApi';

export default function ExercisesListScreen() {
  const router = useRouter();
  const { bodyPart } = useLocalSearchParams<{ bodyPart: string }>();
  const [exercises, setExercises] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (bodyPart) {
      loadExercises();
    }
  }, [bodyPart]);

  const loadExercises = async () => {
    try {
      setLoading(true);
      const data = await getExercisesByBodyPart(bodyPart);
      setExercises(data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.root} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <MaterialCommunityIcons name="arrow-left" size={28} color={Colors.dark.text} />
        </TouchableOpacity>
        <Text style={styles.pageTitle}>{bodyPart ? bodyPart.toUpperCase() : 'Exercices'}</Text>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 120 }}>
        {loading ? (
          <ActivityIndicator size="large" color={Colors.dark.primary} style={{ marginTop: 50 }} />
        ) : (
          <View style={styles.listContainer}>
            {exercises.map((ex) => (
              <TouchableOpacity 
                key={ex.id} 
                style={styles.exerciseCard} 
                activeOpacity={0.8}
                onPress={() => router.push(`/exercises/detail/${ex.id}`)}
              >
                <Image source={{ uri: ex.gifUrl }} style={styles.exerciseImage} resizeMode="cover" />
                <View style={styles.exerciseInfo}>
                  <Text style={styles.exerciseName} numberOfLines={2}>{ex.name.toUpperCase()}</Text>
                  <Text style={styles.exerciseTarget}>Cible : {ex.target}</Text>
                </View>
                <MaterialCommunityIcons name="chevron-right" size={24} color={Colors.dark.primary} />
              </TouchableOpacity>
            ))}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: Colors.dark.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 20,
  },
  backButton: {
    marginRight: 16,
  },
  pageTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: Colors.dark.text,
  },
  listContainer: {
    paddingHorizontal: 20,
    gap: 16,
  },
  exerciseCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.dark.glassBg,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: Colors.dark.glassBorder,
    padding: 12,
    overflow: 'hidden',
  },
  exerciseImage: {
    width: 80,
    height: 80,
    borderRadius: 12,
    backgroundColor: 'white',
    marginRight: 16,
  },
  exerciseInfo: {
    flex: 1,
    justifyContent: 'center',
  },
  exerciseName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: Colors.dark.text,
    marginBottom: 4,
  },
  exerciseTarget: {
    fontSize: 12,
    color: Colors.dark.textSecondary,
    textTransform: 'capitalize',
  },
});
