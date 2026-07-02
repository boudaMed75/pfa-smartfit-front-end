import React, { useState, useRef } from 'react';
import {
  StyleSheet,
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Animated,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons, Ionicons } from '@expo/vector-icons';
import { Fonts } from '@/constants/theme';
import { useRouter } from 'expo-router';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '@/context/theme';
import { useTranslation } from 'react-i18next';
import Reanimated, { FadeInDown } from 'react-native-reanimated';

const { width } = Dimensions.get('window');

const SUGGESTED_WORKOUTS = [
  {
    id: '1',
    title: 'Morning Workout',
    subtitle: 'Favorites',
    color: '#FF6B6B',
    initials: 'Mw',
    exercises: 5,
    duration: '30 min',
    image: 'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?auto=format&fit=crop&q=80&w=2070',
  },
  {
    id: '2',
    title: '[LOWER] DAY 2',
    subtitle: 'Calisthenics workout',
    color: '#44AAFF',
    initials: 'Lw',
    exercises: 8,
    duration: '45 min',
    image: 'https://images.unsplash.com/photo-1541534741688-6078c6bfb5c5?auto=format&fit=crop&q=80&w=2069',
  },
  {
    id: '3',
    title: '[FULL] DAY 3',
    subtitle: 'Total Body',
    color: '#FFD700',
    initials: 'Fw',
    exercises: 10,
    duration: '60 min',
    image: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&q=80&w=2070',
  },
];

const TABS = ['tabs.workout.workoutNow', 'tabs.workout.library'];

