import React, { useState } from 'react';
import { StyleSheet, View, Text, ScrollView, TouchableOpacity, Dimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Colors } from '@/constants/theme';

const { width } = Dimensions.get('window');

const DAYS = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi'];

const MEALS: Record<string, { title: string; calories: string; icon: string }[]> = {
  Lundi: [
    { title: 'Petit-déjeuner', calories: '450 kcal', icon: '🥣' },
    { title: 'Déjeuner', calories: '650 kcal', icon: '🥗' },
    { title: 'Dîner', calories: '550 kcal', icon: '🐟' },
  ],
  Mardi: [
    { title: 'Petit-déjeuner', calories: '400 kcal', icon: '🍳' },
    { title: 'Déjeuner', calories: '700 kcal', icon: '🍗' },
    { title: 'Dîner', calories: '500 kcal', icon: '🥩' },
  ],
  Mercredi: [
    { title: 'Petit-déjeuner', calories: '380 kcal', icon: '🥞' },
    { title: 'Déjeuner', calories: '620 kcal', icon: '🍝' },
    { title: 'Dîner', calories: '480 kcal', icon: '🥗' },
  ],
  Jeudi: [
    { title: 'Petit-déjeuner', calories: '420 kcal', icon: '🥑' },
    { title: 'Déjeuner', calories: '680 kcal', icon: '🌮' },
    { title: 'Dîner', calories: '520 kcal', icon: '🍱' },
  ],
};

const MACROS = [
  { label: 'Protéines', value: '120g', percent: 75, color: Colors.dark.primary },
  { label: 'Glucides', value: '200g', percent: 60, color: '#FFD700' },
  { label: 'Lipides', value: '60g', percent: 45, color: '#FF6B6B' },
];

export default function NutritionScreen() {
  const [selectedDay, setSelectedDay] = useState('Lundi');
  const router = useRouter();

  return (
    <SafeAreaView style={styles.root} edges={['top']}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 120 }}>
        <Text style={styles.pageTitle}>Programme Nutrition</Text>

        {/* Day Tabs */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.tabsContainer}>
          {DAYS.map((day) => (
            <TouchableOpacity
              key={day}
              style={[styles.tab, selectedDay === day && styles.tabActive]}
              onPress={() => setSelectedDay(day)}
            >
              <Text style={[styles.tabText, selectedDay === day && styles.tabTextActive]}>{day}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* Meal Cards */}
        <View style={styles.mealsList}>
          {(MEALS[selectedDay] || []).map((meal, i) => (
            <TouchableOpacity key={i} style={styles.mealCard} activeOpacity={0.7}>
              <Text style={styles.mealEmoji}>{meal.icon}</Text>
              <View style={{ flex: 1 }}>
                <Text style={styles.mealTitle}>{meal.title}</Text>
                <Text style={styles.mealCalories}>{meal.calories}</Text>
              </View>
              <MaterialCommunityIcons name="chevron-right" size={24} color={Colors.dark.textSecondary} />
            </TouchableOpacity>
          ))}
        </View>

        {/* Macros */}
        <View style={styles.macrosCard}>
          <Text style={styles.sectionTitle}>Macronutriments</Text>
          <View style={styles.macrosRow}>
            {MACROS.map((macro, i) => (
              <View key={i} style={styles.macroGaugeCol}>
                <View style={styles.gaugeOuter}>
                  <View style={styles.gaugeTrack}>
                    <View
                      style={[
                        styles.gaugeFill,
                        {
                          height: `${macro.percent}%`,
                          backgroundColor: macro.color,
                        },
                      ]}
                    />
                  </View>
                </View>
                <Text style={styles.macroValue}>{macro.value}</Text>
                <Text style={styles.macroLabel}>{macro.label}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Total Calories */}
        <View style={styles.totalCard}>
          <MaterialCommunityIcons name="fire" size={28} color={Colors.dark.primary} />
          <View style={{ marginLeft: 14 }}>
            <Text style={styles.totalLabel}>Total du jour</Text>
            <Text style={styles.totalValue}>1 650 kcal</Text>
          </View>
        </View>

        {/* Nutrition Advice Link */}
        <TouchableOpacity 
          style={styles.adviceButton} 
          activeOpacity={0.8}
          onPress={() => router.push('/nutrition-advice')}
        >
          <MaterialCommunityIcons name="lightbulb-on" size={24} color="#00ff88" />
          <Text style={styles.adviceButtonText}>Conseils Nutritionnels du Coach</Text>
          <MaterialCommunityIcons name="chevron-right" size={24} color={Colors.dark.textSecondary} />
        </TouchableOpacity>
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
    marginBottom: 16,
  },
  tabsContainer: {
    paddingHorizontal: 16,
    marginBottom: 20,
  },
  tab: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
    backgroundColor: Colors.dark.glassBg,
    borderWidth: 1,
    borderColor: Colors.dark.glassBorder,
    marginRight: 10,
  },
  tabActive: {
    backgroundColor: Colors.dark.primary,
    borderColor: Colors.dark.primary,
  },
  tabText: {
    color: Colors.dark.textSecondary,
    fontSize: 14,
    fontWeight: '600',
  },
  tabTextActive: {
    color: '#0D1317',
  },
  mealsList: {
    paddingHorizontal: 20,
    marginBottom: 24,
  },
  mealCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.dark.glassBg,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Colors.dark.glassBorder,
    padding: 18,
    marginBottom: 10,
  },
  mealEmoji: {
    fontSize: 32,
    marginRight: 16,
  },
  mealTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.dark.text,
  },
  mealCalories: {
    fontSize: 13,
    color: Colors.dark.textSecondary,
    marginTop: 2,
  },
  macrosCard: {
    marginHorizontal: 20,
    backgroundColor: Colors.dark.glassBg,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: Colors.dark.glassBorder,
    padding: 20,
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: Colors.dark.text,
    marginBottom: 20,
  },
  macrosRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  macroGaugeCol: {
    alignItems: 'center',
  },
  gaugeOuter: {
    width: 50,
    height: 80,
    justifyContent: 'flex-end',
    marginBottom: 10,
  },
  gaugeTrack: {
    width: 20,
    height: 80,
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: 10,
    overflow: 'hidden',
    justifyContent: 'flex-end',
    alignSelf: 'center',
  },
  gaugeFill: {
    width: '100%',
    borderRadius: 10,
  },
  macroValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: Colors.dark.text,
  },
  macroLabel: {
    fontSize: 12,
    color: Colors.dark.textSecondary,
    marginTop: 2,
  },
  totalCard: {
    marginHorizontal: 20,
    backgroundColor: Colors.dark.backgroundSecondary,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: Colors.dark.glassBorder,
    padding: 20,
    flexDirection: 'row',
    alignItems: 'center',
  },
  totalLabel: {
    fontSize: 13,
    color: Colors.dark.textSecondary,
  },
  totalValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: Colors.dark.primary,
    marginTop: 2,
  },
  adviceButton: {
    marginHorizontal: 20,
    marginTop: 20,
    backgroundColor: '#00ff8815',
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#00ff8840',
  },
  adviceButtonText: {
    flex: 1,
    marginLeft: 12,
    fontSize: 16,
    fontWeight: 'bold',
    color: '#00ff88',
  },
});
