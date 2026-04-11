import React, { useState } from 'react';
import { StyleSheet, View, Text, ScrollView, Dimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Colors } from '@/constants/theme';

const { width } = Dimensions.get('window');

const STATS = [
  { label: 'Séances', value: '24', icon: 'calendar-check' as const, trend: '+3' },
  { label: 'Calories', value: '12.4k', icon: 'fire' as const, trend: '+850' },
  { label: 'Temps', value: '18h', icon: 'clock-outline' as const, trend: '+2h' },
  { label: 'Score', value: '87', icon: 'trophy' as const, trend: '+5' },
];

const WEEKLY = [
  { day: 'L', value: 60 },
  { day: 'M', value: 80 },
  { day: 'M', value: 45 },
  { day: 'J', value: 95 },
  { day: 'V', value: 70 },
  { day: 'S', value: 100 },
  { day: 'D', value: 30 },
];

const BODY_PARTS = [
  { name: 'Poitrine', progress: 78 },
  { name: 'Dos', progress: 65 },
  { name: 'Jambes', progress: 90 },
  { name: 'Épaules', progress: 55 },
  { name: 'Bras', progress: 70 },
];

export default function ActivityScreen() {
  return (
    <SafeAreaView style={styles.root} edges={['top']}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 120 }}>
        <Text style={styles.pageTitle}>Statistiques</Text>

        {/* Stats Grid */}
        <View style={styles.statsGrid}>
          {STATS.map((stat, i) => (
            <View key={i} style={styles.statBox}>
              <View style={styles.statIconWrap}>
                <MaterialCommunityIcons name={stat.icon} size={22} color={Colors.dark.primary} />
              </View>
              <Text style={styles.statValue}>{stat.value}</Text>
              <Text style={styles.statLabel}>{stat.label}</Text>
              <View style={styles.trendBadge}>
                <MaterialCommunityIcons name="trending-up" size={12} color={Colors.dark.primary} />
                <Text style={styles.trendText}>{stat.trend}</Text>
              </View>
            </View>
          ))}
        </View>

        {/* Weekly Activity */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Activité hebdomadaire</Text>
          <View style={styles.chartRow}>
            {WEEKLY.map((item, i) => (
              <View key={i} style={styles.barCol}>
                <View style={styles.barTrack}>
                  <View
                    style={[
                      styles.barFill,
                      { height: `${item.value}%` },
                      item.value >= 90 && styles.barActive,
                    ]}
                  />
                </View>
                <Text style={styles.barDay}>{item.day}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Body Part Progress */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Progression musculaire</Text>
          {BODY_PARTS.map((part, i) => (
            <View key={i} style={styles.progressRow}>
              <Text style={styles.progressLabel}>{part.name}</Text>
              <View style={styles.progressTrack}>
                <View style={[styles.progressFill, { width: `${part.progress}%` }]} />
              </View>
              <Text style={styles.progressValue}>{part.progress}%</Text>
            </View>
          ))}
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
    marginBottom: 20,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 14,
    gap: 12,
    marginBottom: 20,
  },
  statBox: {
    width: (width - 52) / 2,
    backgroundColor: Colors.dark.glassBg,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: Colors.dark.glassBorder,
    padding: 16,
  },
  statIconWrap: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: 'rgba(0, 255, 136, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  statValue: {
    fontSize: 28,
    fontWeight: 'bold',
    color: Colors.dark.text,
  },
  statLabel: {
    fontSize: 13,
    color: Colors.dark.textSecondary,
    marginTop: 2,
  },
  trendBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 8,
    backgroundColor: 'rgba(0, 255, 136, 0.1)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    alignSelf: 'flex-start',
  },
  trendText: {
    fontSize: 12,
    color: Colors.dark.primary,
    fontWeight: '600',
  },
  card: {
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
  chartRow: {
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
  barActive: {
    backgroundColor: Colors.dark.primary,
  },
  barDay: {
    fontSize: 11,
    color: Colors.dark.textSecondary,
    marginTop: 6,
  },
  progressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 14,
  },
  progressLabel: {
    width: 80,
    fontSize: 13,
    color: Colors.dark.textSecondary,
  },
  progressTrack: {
    flex: 1,
    height: 8,
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: 4,
    overflow: 'hidden',
    marginHorizontal: 12,
  },
  progressFill: {
    height: '100%',
    backgroundColor: Colors.dark.primary,
    borderRadius: 4,
  },
  progressValue: {
    fontSize: 13,
    color: Colors.dark.primary,
    fontWeight: '600',
    width: 40,
    textAlign: 'right',
  },
});
