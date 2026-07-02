import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { workoutStore } from '@/store/workoutStore';

export function WorkoutBanner() {
  const router = useRouter();
  const [isActive, setIsActive] = useState(workoutStore.getExercises().length > 0);

  useEffect(() => {
    const unsub = workoutStore.subscribe(() => {
      setIsActive(workoutStore.getExercises().length > 0);
    });
    return unsub;
  }, []);

  if (!isActive) return null;

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Workout in Progress</Text>
      <View style={styles.buttons}>
        <TouchableOpacity
          style={styles.resumeBtn}
          onPress={() => router.push('/workout/workout-session')}
          activeOpacity={0.7}
        >
          <Ionicons name="play" size={15} color="#1A6BFF" />
          <Text style={styles.resumeTxt}>Resume</Text>
        </TouchableOpacity>

        <View style={styles.sep} />

        <TouchableOpacity
          style={styles.discardBtn}
          onPress={() => workoutStore.clearSession()}
          activeOpacity={0.7}
        >
          <Ionicons name="close" size={16} color="#FF3B30" />
          <Text style={styles.discardTxt}>Discard</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#111111',
    borderTopWidth: 1,
    borderTopColor: '#1E1E1E',
    paddingHorizontal: 24,
    paddingVertical: 14,
    alignItems: 'center',
    gap: 10,
  },
  title: {
    fontSize: 15,
    fontWeight: '700',
    color: '#FFFFFF',
    textAlign: 'center',
  },
  buttons: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 0,
  },
  sep: {
    width: 1,
    height: 20,
    backgroundColor: '#333',
    marginHorizontal: 24,
  },
  resumeBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  resumeTxt: {
    fontSize: 15,
    fontWeight: '700',
    color: '#1A6BFF',
  },
  discardBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  discardTxt: {
    fontSize: 15,
    fontWeight: '700',
    color: '#FF3B30',
  },
});
