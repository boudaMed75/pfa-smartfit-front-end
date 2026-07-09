import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Fonts } from '@/constants/theme';

interface StreakCalendarProps {
  workoutDays: number[];
  totalWorkouts: number;
  currentStreak: number;
  isDark: boolean;
  primaryColor: string;
  textColor: string;
  mutedColor: string;
}

const StreakCalendar: React.FC<StreakCalendarProps> = ({
  workoutDays,
  totalWorkouts,
  currentStreak,
  isDark,
  primaryColor,
  textColor,
  mutedColor,
}) => {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth();
  const today = now.getDate();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  
  const firstDay = new Date(year, month, 1).getDay();
  const offset = (firstDay + 6) % 7; // Monday-based

  const days = [];
  for (let i = 0; i < offset; i++) {
    days.push({ empty: true, day: 0 });
  }
  for (let d = 1; d <= daysInMonth; d++) {
    days.push({ empty: false, day: d, isWorkout: workoutDays.includes(d), isToday: d === today });
  }

  const DAY_NAMES = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

  return (
    <View style={styles.container}>
      {/* Stats Row */}
      <View style={styles.statsRow}>
        <View style={[styles.statCard, { backgroundColor: isDark ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.03)', borderColor: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.07)' }]}>
          <View style={[styles.statIcon, { backgroundColor: primaryColor + '22' }]}>
            <Text style={{ fontSize: 20 }}>🏋️</Text>
          </View>
          <View style={styles.statInfo}>
            <Text style={[styles.statLabel, { color: mutedColor }]}>WORKOUTS</Text>
            <Text style={[styles.statValue, { color: textColor }]}>{totalWorkouts}</Text>
            <Text style={[styles.statUnit, { color: mutedColor }]}>this month</Text>
          </View>
        </View>
        <View style={[styles.statCard, { backgroundColor: isDark ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.03)', borderColor: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.07)' }]}>
          <View style={[styles.statIcon, { backgroundColor: primaryColor + '22' }]}>
            <Text style={{ fontSize: 20 }}>🔥</Text>
          </View>
          <View style={styles.statInfo}>
            <Text style={[styles.statLabel, { color: mutedColor }]}>STREAK</Text>
            <Text style={[styles.statValue, { color: textColor }]}>{currentStreak}</Text>
            <Text style={[styles.statUnit, { color: mutedColor }]}>weeks active</Text>
          </View>
        </View>
      </View>

      {/* Calendar Grid */}
      <View style={[styles.calendarWrapper, { backgroundColor: isDark ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.02)', borderColor: isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)' }]}>
        <View style={styles.dayHeaders}>
          {DAY_NAMES.map((d, i) => (
            <Text key={`header-${i}`} style={[styles.dayHeader, { color: mutedColor }]}>{d}</Text>
          ))}
        </View>
        
        <View style={styles.grid}>
          {days.map((item, index) => {
            if (item.empty) {
              return <View key={`empty-${index}`} style={styles.dayCell} />;
            }

            let cellStyle: any[] = [styles.dayCell, { borderColor: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.08)' }];
            let textStyle: any[] = [styles.dayText, { color: isDark ? 'rgba(255,255,255,0.5)' : 'rgba(0,0,0,0.4)' }];

            if (item.isWorkout) {
              cellStyle.push({ backgroundColor: primaryColor, borderWidth: 0 });
              textStyle.push({ color: '#000', fontFamily: Fonts.bold });
            } else if (item.isToday) {
              cellStyle.push({ borderColor: primaryColor, borderWidth: 2 });
              textStyle.push({ color: primaryColor, fontFamily: Fonts.bold });
            }

            return (
              <View key={`day-${item.day}`} style={cellStyle}>
                {item.isWorkout ? (
                  <Text style={{ fontSize: 14 }}>⚡</Text>
                ) : (
                  <Text style={textStyle}>{item.day}</Text>
                )}
              </View>
            );
          })}
        </View>
      </View>

      {/* Flame Row */}
      <View style={[styles.flameRow, { backgroundColor: primaryColor + '11', borderColor: primaryColor + '33' }]}>
        <Text style={{ fontSize: 24 }}>🔥</Text>
        <Text style={[styles.flameText, { color: textColor }]}>
          <Text style={{ color: primaryColor }}>{currentStreak} week</Text> training streak — Keep it up!
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingVertical: 10,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 20,
  },
  statCard: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderRadius: 16,
    borderWidth: 1,
    gap: 12,
  },
  statIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  statInfo: {
    flex: 1,
  },
  statLabel: {
    fontSize: 10,
    fontFamily: Fonts.semiBold,
    marginBottom: 2,
  },
  statValue: {
    fontSize: 22,
    fontFamily: Fonts.bold,
  },
  statUnit: {
    fontSize: 11,
    fontFamily: Fonts.regular,
  },
  calendarWrapper: {
    padding: 16,
    borderRadius: 20,
    borderWidth: 1,
  },
  dayHeaders: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  dayHeader: {
    width: `${100 / 7}%`,
    textAlign: 'center',
    fontSize: 11,
    fontFamily: Fonts.semiBold,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  dayCell: {
    width: `${100 / 7 - 2}%`,
    aspectRatio: 1,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 20,
    borderWidth: 1,
    marginBottom: 8,
  },
  dayText: {
    fontSize: 13,
    fontFamily: Fonts.medium,
  },
  flameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 16,
    padding: 12,
    borderRadius: 16,
    borderWidth: 1,
    gap: 8,
  },
  flameText: {
    fontSize: 14,
    fontFamily: Fonts.semiBold,
  },
});

export default StreakCalendar;
