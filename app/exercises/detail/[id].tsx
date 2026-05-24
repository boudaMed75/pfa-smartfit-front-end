import React, { useEffect, useState } from 'react';
import { StyleSheet, View, Text, ScrollView, TouchableOpacity, ActivityIndicator, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Colors } from '@/constants/theme';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { getExerciseById } from '@/src/services/exerciseDbApi';
import AnimatedButton from '@/components/AnimatedButton';

export default function ExerciseDetailScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const [exercise, setExercise] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (id) {
      loadExercise();
    }
  }, [id]);

  const loadExercise = async () => {
    try {
      setLoading(true);
      const data = await getExerciseById(id);
      setExercise(data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.centerContainer}>
        <ActivityIndicator size="large" color={Colors.dark.primary} />
      </SafeAreaView>
    );
  }

  if (!exercise) {
    return (
      <SafeAreaView style={styles.centerContainer}>
        <Text style={{ color: Colors.dark.text }}>Exercice introuvable.</Text>
        <TouchableOpacity onPress={() => router.back()} style={{ marginTop: 20 }}>
          <Text style={{ color: Colors.dark.primary }}>Retour</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.root} edges={['top']}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 120 }}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <MaterialCommunityIcons name="arrow-left" size={28} color={Colors.dark.text} />
          </TouchableOpacity>
          <Text style={styles.headerTitle} numberOfLines={1}>{exercise.name.toUpperCase()}</Text>
        </View>

        {/* Media */}
        <View style={styles.mediaContainer}>
          <Image source={{ uri: exercise.gifUrl }} style={styles.gifImage} resizeMode="contain" />
        </View>

        {/* Info Tags */}
        <View style={styles.tagsContainer}>
          <View style={styles.tag}>
            <MaterialCommunityIcons name="target" size={16} color={Colors.dark.primary} style={{ marginRight: 6 }} />
            <Text style={styles.tagText}>{exercise.target}</Text>
          </View>
          <View style={styles.tag}>
            <MaterialCommunityIcons name="weight" size={16} color={Colors.dark.primary} style={{ marginRight: 6 }} />
            <Text style={styles.tagText}>{exercise.equipment}</Text>
          </View>
          <View style={styles.tag}>
            <MaterialCommunityIcons name="human-handsup" size={16} color={Colors.dark.primary} style={{ marginRight: 6 }} />
            <Text style={styles.tagText}>{exercise.bodyPart}</Text>
          </View>
        </View>

        {/* Instructions */}
        <View style={styles.instructionsContainer}>
          <Text style={styles.sectionTitle}>Instructions</Text>
          {exercise.instructions && exercise.instructions.map((step: string, index: number) => (
            <View key={index} style={styles.stepContainer}>
              <View style={styles.stepNumberBadge}>
                <Text style={styles.stepNumberText}>{index + 1}</Text>
              </View>
              <Text style={styles.stepText}>{step}</Text>
            </View>
          ))}
        </View>

      </ScrollView>

      {/* Start Button Fixed at Bottom */}
      <View style={styles.bottomAction}>
        <AnimatedButton
          title="Commencer la série"
          icon="camera-outline"
          onPress={() => router.push({ pathname: '/posture' as any, params: { id: exercise.id } })}
          variant="primary"
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: Colors.dark.background,
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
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
  headerTitle: {
    flex: 1,
    fontSize: 22,
    fontWeight: 'bold',
    color: Colors.dark.text,
  },
  mediaContainer: {
    width: '100%',
    height: 300,
    backgroundColor: 'white',
    borderBottomWidth: 1,
    borderBottomColor: Colors.dark.glassBorder,
    marginBottom: 20,
  },
  gifImage: {
    width: '100%',
    height: '100%',
  },
  tagsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 20,
    gap: 10,
    marginBottom: 24,
  },
  tag: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.dark.glassBg,
    borderWidth: 1,
    borderColor: Colors.dark.glassBorder,
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
  },
  tagText: {
    color: Colors.dark.text,
    fontSize: 13,
    textTransform: 'capitalize',
  },
  instructionsContainer: {
    paddingHorizontal: 20,
    marginBottom: 40,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: Colors.dark.text,
    marginBottom: 16,
  },
  stepContainer: {
    flexDirection: 'row',
    marginBottom: 16,
  },
  stepNumberBadge: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: 'rgba(0, 255, 136, 0.15)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
    marginTop: 2,
  },
  stepNumberText: {
    color: Colors.dark.primary,
    fontWeight: 'bold',
    fontSize: 14,
  },
  stepText: {
    flex: 1,
    color: Colors.dark.textSecondary,
    fontSize: 15,
    lineHeight: 22,
  },
  bottomAction: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: 20,
    backgroundColor: 'rgba(13, 19, 23, 0.9)',
    borderTopWidth: 1,
    borderTopColor: Colors.dark.glassBorder,
  },
});
