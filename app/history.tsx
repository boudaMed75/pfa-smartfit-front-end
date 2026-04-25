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

const mockHistory = [
  { id: '1', date: 'Aujourd\'hui', title: 'Haut du corps', duration: '45 min', calories: 320, type: 'Musculation' },
  { id: '2', date: 'Hier', title: 'Cardio HIIT', duration: '30 min', calories: 450, type: 'Cardio' },
  { id: '3', date: 'Lun. 12 Oct', title: 'Bas du corps', duration: '55 min', calories: 400, type: 'Musculation' },
  { id: '4', date: 'Sam. 10 Oct', title: 'Yoga Récupération', duration: '40 min', calories: 150, type: 'Récupération' },
];

export default function HistoryScreen() {
  const router = useRouter();

  return (
    <View style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <MaterialCommunityIcons name="arrow-left" size={24} color={Colors.dark.text} />
          </TouchableOpacity>
          <View>
            <Text style={styles.title}>Historique</Text>
            <Text style={styles.subtitle}>Vos séances passées</Text>
          </View>
        </View>

        <ScrollView contentContainerStyle={styles.scrollContent}>
          <View style={styles.statsRow}>
            <View style={styles.statBox}>
              <Text style={styles.statValue}>12</Text>
              <Text style={styles.statLabel}>Ce mois</Text>
            </View>
            <View style={styles.statBox}>
              <Text style={styles.statValue}>8h</Text>
              <Text style={styles.statLabel}>Temps total</Text>
            </View>
            <View style={styles.statBox}>
              <Text style={styles.statValue}>3.2k</Text>
              <Text style={styles.statLabel}>Kcal brûlées</Text>
            </View>
          </View>

          {mockHistory.map(session => (
            <View key={session.id} style={styles.card}>
              <View style={styles.cardIcon}>
                <MaterialCommunityIcons 
                  name={session.type === 'Musculation' ? 'dumbbell' : session.type === 'Cardio' ? 'run' : 'yoga'} 
                  size={24} 
                  color={Colors.dark.primary} 
                />
              </View>
              <View style={styles.cardInfo}>
                <Text style={styles.cardTitle}>{session.title}</Text>
                <Text style={styles.cardDate}>{session.date}</Text>
              </View>
              <View style={styles.cardStats}>
                <View style={styles.statItem}>
                  <MaterialCommunityIcons name="clock-outline" size={14} color={Colors.dark.textSecondary} />
                  <Text style={styles.statItemText}>{session.duration}</Text>
                </View>
                <View style={styles.statItem}>
                  <MaterialCommunityIcons name="fire" size={14} color="#ff4444" />
                  <Text style={styles.statItemText}>{session.calories} kcal</Text>
                </View>
              </View>
            </View>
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
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 24,
    gap: 12,
  },
  statBox: {
    flex: 1,
    backgroundColor: Colors.dark.glassBg,
    padding: 16,
    borderRadius: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.dark.glassBorder,
  },
  statValue: {
    fontSize: 20,
    fontWeight: '900',
    color: Colors.dark.primary,
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: Colors.dark.textSecondary,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.dark.backgroundSecondary,
    padding: 16,
    borderRadius: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: Colors.dark.glassBorder,
  },
  cardIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#00ff8815',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  cardInfo: {
    flex: 1,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: Colors.dark.text,
    marginBottom: 4,
  },
  cardDate: {
    fontSize: 13,
    color: Colors.dark.textSecondary,
  },
  cardStats: {
    alignItems: 'flex-end',
    gap: 4,
  },
  statItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  statItemText: {
    fontSize: 12,
    color: Colors.dark.textSecondary,
  },
});
