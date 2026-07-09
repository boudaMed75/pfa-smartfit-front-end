import React from 'react';
import { StyleSheet, Text, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Fonts } from '@/constants/theme';
import { useTheme } from '@/context/theme';
import { useTranslation } from 'react-i18next';

interface FloatingWorkoutButtonProps {
  onPress?: () => void;
}

export const FloatingWorkoutButton: React.FC<FloatingWorkoutButtonProps> = ({ onPress }) => {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const router = useRouter();
  const styles = makeStyles(colors);

  return (
    <TouchableOpacity 
      style={styles.fab}
      onPress={onPress || (() => router.push('/workout/workout-session'))}
    >
      <Ionicons name="play" size={20} color={colors.primaryText} style={{ marginRight: 8 }} />
      <Text style={styles.fabText}>{t('home.startNewWorkout')}</Text>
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
    boxShadow: '0 2px 4px rgba(0, 0, 0, 0.25)',
  },
  fabText: {
    color: colors.primaryText,
    fontFamily: Fonts.bold,
    fontSize: 15,
  },
});
