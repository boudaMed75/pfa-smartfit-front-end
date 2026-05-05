import React, { useState, useRef } from 'react';
import {
  StyleSheet,
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Animated,
  Dimensions,
  Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Colors } from '@/constants/theme';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '@/context/theme';
import Reanimated, { FadeInDown } from 'react-native-reanimated';

const { width } = Dimensions.get('window');

const SUGGESTED_WORKOUTS = [
  {
    id: '1',
    title: 'Morning Workout',
    subtitle: 'Favorites',
    color: '#C49A8A',
    initials: 'Mw',
    exercises: 5,
    duration: '30 min',
  },
  {
    id: '2',
    title: '[LOWER] DAY 2 - LO...',
    subtitle: 'Calisthenics workout...',
    image: null,
    color: '#2A2A2A',
    initials: null,
    exercises: 8,
    duration: '45 min',
  },
  {
    id: '3',
    title: '[FULL] DAY...',
    subtitle: 'Calistheni...',
    image: null,
    color: '#1A1A2E',
    initials: null,
    exercises: 10,
    duration: '60 min',
  },
];

const TABS = ['Workout now', 'Library'];

export default function WorkoutScreen() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState(0);
  const underlineAnim = useRef(new Animated.Value(0)).current;
  const { colors } = useTheme();
  const styles = makeStyles(colors);

  const handleTabChange = (index: number) => {
    setActiveTab(index);
    Animated.spring(underlineAnim, {
      toValue: index,
      useNativeDriver: false,
      tension: 120,
      friction: 10,
    }).start();
  };

  const underlineLeft = underlineAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0%', '50%'],
  });

  return (
    <SafeAreaView style={styles.root} edges={['top']}>
      {/* Header Tabs */}
      <Reanimated.View entering={FadeInDown.delay(100).duration(400)} style={styles.tabContainer}>
        <View style={styles.tabRow}>
          {TABS.map((tab, index) => (
            <TouchableOpacity
              key={tab}
              style={styles.tabItem}
              onPress={() => handleTabChange(index)}
              activeOpacity={0.7}
            >
              <Text
                style={[
                  styles.tabText,
                  activeTab === index && styles.tabTextActive,
                ]}
              >
                {tab}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
        <View style={styles.tabUnderlineTrack}>
          <Animated.View style={[styles.tabUnderline, { left: underlineLeft }]} />
        </View>
      </Reanimated.View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 120 }}
      >
        {activeTab === 0 ? (
          <>
            {/* Start New Workout Card */}
            <Reanimated.View entering={FadeInDown.delay(200).duration(400)}>
              <TouchableOpacity
                style={styles.startNewCard}
                activeOpacity={0.85}
                onPress={() => router.push('/workout-session')}
              >
                <View style={styles.startNewIconWrap}>
                  <MaterialCommunityIcons
                    name="play-circle-outline"
                    size={28}
                    color={colors.text}
                  />
                </View>
                <View>
                  <Text style={styles.startNewTitle}>Start new workout</Text>
                  <Text style={styles.startNewSubtitle}>Log without a plan</Text>
                </View>
              </TouchableOpacity>
            </Reanimated.View>

            {/* Suggested Workouts */}
            <Reanimated.Text entering={FadeInDown.delay(300).duration(400)} style={styles.sectionLabel}>Suggested Workouts</Reanimated.Text>
            <Reanimated.ScrollView
              entering={FadeInDown.delay(400).duration(400)}
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.suggestedList}
            >
              {SUGGESTED_WORKOUTS.map((workout) => (
                <TouchableOpacity
                  key={workout.id}
                  style={styles.workoutCard}
                  activeOpacity={0.8}
                  onPress={() => router.push('/workout-session')}
                >
                  <View
                    style={[
                      styles.workoutCardImage,
                      { backgroundColor: workout.color },
                    ]}
                  >
                    {workout.initials ? (
                      <Text style={styles.workoutInitials}>{workout.initials}</Text>
                    ) : (
                      <MaterialCommunityIcons
                        name="dumbbell"
                        size={36}
                        color="rgba(255,255,255,0.3)"
                      />
                    )}
                    <LinearGradient
                      colors={['transparent', 'rgba(0,0,0,0.6)']}
                      style={styles.workoutCardGradient}
                    />
                  </View>
                  <Text style={styles.workoutCardTitle} numberOfLines={2}>
                    {workout.title}
                  </Text>
                  <Text style={styles.workoutCardSubtitle} numberOfLines={1}>
                    {workout.subtitle}
                  </Text>
                </TouchableOpacity>
              ))}
            </Reanimated.ScrollView>

            {/* Find Plans */}
            <Reanimated.View entering={FadeInDown.delay(500).duration(400)}>
              <TouchableOpacity style={styles.actionCard} activeOpacity={0.85}>
                <View style={styles.actionIconWrap}>
                  <MaterialCommunityIcons
                    name="magnify"
                    size={24}
                    color={colors.text}
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.actionTitle}>Find Plans</Text>
                  <Text style={styles.actionSubtitle}>Browse our curated workout plans</Text>
                </View>
              </TouchableOpacity>
            </Reanimated.View>

            {/* Create Plan */}
            <Reanimated.View entering={FadeInDown.delay(600).duration(400)}>
              <TouchableOpacity style={styles.actionCard} activeOpacity={0.85}>
                <View style={styles.actionIconWrap}>
                  <MaterialCommunityIcons
                    name="plus"
                    size={24}
                    color={colors.text}
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.actionTitle}>Create Plan</Text>
                  <Text style={styles.actionSubtitle}>Design your own workout plan</Text>
                </View>
              </TouchableOpacity>
            </Reanimated.View>

            {/* AI Tracking */}
            <Reanimated.View entering={FadeInDown.delay(700).duration(400)}>
              <TouchableOpacity style={styles.aiCard} activeOpacity={0.85}>
                <View style={styles.aiGlow} />
                <View style={styles.aiCardContent}>
                  <View style={styles.aiIconWrap}>
                    <MaterialCommunityIcons
                      name="robot-outline"
                      size={26}
                      color={colors.primary}
                    />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.aiCardTitle}>Suivi IA en temps réel</Text>
                    <Text style={styles.aiCardSubtitle}>
                      Activez la caméra pour le pose tracking
                    </Text>
                  </View>
                  <MaterialCommunityIcons
                    name="chevron-right"
                    size={22}
                    color={colors.primary}
                  />
                </View>
              </TouchableOpacity>
            </Reanimated.View>
          </>
        ) : (
          /* Library Tab */
          <View style={styles.libraryContainer}>
            <Reanimated.View entering={FadeInDown.delay(200).duration(400)}>
              <TouchableOpacity
                style={styles.libraryCard}
                activeOpacity={0.8}
                onPress={() => router.push('/exercise-library')}
              >
                <View style={styles.libraryIconWrap}>
                  <MaterialCommunityIcons
                    name="dumbbell"
                    size={28}
                    color={colors.primary}
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.libraryTitle}>Bibliothèque d'exercices</Text>
                  <Text style={styles.librarySubtitle}>
                    Explorez des centaines d'exercices
                  </Text>
                </View>
                <MaterialCommunityIcons
                  name="arrow-right"
                  size={20}
                  color={colors.primary}
                />
              </TouchableOpacity>
            </Reanimated.View>

            <Reanimated.View entering={FadeInDown.delay(300).duration(400)}>
              <TouchableOpacity style={styles.libraryCard} activeOpacity={0.8}>
                <View style={[styles.libraryIconWrap, { backgroundColor: 'rgba(100,100,255,0.1)' }]}>
                  <MaterialCommunityIcons
                    name="heart-outline"
                    size={28}
                    color="#6B6BFF"
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.libraryTitle}>Favoris</Text>
                  <Text style={styles.librarySubtitle}>Vos exercices favoris</Text>
                </View>
                <MaterialCommunityIcons
                  name="arrow-right"
                  size={20}
                  color={colors.textMuted}
                />
              </TouchableOpacity>
            </Reanimated.View>

            <Reanimated.View entering={FadeInDown.delay(400).duration(400)}>
              <TouchableOpacity style={styles.libraryCard} activeOpacity={0.8}>
                <View style={[styles.libraryIconWrap, { backgroundColor: 'rgba(255,165,0,0.1)' }]}>
                  <MaterialCommunityIcons
                    name="history"
                    size={28}
                    color="#FFA500"
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.libraryTitle}>Historique</Text>
                  <Text style={styles.librarySubtitle}>Vos séances passées</Text>
                </View>
                <MaterialCommunityIcons
                  name="arrow-right"
                  size={20}
                  color={colors.textMuted}
                />
              </TouchableOpacity>
            </Reanimated.View>
          </View>
        )}
      </ScrollView>

      {/* Floating Start New Workout Button */}
      <Reanimated.View entering={FadeInDown.delay(800).springify()} style={styles.floatingButtonContainer}>
        <TouchableOpacity
          style={styles.floatingButton}
          activeOpacity={0.9}
          onPress={() => router.push('/workout-session')}
        >
          <MaterialCommunityIcons name="play" size={18} color={colors.background} />
          <Text style={styles.floatingButtonText}>Start new workout</Text>
        </TouchableOpacity>
      </Reanimated.View>
    </SafeAreaView>
  );
}

