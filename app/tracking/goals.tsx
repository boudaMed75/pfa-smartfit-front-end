import React from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useTheme } from '@/context/theme';
import { Fonts } from '@/constants/theme';

const mockGoals = [
  { id: '1', title: 'Perdre 5kg', current: 2, target: 5, unit: 'kg', icon: 'scale-bathroom', color: '#FF6B6B' },
  { id: '2', title: 'Courir 10km', current: 7.5, target: 10, unit: 'km', icon: 'run', color: '#00FF88' },
  { id: '3', title: 'Séances / semaine', current: 2, target: 4, unit: 'séances', icon: 'calendar-check', color: '#44AAFF' },
];

export default function GoalsScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const styles = makeStyles(colors);

  return (
    <View style={styles.container}>
      {/* Background Decorations */}
      <View style={styles.bgDecor}>
        <View style={styles.circle1} />
        <View style={styles.circle2} />
      </View>

      <SafeAreaView style={styles.safeArea} edges={['top']}>
        {/* Header */}
        <Animated.View entering={FadeInDown.delay(100).duration(400)} style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <MaterialCommunityIcons name="arrow-left" size={24} color={colors.text} />
          </TouchableOpacity>
          <View>
            <Text style={styles.title}>Mes Objectifs</Text>
            <Text style={styles.subtitle}>Suivez vos progrès</Text>
          </View>
        </Animated.View>

        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
          {mockGoals.map((goal, index) => {
            const progressPercent = Math.min((goal.current / goal.target) * 100, 100);
            return (
              <Animated.View 
                entering={FadeInDown.delay(200 + index * 100).duration(400)} 
                key={goal.id} 
                style={styles.card}
              >
                <View style={styles.cardHeader}>
                  <View style={[styles.iconContainer, { backgroundColor: `${goal.color}20`, borderColor: `${goal.color}40` }]}>
                    <MaterialCommunityIcons name={goal.icon as any} size={28} color={goal.color} />
                  </View>
                  <View style={styles.cardTitleContainer}>
                    <Text style={[styles.cardTitle, { color: colors.text }]}>{goal.title}</Text>
                    <Text style={[styles.cardProgressText, { color: colors.textMuted }]}>
                      {goal.current} / {goal.target} {goal.unit}
                    </Text>
                  </View>
                  <View style={[styles.percentBadge, { backgroundColor: colors.background, borderColor: colors.border }]}>
                    <Text style={[styles.percentText, { color: goal.color }]}>
                      {Math.round(progressPercent)}%
                    </Text>
                  </View>
                </View>

                <View style={[styles.progressBarBg, { backgroundColor: colors.background }]}>
                  <View 
                    style={[
                      styles.progressBarFill, 
                      { width: `${progressPercent}%`, backgroundColor: goal.color }
                    ]} 
                  />
                </View>
              </Animated.View>
            );
          })}

          <Animated.View entering={FadeInDown.delay(500).duration(400)}>
            <TouchableOpacity style={styles.addButton} activeOpacity={0.8}>
              <MaterialCommunityIcons name="plus" size={24} color={colors.background} />
              <Text style={[styles.addButtonText, { color: colors.background }]}>Nouvel Objectif</Text>
            </TouchableOpacity>
          </Animated.View>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

function makeStyles(colors: ReturnType<typeof useTheme>['colors']) {
  return StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background,
    },
    bgDecor: { 
      ...StyleSheet.absoluteFillObject, 
      zIndex: 0, 
      overflow: 'hidden' 
    },
    circle1: { 
      position: 'absolute', 
      width: 300, 
      height: 300, 
      borderRadius: 150, 
      top: -100, 
      left: -100, 
      backgroundColor: `${colors.primary}08` 
    },
    circle2: { 
      position: 'absolute', 
      width: 250, 
      height: 250, 
      borderRadius: 125, 
      bottom: 200, 
      right: -100, 
      backgroundColor: `${colors.primary}08` 
    },
    safeArea: {
      flex: 1,
      zIndex: 1,
    },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 20,
      paddingTop: 12,
      paddingBottom: 24,
      gap: 16,
    },
    backButton: {
      width: 44,
      height: 44,
      borderRadius: 16,
      backgroundColor: colors.backgroundSecondary,
      borderWidth: 1,
      borderColor: colors.border,
      justifyContent: 'center',
      alignItems: 'center',
    },
    title: {
      fontSize: 28,
      fontFamily: Fonts.bold,
      color: colors.text,
      marginBottom: 2,
    },
    subtitle: {
      fontSize: 14,
      fontFamily: Fonts.medium,
      color: colors.textMuted,
    },
    scrollContent: {
      paddingHorizontal: 20,
      paddingBottom: 40,
      gap: 16,
    },
    card: {
      backgroundColor: colors.backgroundSecondary,
      padding: 20,
      borderRadius: 24,
      borderWidth: 1,
      borderColor: colors.border,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.1,
      shadowRadius: 12,
      elevation: 3,
    },
    cardHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 20,
    },
    iconContainer: {
      width: 56,
      height: 56,
      borderRadius: 18,
      borderWidth: 1,
      justifyContent: 'center',
      alignItems: 'center',
      marginRight: 16,
    },
    cardTitleContainer: {
      flex: 1,
    },
    cardTitle: {
      fontSize: 18,
      fontFamily: Fonts.bold,
      marginBottom: 4,
    },
    cardProgressText: {
      fontSize: 14,
      fontFamily: Fonts.medium,
    },
    percentBadge: {
      paddingHorizontal: 12,
      paddingVertical: 6,
      borderRadius: 12,
      borderWidth: 1,
    },
    percentText: {
      fontSize: 16,
      fontFamily: Fonts.bold,
    },
    progressBarBg: {
      height: 12,
      borderRadius: 6,
      overflow: 'hidden',
    },
    progressBarFill: {
      height: '100%',
      borderRadius: 6,
    },
    addButton: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: colors.primary,
      paddingVertical: 18,
      borderRadius: 20,
      marginTop: 8,
      gap: 8,
      shadowColor: colors.primary,
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.3,
      shadowRadius: 10,
      elevation: 5,
    },
    addButtonText: {
      fontSize: 16,
      fontFamily: Fonts.bold,
    },
  });
}
