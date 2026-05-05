import React from 'react';
import { StyleSheet, Text, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Fonts } from '@/constants/theme';
import { useTheme } from '@/context/theme';

export const FloatingWorkoutButton = () => {
  const { colors } = useTheme();
  const router = useRouter();
  const styles = makeStyles(colors);

  return (
    <TouchableOpacity 
      style={styles.fab}
      onPress={() => router.push('/workout-player')}
    >
      <Ionicons name="play" size={20} color={colors.primaryText} style={{ marginRight: 8 }} />
      <Text style={styles.fabText}>Start new workout</Text>
    </TouchableOpacity>
  );
};

const makeStyles = (colors: any) => StyleSheet.create({
  fab: {
    position: 'absolute',
    bottom: 20,
    right: 20,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.primary,
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderRadius: 30,
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
  },
  fabText: {
    color: colors.primaryText,
    fontFamily: Fonts.bold,
    fontSize: 15,
  },
});