function makeStyles(colors: ReturnType<typeof useTheme>['colors']) {
  return StyleSheet.create({
    root: {
      flex: 1,
      backgroundColor: colors.background,
    },

    /* Tabs */
    tabContainer: {
      paddingHorizontal: 20,
      paddingTop: 8,
    },
    tabRow: {
      flexDirection: 'row',
    },
    tabItem: {
      flex: 1,
      paddingVertical: 12,
      alignItems: 'flex-start',
    },
    tabText: {
      fontSize: 16,
      fontWeight: '500',
      color: colors.textMuted,
    },
    tabTextActive: {
      color: colors.text,
      fontWeight: '700',
    },
    tabUnderlineTrack: {
      height: 2,
      backgroundColor: colors.border,
      borderRadius: 2,
      position: 'relative',
    },
    tabUnderline: {
      position: 'absolute',
      width: '50%',
      height: 2,
      backgroundColor: colors.text,
      borderRadius: 2,
    },

    /* Start New Card */
    startNewCard: {
      marginHorizontal: 16,
      marginTop: 20,
      backgroundColor: colors.card,
      borderRadius: 16,
      borderWidth: 1,
      borderColor: colors.border,
      flexDirection: 'row',
      alignItems: 'center',
      padding: 20,
      gap: 16,
    },
    startNewIconWrap: {
      width: 44,
      height: 44,
      borderRadius: 12,
      backgroundColor: colors.backgroundSecondary,
      justifyContent: 'center',
      alignItems: 'center',
    },
    startNewTitle: {
      fontSize: 16,
      fontWeight: '700',
      color: colors.text,
    },
    startNewSubtitle: {
      fontSize: 13,
      color: colors.textMuted,
      marginTop: 2,
    },

    /* Suggested */
    sectionLabel: {
      fontSize: 18,
      fontWeight: '700',
      color: colors.text,
      paddingHorizontal: 16,
      marginTop: 28,
      marginBottom: 14,
    },
    suggestedList: {
      paddingHorizontal: 16,
      gap: 12,
    },
    workoutCard: {
      width: 150,
      marginRight: 4,
    },
    workoutCardImage: {
      width: 150,
      height: 150,
      borderRadius: 16,
      justifyContent: 'center',
      alignItems: 'center',
      overflow: 'hidden',
      marginBottom: 8,
    },
    workoutCardGradient: {
      position: 'absolute',
      bottom: 0,
      left: 0,
      right: 0,
      height: 60,
    },
    workoutInitials: {
      fontSize: 32,
      fontWeight: '800',
      color: 'rgba(255,255,255,0.9)',
    },
    workoutCardTitle: {
      fontSize: 13,
      fontWeight: '600',
      color: colors.text,
      lineHeight: 18,
    },
    workoutCardSubtitle: {
      fontSize: 12,
      color: colors.textMuted,
      marginTop: 2,
    },

    /* Action Cards */
    actionCard: {
      marginHorizontal: 16,
      marginTop: 12,
      backgroundColor: colors.card,
      borderRadius: 16,
      borderWidth: 1,
      borderColor: colors.border,
      flexDirection: 'row',
      alignItems: 'center',
      padding: 20,
      gap: 16,
    },
    actionIconWrap: {
      width: 44,
      height: 44,
      borderRadius: 12,
      backgroundColor: colors.backgroundSecondary,
      justifyContent: 'center',
      alignItems: 'center',
    },
    actionTitle: {
      fontSize: 16,
      fontWeight: '700',
      color: colors.text,
    },
    actionSubtitle: {
      fontSize: 12,
      color: colors.textMuted,
      marginTop: 2,
    },

    /* AI Card */
    aiCard: {
      marginHorizontal: 16,
      marginTop: 12,
      borderRadius: 16,
      backgroundColor: colors.backgroundSecondary,
      borderWidth: 1,
      borderColor: colors.primary,
      overflow: 'hidden',
    },
    aiGlow: {
      position: 'absolute',
      top: -30,
      left: -30,
      width: 120,
      height: 120,
      borderRadius: 60,
      backgroundColor: 'rgba(0, 255, 136, 0.1)',
    },
    aiCardContent: {
      flexDirection: 'row',
      alignItems: 'center',
      padding: 18,
      gap: 14,
    },
    aiIconWrap: {
      width: 48,
      height: 48,
      borderRadius: 14,
      backgroundColor: 'rgba(0, 255, 136, 0.12)',
      justifyContent: 'center',
      alignItems: 'center',
    },
    aiCardTitle: {
      fontSize: 15,
      fontWeight: '700',
      color: colors.text,
    },
    aiCardSubtitle: {
      fontSize: 12,
      color: colors.textMuted,
      marginTop: 2,
    },

    /* Library Tab */
    libraryContainer: {
      paddingHorizontal: 16,
      marginTop: 20,
      gap: 12,
    },
    libraryCard: {
      backgroundColor: colors.card,
      borderRadius: 16,
      borderWidth: 1,
      borderColor: colors.border,
      flexDirection: 'row',
      alignItems: 'center',
      padding: 18,
      gap: 16,
    },
    libraryIconWrap: {
      width: 50,
      height: 50,
      borderRadius: 14,
      backgroundColor: 'rgba(0, 255, 136, 0.08)',
      justifyContent: 'center',
      alignItems: 'center',
    },
    libraryTitle: {
      fontSize: 15,
      fontWeight: '700',
      color: colors.text,
    },
    librarySubtitle: {
      fontSize: 12,
      color: colors.textMuted,
      marginTop: 2,
    },

    /* Floating Button */
    floatingButtonContainer: {
      position: 'absolute',
      bottom: 24,
      right: 20,
      left: 20,
    },
    floatingButton: {
      backgroundColor: colors.primary,
      borderRadius: 30,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: 16,
      gap: 10,
      shadowColor: colors.primary,
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.45,
      shadowRadius: 16,
      elevation: 10,
    },
    floatingButtonText: {
      color: colors.background,
      fontSize: 16,
      fontWeight: '800',
      letterSpacing: 0.3,
    },
  });
}
