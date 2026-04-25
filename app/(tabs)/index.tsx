import React from 'react';
import { StyleSheet, View, Text, ScrollView, TouchableOpacity, Dimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Colors } from '@/constants/theme';

const { width } = Dimensions.get('window');

const WEEK_DATA = [
  { day: 'Lun', value: 40 },
  { day: 'Mar', value: 65 },
  { day: 'Mer', value: 30 },
  { day: 'Jeu', value: 80 },
  { day: 'Ven', value: 55 },
  { day: 'Sam', value: 90 },
  { day: 'Dim', value: 20 },
];

export default function HomeDashboard() {
  return (
    <SafeAreaView style={styles.root} edges={['top']}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 120 }}>
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>Bonjour, wiam 👋</Text>
            <View style={styles.xpContainer}>
              <Text style={styles.xpText}>Niveau 12 • 2500 XP</Text>
              <View style={styles.xpBarBg}>
                <View style={[styles.xpBarFill, { width: '75%' }]} />
              </View>
            </View>
            <Text style={styles.subtitle}>Prêt pour votre séance d'aujourd'hui ?</Text>
          </View>
          <View style={styles.headerRight}>
            <View style={styles.streakBadge}>
              <MaterialCommunityIcons name="fire" size={20} color="#FF6B6B" />
              <Text style={styles.streakText}>5</Text>
            </View>
            <View style={styles.avatar}>
              <MaterialCommunityIcons name="account" size={28} color={Colors.dark.primary} />
            </View>
          </View>
        </View>

        {/* Stats Row */}
        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <MaterialCommunityIcons name="fire" size={24} color={Colors.dark.primary} />
            <Text style={styles.statValue}>320</Text>
            <Text style={styles.statLabel}>Calories</Text>
          </View>
          <View style={styles.statCard}>
            <MaterialCommunityIcons name="dumbbell" size={24} color={Colors.dark.primary} />
            <Text style={styles.statValue}>5</Text>
            <Text style={styles.statLabel}>Exercices</Text>
          </View>
          <View style={styles.statCard}>
            <MaterialCommunityIcons name="water" size={24} color={Colors.dark.primary} />
            <Text style={styles.statValue}>60%</Text>
            <Text style={styles.statLabel}>Eau</Text>
          </View>
        </View>

        {/* Programme du jour */}
        <View style={styles.programCard}>
          <View style={styles.programGlow} />
          <View style={styles.programContent}>
            <View style={{ flex: 1 }}>
              <Text style={styles.programTitle}>Programme du jour</Text>
              <Text style={styles.programSubtitle}>Full Body Workout - 45 min</Text>
            </View>
            <TouchableOpacity style={styles.startButton}>
              <Text style={styles.startButtonText}>Commencer</Text>
              <MaterialCommunityIcons name="arrow-right" size={18} color="#0D1317" />
            </TouchableOpacity>
          </View>
        </View>

        {/* Progression Chart */}
        <View style={styles.chartCard}>
          <Text style={styles.sectionTitle}>Progression</Text>
          <View style={styles.chartContainer}>
            {WEEK_DATA.map((item, index) => (
              <View key={index} style={styles.barCol}>
                <View style={styles.barTrack}>
                  <View
                    style={[
                      styles.barFill,
                      { height: `${item.value}%` },
                      item.value >= 80 && styles.barFillActive,
                    ]}
                  />
                </View>
                <Text style={styles.barLabel}>{item.day}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Recommandation IA */}
        <View style={styles.aiCard}>
          <View style={styles.aiIconWrap}>
            <MaterialCommunityIcons name="robot-outline" size={28} color={Colors.dark.primary} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.aiTitle}>Recommandation IA</Text>
            <Text style={styles.aiSubtitle}>
              Pensez à bien vous hydrater avant et après votre séance. Buvez au moins 500ml d'eau.
            </Text>
          </View>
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
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 20,
  },
  greeting: {
    fontSize: 26,
    fontWeight: 'bold',
    color: Colors.dark.text,
  },
  xpContainer: {
    marginTop: 6,
    marginBottom: 4,
  },
  xpText: {
    fontSize: 12,
    color: Colors.dark.primary,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  xpBarBg: {
    height: 4,
    backgroundColor: 'rgba(0, 255, 136, 0.2)',
    borderRadius: 2,
    width: 150,
  },
  xpBarFill: {
    height: '100%',
    backgroundColor: Colors.dark.primary,
    borderRadius: 2,
  },
  subtitle: {
    fontSize: 14,
    color: Colors.dark.textSecondary,
    marginTop: 8,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  streakBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 107, 107, 0.15)',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 107, 107, 0.3)',
    gap: 4,
  },
  streakText: {
    color: '#FF6B6B',
    fontWeight: '900',
    fontSize: 16,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: Colors.dark.glassBg,
    borderWidth: 1,
    borderColor: Colors.dark.glassBorder,
    justifyContent: 'center',
    alignItems: 'center',
  },
  statsRow: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    gap: 12,
    marginBottom: 20,
  },
  statCard: {
    flex: 1,
    backgroundColor: Colors.dark.glassBg,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Colors.dark.glassBorder,
    padding: 16,
    alignItems: 'center',
  },
  statValue: {
    fontSize: 22,
    fontWeight: 'bold',
    color: Colors.dark.text,
    marginTop: 8,
  },
  statLabel: {
    fontSize: 12,
    color: Colors.dark.textSecondary,
    marginTop: 4,
  },
  programCard: {
    marginHorizontal: 20,
    borderRadius: 20,
    backgroundColor: Colors.dark.backgroundSecondary,
    borderWidth: 1,
    borderColor: Colors.dark.glassBorder,
    overflow: 'hidden',
    marginBottom: 20,
  },
  programGlow: {
    position: 'absolute',
    top: -30,
    right: -30,
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: Colors.dark.glow,
  },
  programContent: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 20,
  },
  programTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: Colors.dark.text,
  },
  programSubtitle: {
    fontSize: 13,
    color: Colors.dark.textSecondary,
    marginTop: 4,
  },
  startButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.dark.primary,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 12,
    gap: 6,
  },
  startButtonText: {
    color: '#0D1317',
    fontWeight: 'bold',
    fontSize: 14,
  },
  chartCard: {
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
    marginBottom: 16,
  },
  chartContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    height: 120,
  },
  barCol: {
    alignItems: 'center',
    flex: 1,
  },
  barTrack: {
    width: 14,
    height: 100,
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: 7,
    overflow: 'hidden',
    justifyContent: 'flex-end',
  },
  barFill: {
    width: '100%',
    backgroundColor: 'rgba(0, 255, 136, 0.3)',
    borderRadius: 7,
  },
  barFillActive: {
    backgroundColor: Colors.dark.primary,
  },
  barLabel: {
    fontSize: 11,
    color: Colors.dark.textSecondary,
    marginTop: 6,
  },
  aiCard: {
    marginHorizontal: 20,
    backgroundColor: Colors.dark.glassBg,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: Colors.dark.glassBorder,
    padding: 20,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  aiIconWrap: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: 'rgba(0, 255, 136, 0.15)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  aiTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: Colors.dark.text,
  },
  aiSubtitle: {
    fontSize: 13,
    color: Colors.dark.textSecondary,
    marginTop: 4,
    lineHeight: 18,
  },
});
