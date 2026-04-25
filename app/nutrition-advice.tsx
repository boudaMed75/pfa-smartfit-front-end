import { Colors } from '@/constants/theme';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React from 'react';
import {
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  Image,
} from 'react-native';

const mockRecipes = [
  { id: '1', title: 'Bowl Protéiné au Poulet', cals: 450, time: '15 min', type: 'Post-workout' },
  { id: '2', title: 'Smoothie Vert Énergie', cals: 220, time: '5 min', type: 'Pre-workout' },
  { id: '3', title: 'Saumon & Quinoa', cals: 520, time: '25 min', type: 'Dîner' },
];

export default function NutritionAdviceScreen() {
  const router = useRouter();

  return (
    <View style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <MaterialCommunityIcons name="arrow-left" size={24} color={Colors.dark.text} />
          </TouchableOpacity>
          <View>
            <Text style={styles.title}>Nutrition</Text>
            <Text style={styles.subtitle}>Conseils du Coach</Text>
          </View>
        </View>

        <ScrollView contentContainerStyle={styles.scrollContent}>
          
          {/* Daily Advice Card */}
          <View style={styles.adviceCard}>
            <View style={styles.adviceHeader}>
              <MaterialCommunityIcons name="food-apple" size={28} color="#00ff88" />
              <Text style={styles.adviceTitle}>Conseil du jour</Text>
            </View>
            <Text style={styles.adviceText}>
              Pour optimiser votre récupération après la séance HIIT d'hier, privilégiez les glucides complexes ce midi et hydratez-vous bien (au moins 2.5L aujourd'hui).
            </Text>
          </View>

          {/* Hydration Stats */}
          <View style={styles.hydrationCard}>
            <View style={styles.hydrationInfo}>
              <Text style={styles.sectionTitle}>Hydratation</Text>
              <Text style={styles.hydrationValue}>1.2L / 2.5L</Text>
            </View>
            <View style={styles.waterDrop}>
              <MaterialCommunityIcons name="water" size={40} color="#44aaff" />
            </View>
          </View>

          <Text style={styles.sectionTitleMain}>Recettes Recommandées</Text>

          {mockRecipes.map(recipe => (
            <TouchableOpacity key={recipe.id} style={styles.recipeCard} activeOpacity={0.8}>
              <View style={styles.recipeImagePlaceholder}>
                <MaterialCommunityIcons name="silverware-fork-knife" size={32} color={Colors.dark.textSecondary} />
              </View>
              <View style={styles.recipeInfo}>
                <View style={styles.tagContainer}>
                  <Text style={styles.tagText}>{recipe.type}</Text>
                </View>
                <Text style={styles.recipeTitle}>{recipe.title}</Text>
                <View style={styles.recipeStats}>
                  <View style={styles.recipeStatItem}>
                    <MaterialCommunityIcons name="fire" size={14} color="#ff4444" />
                    <Text style={styles.recipeStatText}>{recipe.cals} kcal</Text>
                  </View>
                  <View style={styles.recipeStatItem}>
                    <MaterialCommunityIcons name="clock-outline" size={14} color={Colors.dark.textSecondary} />
                    <Text style={styles.recipeStatText}>{recipe.time}</Text>
                  </View>
                </View>
              </View>
            </TouchableOpacity>
          ))}
          
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.dark.background,
  },
  safeArea: {
    flex: 1,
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
    backgroundColor: Colors.dark.glassBg,
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: Colors.dark.text,
  },
  subtitle: {
    fontSize: 14,
    color: Colors.dark.textSecondary,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingBottom: 40,
    gap: 16,
  },
  adviceCard: {
    backgroundColor: '#00ff8815',
    padding: 20,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#00ff8840',
  },
  adviceHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    gap: 10,
  },
  adviceTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#00ff88',
  },
  adviceText: {
    fontSize: 15,
    color: Colors.dark.text,
    lineHeight: 22,
  },
  hydrationCard: {
    flexDirection: 'row',
    backgroundColor: Colors.dark.backgroundSecondary,
    padding: 20,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: Colors.dark.glassBorder,
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  hydrationInfo: {
    flex: 1,
  },
  sectionTitle: {
    fontSize: 16,
    color: Colors.dark.textSecondary,
    marginBottom: 4,
  },
  hydrationValue: {
    fontSize: 24,
    fontWeight: '900',
    color: '#44aaff',
  },
  waterDrop: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#44aaff20',
    justifyContent: 'center',
    alignItems: 'center',
  },
  sectionTitleMain: {
    fontSize: 20,
    fontWeight: 'bold',
    color: Colors.dark.text,
    marginTop: 8,
    marginBottom: 4,
  },
  recipeCard: {
    flexDirection: 'row',
    backgroundColor: Colors.dark.backgroundSecondary,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Colors.dark.glassBorder,
    overflow: 'hidden',
  },
  recipeImagePlaceholder: {
    width: 100,
    backgroundColor: Colors.dark.glassBg,
    justifyContent: 'center',
    alignItems: 'center',
  },
  recipeInfo: {
    flex: 1,
    padding: 16,
  },
  tagContainer: {
    alignSelf: 'flex-start',
    backgroundColor: Colors.dark.glassBg,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    marginBottom: 8,
  },
  tagText: {
    fontSize: 10,
    color: Colors.dark.primary,
    fontWeight: 'bold',
    textTransform: 'uppercase',
  },
  recipeTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: Colors.dark.text,
    marginBottom: 12,
  },
  recipeStats: {
    flexDirection: 'row',
    gap: 16,
  },
  recipeStatItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  recipeStatText: {
    fontSize: 12,
    color: Colors.dark.textSecondary,
  },
});
