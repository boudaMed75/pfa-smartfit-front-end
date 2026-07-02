import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { Image } from 'expo-image';
import { Fonts } from '@/constants/theme';
import { useTheme } from '@/context/theme';

const EXERCISES = [
  { id: '1', name: 'Barbell Bench Press', muscle: 'Chest', pr: '100 kg', image: 'https://wger.de/media/exercise-images/88/Bench-press-1.png' },
  { id: '2', name: 'Barbell Squat', muscle: 'Legs', pr: '140 kg', image: 'https://wger.de/media/exercise-images/111/Squat-1.png' },
  { id: '3', name: 'Deadlift', muscle: 'Back', pr: '160 kg', image: 'https://wger.de/media/exercise-images/105/Deadlift-1.png' },
  { id: '4', name: 'Overhead Press', muscle: 'Shoulders', pr: '60 kg', image: 'https://wger.de/media/exercise-images/119/Overhead-press-1.png' },
];

export default function ExercisesTab() {
  const { colors, resolvedTheme } = useTheme();
  const isDark = resolvedTheme === 'dark';
  
  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      {EXERCISES.map((ex) => (
        <TouchableOpacity key={ex.id} style={[styles.card, { backgroundColor: colors.card, borderColor: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)' }]}>
          <View style={[styles.imageWrapper, { backgroundColor: colors.background }]}>
            <Image source={{ uri: ex.image }} style={styles.image} contentFit="contain" />
          </View>
          <View style={styles.info}>
            <Text style={[styles.name, { color: colors.text }]}>{ex.name}</Text>
            <Text style={[styles.muscle, { color: colors.textMuted }]}>{ex.muscle}</Text>
          </View>
          <View style={styles.prBox}>
            <Text style={[styles.prValue, { color: colors.primary }]}>{ex.pr}</Text>
            <Text style={[styles.prLabel, { color: colors.textMuted }]}>1RM PR</Text>
          </View>
        </TouchableOpacity>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 20, gap: 16, paddingBottom: 60 },
  card: { flexDirection: 'row', alignItems: 'center', padding: 16, borderRadius: 16, borderWidth: 1 },
  imageWrapper: { width: 64, height: 64, borderRadius: 12, marginRight: 16, padding: 8, justifyContent: 'center', alignItems: 'center' },
  image: { width: '100%', height: '100%' },
  info: { flex: 1 },
  name: { fontSize: 16, fontFamily: Fonts.bold, marginBottom: 4 },
  muscle: { fontSize: 14, fontFamily: Fonts.regular },
  prBox: { alignItems: 'flex-end' },
  prValue: { fontSize: 18, fontFamily: Fonts.bold },
  prLabel: { fontSize: 12, fontFamily: Fonts.medium },
});
