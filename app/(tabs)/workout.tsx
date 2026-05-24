import React, { useEffect, useState } from 'react';
import { StyleSheet, View, Text, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Colors } from '@/constants/theme';
import { useRouter } from 'expo-router';
import { getBodyParts } from '@/src/services/exerciseDbApi';

// Mapper icones par catégorie (optionnel pour rendre plus joli)
const iconMapper: Record<string, string> = {
  back: 'human-handsup',
  cardio: 'heart-pulse',
  chest: 'human-male',
  'lower arms': 'arm-flex',
  'lower legs': 'run',
  neck: 'human-handsdown',
  shoulders: 'human-handsup',
  'upper arms': 'arm-flex',
  'upper legs': 'run-fast',
  waist: 'human-male',
};

export default function WorkoutScreen() {
  const router = useRouter();
  const [bodyParts, setBodyParts] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadBodyParts();
  }, []);

  const loadBodyParts = async () => {
    try {
      setLoading(true);
      const data = await getBodyParts();
      setBodyParts(data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.root} edges={['top']}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 120 }}>
        <Text style={styles.pageTitle}>Catégories</Text>
        <Text style={styles.pageSubtitle}>Choisissez un groupe musculaire</Text>

        {loading ? (
          <ActivityIndicator size="large" color={Colors.dark.primary} style={{ marginTop: 50 }} />
        ) : (
          <View style={styles.gridContainer}>
            {bodyParts.map((part, index) => {
              const iconName = iconMapper[part] || 'dumbbell';
              return (
                <TouchableOpacity 
                  key={index} 
                  style={styles.categoryCard} 
                  activeOpacity={0.8}
                  onPress={() => router.push(`/exercises/body-part/${part}`)}
                >
                  <View style={styles.iconContainer}>
                    <MaterialCommunityIcons name={iconName as any} size={40} color={Colors.dark.primary} />
                  </View>
                  <Text style={styles.categoryTitle}>{part.toUpperCase()}</Text>
                  <MaterialCommunityIcons name="chevron-right" size={24} color={Colors.dark.textSecondary} style={styles.chevron} />
                </TouchableOpacity>
              );
            })}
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
  gridContainer: {
    paddingHorizontal: 20,
    gap: 16,
  },
  categoryCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.dark.glassBg,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: Colors.dark.glassBorder,
    padding: 20,
  },
  iconContainer: {
    width: 60,
    height: 60,
    borderRadius: 15,
    backgroundColor: 'rgba(0, 255, 136, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  categoryTitle: {
    flex: 1,
    fontSize: 18,
    fontWeight: 'bold',
    color: Colors.dark.text,
  },
  chevron: {
    opacity: 0.5,
  },
});
