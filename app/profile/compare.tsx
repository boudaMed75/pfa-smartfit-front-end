import React from 'react';
import { StyleSheet, View, Text, TouchableOpacity, ScrollView, Dimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Image } from 'expo-image';
import { useTheme } from '@/context/theme';
import { Fonts } from '@/constants/theme';
import Animated, { FadeInDown } from 'react-native-reanimated';

const { width } = Dimensions.get('window');

// Mock data
const MY_STATS = {
  workouts: 124,
  calories: 45000,
  hours: 180,
  streak: 12,
  avatar: 'https://ui-avatars.com/api/?name=User&background=00FF88&color=000',
  name: 'Me'
};

const COACH_STATS = {
  workouts: 342,
  calories: 120000,
  hours: 512,
  streak: 45,
  avatar: 'https://images.unsplash.com/photo-1568602471122-7832951cc4c5?q=80&w=300',
  name: 'Coach'
};

export default function CompareScreen() {
  const router = useRouter();
  const { colors } = useTheme();

  const renderStatRow = (label: string, myValue: number, coachValue: number, unit: string = '') => {
    const max = Math.max(myValue, coachValue) * 1.2; // Add some headroom
    const myWidth = `${(myValue / max) * 100}%`;
    const coachWidth = `${(coachValue / max) * 100}%`;

    return (
      <View style={styles.statContainer}>
        <Text style={[styles.statLabel, { color: colors.text }]}>{label}</Text>
        
        {/* Me */}
        <View style={styles.barRow}>
          <Text style={[styles.statValue, { color: colors.textMuted }]}>{myValue}{unit}</Text>
          <View style={[styles.barBackground, { backgroundColor: colors.backgroundSecondary }]}>
            <Animated.View style={[styles.barFill, { backgroundColor: colors.primary, width: myWidth as any }]} />
          </View>
        </View>

        {/* Coach */}
        <View style={styles.barRow}>
          <Text style={[styles.statValue, { color: colors.textMuted }]}>{coachValue}{unit}</Text>
          <View style={[styles.barBackground, { backgroundColor: colors.backgroundSecondary }]}>
            <Animated.View style={[styles.barFill, { backgroundColor: '#3B82F6', width: coachWidth as any }]} />
          </View>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={[styles.root, { backgroundColor: colors.background }]} edges={['top']}>
      {/* Top Bar */}
      <View style={[styles.topBar, { borderBottomColor: colors.border }]}>
        <TouchableOpacity style={styles.iconBtn} onPress={() => router.back()}>
          <Ionicons name="close" size={28} color={colors.text} />
        </TouchableOpacity>
        <Text style={[styles.topBarTitle, { color: colors.text }]}>Compare Stats</Text>
        <View style={{ width: 28 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Header Avatars */}
        <Animated.View entering={FadeInDown.duration(400)} style={styles.avatarsSection}>
          <View style={styles.avatarBlock}>
            <View style={[styles.avatarBorder, { borderColor: colors.primary }]}>
              <Image source={{ uri: MY_STATS.avatar }} style={styles.avatar} contentFit="cover" />
            </View>
            <Text style={[styles.avatarName, { color: colors.text }]}>{MY_STATS.name}</Text>
          </View>
          
          <View style={[styles.vsBadge, { backgroundColor: colors.backgroundSecondary, borderColor: colors.border }]}>
            <Text style={[styles.vsText, { color: colors.text }]}>VS</Text>
          </View>

          <View style={styles.avatarBlock}>
            <View style={[styles.avatarBorder, { borderColor: '#3B82F6' }]}>
              <Image source={{ uri: COACH_STATS.avatar }} style={styles.avatar} contentFit="cover" />
            </View>
            <Text style={[styles.avatarName, { color: colors.text }]}>{COACH_STATS.name}</Text>
          </View>
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(200).duration(400)} style={[styles.statsCard, { backgroundColor: colors.backgroundSecondary, borderColor: colors.border }]}>
          <View style={styles.legendRow}>
            <View style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: colors.primary }]} />
              <Text style={[styles.legendText, { color: colors.textMuted }]}>You</Text>
            </View>
            <View style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: '#3B82F6' }]} />
              <Text style={[styles.legendText, { color: colors.textMuted }]}>Coach</Text>
            </View>
          </View>

          {renderStatRow('Total Workouts', MY_STATS.workouts, COACH_STATS.workouts)}
          {renderStatRow('Active Hours', MY_STATS.hours, COACH_STATS.hours, 'h')}
          {renderStatRow('Calories Burned', MY_STATS.calories, COACH_STATS.calories, ' kcal')}
          {renderStatRow('Longest Streak', MY_STATS.streak, COACH_STATS.streak, ' days')}
        </Animated.View>
        
        {/* Motivation Card */}
        <Animated.View entering={FadeInDown.delay(400).duration(400)} style={[styles.motivationCard, { backgroundColor: colors.primary + '15', borderColor: colors.primary }]}>
          <MaterialCommunityIcons name="lightning-bolt" size={24} color={colors.primary} />
          <Text style={[styles.motivationText, { color: colors.text }]}>Keep pushing! The coach has been training for 5 more years. You are on the right track!</Text>
        </Animated.View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  iconBtn: { padding: 4 },
  topBarTitle: {
    fontSize: 18,
    fontFamily: Fonts.bold,
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 50,
  },
  avatarsSection: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 20,
    marginBottom: 40,
    paddingHorizontal: 20,
  },
  avatarBlock: {
    alignItems: 'center',
  },
  avatarBorder: {
    padding: 3,
    borderWidth: 2,
    borderRadius: 45,
    marginBottom: 10,
  },
  avatar: {
    width: 70,
    height: 70,
    borderRadius: 35,
  },
  avatarName: {
    fontFamily: Fonts.bold,
    fontSize: 16,
  },
  vsBadge: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 5,
    elevation: 5,
  },
  vsText: {
    fontFamily: Fonts.bold,
    fontSize: 14,
  },
  statsCard: {
    borderRadius: 20,
    borderWidth: 1,
    padding: 24,
    marginBottom: 20,
  },
  legendRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 20,
    marginBottom: 30,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  legendDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  legendText: {
    fontFamily: Fonts.medium,
    fontSize: 12,
  },
  statContainer: {
    marginBottom: 24,
  },
  statLabel: {
    fontFamily: Fonts.bold,
    fontSize: 15,
    marginBottom: 12,
  },
  barRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  statValue: {
    width: 70,
    fontFamily: Fonts.medium,
    fontSize: 12,
  },
  barBackground: {
    flex: 1,
    height: 12,
    borderRadius: 6,
    overflow: 'hidden',
  },
  barFill: {
    height: '100%',
    borderRadius: 6,
  },
  motivationCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    gap: 12,
  },
  motivationText: {
    flex: 1,
    fontFamily: Fonts.medium,
    fontSize: 13,
    lineHeight: 20,
  }
});
