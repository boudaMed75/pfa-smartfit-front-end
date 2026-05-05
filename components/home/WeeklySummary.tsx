import React from 'react';
import { StyleSheet, View, Text, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Fonts } from '@/constants/theme';
import { useTheme } from '@/context/theme';

export const WeeklySummary = () => {
  const { colors } = useTheme();
  const router = useRouter();
  const styles = makeStyles(colors);

  return (
    <View style={styles.summarySection}>
      <View style={styles.summaryHeader}>
        <Text style={styles.summaryTitle}>Your weekly summary</Text>
        <TouchableOpacity onPress={() => router.push('/activity')}>
          <Text style={styles.seeMoreText}>See more</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.summaryStatsRow}>
        <TouchableOpacity 
          style={styles.summaryStatItem}
          onPress={() => router.push('/activity')}
        >
          <Text style={styles.statValue}>2</Text>
          <Text style={styles.statLabel}>Workouts</Text>
          <View style={styles.statPillGreen}>
            <Ionicons name="caret-up" size={12} color={colors.green} />
            <Text style={[styles.statPillText, { color: colors.green }]}> 2</Text>
          </View>
        </TouchableOpacity>

        <View style={styles.summaryStatItem}>
          <Text style={styles.statValue}>2min</Text>
          <Text style={styles.statLabel}>Duration</Text>
          <View style={styles.statPillGreen}>
            <Ionicons name="caret-up" size={12} color={colors.green} />
            <Text style={[styles.statPillText, { color: colors.green }]}> 2min</Text>
          </View>
        </View>

        <View style={styles.summaryStatItem}>
          <Text style={styles.statValue}>400 kg</Text>
          <Text style={styles.statLabel}>Volume</Text>
          <View style={styles.statPillGreen}>
            <Ionicons name="caret-up" size={12} color={colors.green} />
            <Text style={[styles.statPillText, { color: colors.green }]}> 400 kg</Text>
          </View>
        </View>
      </View>
    </View>
  );
};

const makeStyles = (colors: any) => StyleSheet.create({
  summarySection: {
    paddingHorizontal: 20,
    marginTop: 10,
  },
  summaryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  summaryTitle: {
    color: colors.text,
    fontFamily: Fonts.bold,
    fontSize: 16,
  },
  seeMoreText: {
    color: colors.primary,
    fontFamily: Fonts.semiBold,
    fontSize: 14,
  },
  summaryStatsRow: {
    flexDirection: 'row',
    justifyContent: 'flex-start',
    gap: 30,
  },
  summaryStatItem: {
    alignItems: 'flex-start',
  },
  statValue: {
    color: colors.text,
    fontFamily: Fonts.bold,
    fontSize: 16,
    marginBottom: 4,
  },
  statLabel: {
    color: colors.textMuted,
    fontFamily: Fonts.regular,
    fontSize: 13,
    marginBottom: 8,
  },
  statPillGreen: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.greenBg,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statPillText: {
    fontFamily: Fonts.bold,
    fontSize: 12,
  },
});