export default function WorkoutScreen() {
  const { t } = useTranslation();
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
    <View style={styles.container}>
      <View style={styles.bgDecor}>
        <View style={styles.circle1} />
      </View>

      <SafeAreaView style={styles.safeArea} edges={['top']}>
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
                <Text style={[styles.tabText, activeTab === index && styles.tabTextActive]}>
                  {t(tab)}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
          <View style={styles.tabUnderlineTrack}>
            <Animated.View style={[styles.tabUnderline, { left: underlineLeft }]} />
          </View>
        </Reanimated.View>

        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
          {activeTab === 0 ? (
            <>
              {/* Start New Workout Card */}
              <Reanimated.View entering={FadeInDown.delay(200).duration(400)}>
                <TouchableOpacity
                  style={[styles.startNewCard, { backgroundColor: colors.backgroundSecondary, borderColor: colors.border }]}
                  activeOpacity={0.85}
onPress={() => router.push('/workout/workout-session')}
                  >
                    <View style={styles.startNewIconWrap}>
                      <MaterialCommunityIcons name="play-circle-outline" size={28} color={colors.primary} />
                    </View>
                    <View>
                      <Text style={[styles.startNewTitle, { color: colors.text }]}>{t('tabs.workout.startNew')}</Text>
                      <Text style={styles.startNewSubtitle}>{t('tabs.workout.logWithoutPlan')}</Text>
                    </View>
                    <View style={{ flex: 1, alignItems: 'flex-end' }}>
                      <Ionicons name="arrow-forward" size={20} color={colors.textMuted} />
                    </View>
                  </TouchableOpacity>
                </Reanimated.View>

              {/* Suggested Workouts */}
              <Reanimated.Text entering={FadeInDown.delay(300).duration(400)} style={[styles.sectionLabel, { color: colors.text }]}>
                {t('tabs.workout.suggested')}
              </Reanimated.Text>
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
                    onPress={() => router.push('/workout/workout-session')}
                  >
                    <View style={[styles.workoutCardImage, { backgroundColor: workout.color + '40', overflow: 'hidden' }]}>
                      {workout.image ? (
                        <Image source={{ uri: workout.image }} style={{ width: '100%', height: '100%' }} contentFit="cover" />
                      ) : (
                        <Text style={[styles.workoutInitials, { color: workout.color }]}>{workout.initials}</Text>
                      )}
                    </View>
                    <Text style={[styles.workoutCardTitle, { color: colors.text }]} numberOfLines={2}>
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
                <TouchableOpacity style={[styles.actionCard, { backgroundColor: colors.backgroundSecondary, borderColor: colors.border }]} activeOpacity={0.85}>
                  <View style={styles.actionIconWrap}>
                    <MaterialCommunityIcons name="magnify" size={24} color={colors.text} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.actionTitle, { color: colors.text }]}>{t('tabs.workout.findPlans')}</Text>
                    <Text style={styles.actionSubtitle}>{t('tabs.workout.browsePlans')}</Text>
                  </View>
                  <Ionicons name="chevron-forward" size={20} color={colors.textMuted} />
                </TouchableOpacity>
              </Reanimated.View>

              {/* Create Plan */}
              <Reanimated.View entering={FadeInDown.delay(600).duration(400)}>
                <TouchableOpacity style={[styles.actionCard, { backgroundColor: colors.backgroundSecondary, borderColor: colors.border }]} activeOpacity={0.85}>
                  <View style={styles.actionIconWrap}>
                    <MaterialCommunityIcons name="plus" size={24} color={colors.text} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.actionTitle, { color: colors.text }]}>{t('tabs.workout.createPlan')}</Text>
                    <Text style={styles.actionSubtitle}>{t('tabs.workout.designPlan')}</Text>
                  </View>
                  <Ionicons name="chevron-forward" size={20} color={colors.textMuted} />
                </TouchableOpacity>
              </Reanimated.View>

              {/* AI Tracking */}
              <Reanimated.View entering={FadeInDown.delay(700).duration(400)}>
                <TouchableOpacity 
                  style={[styles.aiCard, { backgroundColor: colors.backgroundSecondary, borderColor: colors.primary }]} 
                  activeOpacity={0.85}
                  onPress={() => router.push('/workout/posture')}
                >
                  <View style={styles.aiGlow} />
                  <View style={styles.aiCardContent}>
                    <View style={styles.aiIconWrap}>
                      <MaterialCommunityIcons name="robot-outline" size={26} color={colors.primary} />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={[styles.aiCardTitle, { color: colors.text }]}>{t('tabs.workout.aiTracking')}</Text>
                      <Text style={styles.aiCardSubtitle}>{t('tabs.workout.aiSubtitle')}</Text>
                    </View>
                    <MaterialCommunityIcons name="chevron-right" size={22} color={colors.primary} />
                  </View>
                </TouchableOpacity>
              </Reanimated.View>

              {/* Running Tracking */}
              <Reanimated.View entering={FadeInDown.delay(750).duration(400)}>
                <TouchableOpacity 
                  style={[styles.actionCard, { backgroundColor: colors.backgroundSecondary, borderColor: '#F59E0B50' }]} 
                  activeOpacity={0.85}
                  onPress={() => router.push('/workout/running')}
                >
                  <View style={[styles.actionIconWrap, { backgroundColor: '#F59E0B15' }]}>
                    <MaterialCommunityIcons name="run-fast" size={26} color="#F59E0B" />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.actionTitle, { color: colors.text }]}>Outdoor Running</Text>
                    <Text style={styles.actionSubtitle}>Track your runs with GPS</Text>
                  </View>
                  <MaterialCommunityIcons name="chevron-right" size={22} color="#F59E0B" />
                </TouchableOpacity>
              </Reanimated.View>
            </>
          ) : (
            /* Library Tab */
            <View style={styles.libraryContainer}>
              <Reanimated.View entering={FadeInDown.delay(200).duration(400)}>
                <TouchableOpacity
                  style={[styles.libraryCard, { backgroundColor: colors.backgroundSecondary, borderColor: colors.border }]}
                  activeOpacity={0.8}
                  onPress={() => router.push('/workout/exercise-library')}
                >
                  <View style={styles.libraryIconWrap}>
                    <MaterialCommunityIcons name="dumbbell" size={28} color={colors.primary} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.libraryTitle, { color: colors.text }]}>{t('tabs.workout.exerciseLibrary')}</Text>
                    <Text style={styles.librarySubtitle}>{t('tabs.workout.exploreExercises')}</Text>
                  </View>
                  <MaterialCommunityIcons name="arrow-right" size={20} color={colors.primary} />
                </TouchableOpacity>
              </Reanimated.View>

              <Reanimated.View entering={FadeInDown.delay(300).duration(400)}>
                <TouchableOpacity style={[styles.libraryCard, { backgroundColor: colors.backgroundSecondary, borderColor: colors.border }]} activeOpacity={0.8}>
                  <View style={[styles.libraryIconWrap, { backgroundColor: 'rgba(255, 107, 107, 0.1)' }]}>
                    <MaterialCommunityIcons name="heart-outline" size={28} color="#FF6B6B" />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.libraryTitle, { color: colors.text }]}>{t('tabs.workout.favorites')}</Text>
                    <Text style={styles.librarySubtitle}>{t('tabs.workout.favoritesSub')}</Text>
                  </View>
                  <MaterialCommunityIcons name="arrow-right" size={20} color={colors.textMuted} />
                </TouchableOpacity>
              </Reanimated.View>

              <Reanimated.View entering={FadeInDown.delay(400).duration(400)}>
                <TouchableOpacity style={[styles.libraryCard, { backgroundColor: colors.backgroundSecondary, borderColor: colors.border }]} activeOpacity={0.8}>
                  <View style={[styles.libraryIconWrap, { backgroundColor: 'rgba(255, 215, 0, 0.1)' }]}>
                    <MaterialCommunityIcons name="history" size={28} color="#FFD700" />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.libraryTitle, { color: colors.text }]}>{t('tabs.workout.history')}</Text>
                    <Text style={styles.librarySubtitle}>{t('tabs.workout.historySub')}</Text>
                  </View>
                  <MaterialCommunityIcons name="arrow-right" size={20} color={colors.textMuted} />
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
            onPress={() => router.push('/workout/workout-session')}
          >
            <MaterialCommunityIcons name="play" size={20} color={colors.background} />
            <Text style={[styles.floatingButtonText, { color: colors.background }]}>{t('tabs.workout.start')}</Text>
          </TouchableOpacity>
        </Reanimated.View>
      </SafeAreaView>
    </View>
  );
}

