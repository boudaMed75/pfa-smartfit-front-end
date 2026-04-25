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
} from 'react-native';

const mockGoals = [
  { id: '1', title: 'Perdre 5kg', current: 2, target: 5, unit: 'kg', icon: 'scale-bathroom', color: '#ff4444' },
  { id: '2', title: 'Courir 10km', current: 7.5, target: 10, unit: 'km', icon: 'run', color: '#00ff88' },
  { id: '3', title: 'Séances par semaine', current: 2, target: 4, unit: 'séances', icon: 'calendar-check', color: '#44aaff' },
];

export default function GoalsScreen() {
  const router = useRouter();

  return (
    <View style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <MaterialCommunityIcons name="arrow-left" size={24} color={Colors.dark.text} />
          </TouchableOpacity>
          <View>
            <Text style={styles.title}>Mes Objectifs</Text>
            <Text style={styles.subtitle}>Suivez vos progrès</Text>
          </View>
        </View>

        <ScrollView contentContainerStyle={styles.scrollContent}>
          {mockGoals.map(goal => {
            const progressPercent = Math.min((goal.current / goal.target) * 100, 100);
            return (
              <View key={goal.id} style={styles.card}>
                <View style={styles.cardHeader}>
                  <View style={[styles.iconContainer, { backgroundColor: `${goal.color}20` }]}>
                    <MaterialCommunityIcons name={goal.icon as any} size={28} color={goal.color} />
                  </View>
                  <View style={styles.cardTitleContainer}>
                    <Text style={styles.cardTitle}>{goal.title}</Text>
                    <Text style={styles.cardProgressText}>
                      {goal.current} / {goal.target} {goal.unit}
                    </Text>
                  </View>
                  <Text style={[styles.percentText, { color: goal.color }]}>
                    {Math.round(progressPercent)}%
                  </Text>
                </View>

                <View style={styles.progressBarBg}>
                  <View 
                    style={[
                      styles.progressBarFill, 
                      { width: `${progressPercent}%`, backgroundColor: goal.color }
                    ]} 
                  />
                </View>
              </View>
            );
          })}

          <TouchableOpacity style={styles.addButton} activeOpacity={0.8}>
            <MaterialCommunityIcons name="plus" size={24} color={Colors.dark.background} />
            <Text style={styles.addButtonText}>Nouvel Objectif</Text>
          </TouchableOpacity>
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
  card: {
    backgroundColor: Colors.dark.backgroundSecondary,
    padding: 20,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: Colors.dark.glassBorder,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  iconContainer: {
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  cardTitleContainer: {
    flex: 1,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: Colors.dark.text,
    marginBottom: 4,
  },
  cardProgressText: {
    fontSize: 14,
    color: Colors.dark.textSecondary,
  },
  percentText: {
    fontSize: 18,
    fontWeight: '900',
  },
  progressBarBg: {
    height: 10,
    backgroundColor: Colors.dark.glassBg,
    borderRadius: 5,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    borderRadius: 5,
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.dark.primary,
    paddingVertical: 16,
    borderRadius: 16,
    marginTop: 16,
    gap: 8,
  },
  addButtonText: {
    color: Colors.dark.background,
    fontSize: 16,
    fontWeight: 'bold',
  },
});