function makeStyles(colors: ReturnType<typeof useTheme>['colors']) {
  return StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },
    bgDecor: { ...StyleSheet.absoluteFillObject, zIndex: 0, overflow: 'hidden' },
    circle1: { position: 'absolute', width: 250, height: 250, borderRadius: 125, top: -100, right: -50, backgroundColor: '#00ff8810' },
    safeArea: { flex: 1, zIndex: 1 },

    /* Tabs */
    tabContainer: { paddingHorizontal: 20, paddingTop: 10 },
    tabRow: { flexDirection: 'row' },
    tabItem: { flex: 1, paddingVertical: 12, alignItems: 'flex-start' },
    tabText: { fontSize: 16, fontFamily: Fonts.semiBold, color: colors.textMuted },
    tabTextActive: { color: colors.primary, fontFamily: Fonts.bold },
    tabUnderlineTrack: { height: 2, backgroundColor: colors.border, borderRadius: 2, position: 'relative' },
    tabUnderline: { position: 'absolute', width: '50%', height: 2, backgroundColor: colors.primary, borderRadius: 2 },

    scrollContent: { paddingBottom: 120 },

    /* Start New Card */
    startNewCard: {
      marginHorizontal: 20,
      marginTop: 24,
      borderRadius: 16,
      borderWidth: 1,
      flexDirection: 'row',
      alignItems: 'center',
      padding: 20,
      gap: 16,
    },
    startNewIconWrap: { width: 44, height: 44, borderRadius: 12, backgroundColor: '#00FF8815', justifyContent: 'center', alignItems: 'center' },
    startNewTitle: { fontSize: 16, fontFamily: Fonts.bold },
    startNewSubtitle: { fontSize: 13, fontFamily: Fonts.regular, color: colors.textMuted, marginTop: 2 },

    /* Suggested */
    sectionLabel: { fontSize: 18, fontFamily: Fonts.bold, paddingHorizontal: 20, marginTop: 32, marginBottom: 16 },
    suggestedList: { paddingHorizontal: 20, gap: 14 },
    workoutCard: { width: 140, marginRight: 6 },
    workoutCardImage: { width: 140, height: 140, borderRadius: 16, justifyContent: 'center', alignItems: 'center', marginBottom: 12 },
    workoutInitials: { fontSize: 36, fontFamily: Fonts.bold },
    workoutCardTitle: { fontSize: 14, fontFamily: Fonts.bold, marginBottom: 4 },
    workoutCardSubtitle: { fontSize: 12, fontFamily: Fonts.regular, color: colors.textMuted },

    /* Action Cards */
    actionCard: { marginHorizontal: 20, marginTop: 12, borderRadius: 16, borderWidth: 1, flexDirection: 'row', alignItems: 'center', padding: 20, gap: 16 },
    actionIconWrap: { width: 44, height: 44, borderRadius: 12, backgroundColor: 'rgba(255,255,255,0.05)', justifyContent: 'center', alignItems: 'center' },
    actionTitle: { fontSize: 16, fontFamily: Fonts.bold },
    actionSubtitle: { fontSize: 13, fontFamily: Fonts.regular, color: colors.textMuted, marginTop: 2 },

    /* AI Card */
    aiCard: { marginHorizontal: 20, marginTop: 12, borderRadius: 16, borderWidth: 1, overflow: 'hidden' },
    aiGlow: { position: 'absolute', top: -30, left: -30, width: 120, height: 120, borderRadius: 60, backgroundColor: '#00FF8810' },
    aiCardContent: { flexDirection: 'row', alignItems: 'center', padding: 20, gap: 16 },
    aiIconWrap: { width: 48, height: 48, borderRadius: 14, backgroundColor: '#00FF8815', justifyContent: 'center', alignItems: 'center' },
    aiCardTitle: { fontSize: 15, fontFamily: Fonts.bold },
    aiCardSubtitle: { fontSize: 12, fontFamily: Fonts.regular, color: colors.textMuted, marginTop: 2 },

    /* Library Tab */
    libraryContainer: { paddingHorizontal: 20, marginTop: 24, gap: 12 },
    libraryCard: { borderRadius: 16, borderWidth: 1, flexDirection: 'row', alignItems: 'center', padding: 20, gap: 16 },
    libraryIconWrap: { width: 50, height: 50, borderRadius: 14, backgroundColor: '#00FF8815', justifyContent: 'center', alignItems: 'center' },
    libraryTitle: { fontSize: 15, fontFamily: Fonts.bold },
    librarySubtitle: { fontSize: 13, fontFamily: Fonts.regular, color: colors.textMuted, marginTop: 2 },

    /* Floating Button */
    floatingButtonContainer: { position: 'absolute', bottom: 24, left: 20, right: 20 },
    floatingButton: { backgroundColor: colors.primary, borderRadius: 16, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 16, gap: 8, shadowColor: colors.primary, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.4, shadowRadius: 12, elevation: 8 },
    floatingButtonText: { fontSize: 16, fontFamily: Fonts.bold },
  });
}
