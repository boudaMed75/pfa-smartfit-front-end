import { activityService } from '@/api-service/sportif/activity-service/activityService';
import { analyticsService } from '@/api-service/sportif/analytics-service/analyticsService';
import { Fonts } from '@/constants/theme';
import { useTheme } from '@/context/theme';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
  Dimensions,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  Animated,
} from 'react-native';
import ActivityChart from './ActivityChart';
import StreakCalendar from './StreakCalendar';
import { useTranslation } from 'react-i18next';

const { width } = Dimensions.get('window');

const WORKOUT_HISTORY = [
  { id: '1', title: '[UPPER] DAY 1 - UPPER BODY', date: 'Yesterday at 04:15 PM', duration: '45 min', volume: '1,250 kg', records: 7 },
  { id: '2', title: '[LOWER] DAY 2 - LEGS', date: '2 days ago', duration: '52 min', volume: '2,800 kg', records: 3 },
  { id: '3', title: '[PULL] DAY 3 - BACK & BICEPS', date: '4 days ago', duration: '48 min', volume: '1,100 kg', records: 5 },
];

export const ActivityOverview = () => {
  const { colors, resolvedTheme } = useTheme();
  const { t } = useTranslation();
  const router = useRouter();
  const styles = makeStyles(colors);
  const isDark = resolvedTheme === 'dark';

  const [workoutsData, setWorkoutsData] = useState<number[]>(Array(12).fill(0));
  const [volumeData, setVolumeData] = useState<number[]>(Array(12).fill(0));
  const [weekRanges, setWeekRanges] = useState<{ start: Date; end: Date }[]>([]);
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [totalWorkouts, setTotalWorkouts] = useState(0);
  const [totalVolume, setTotalVolume] = useState(0);
  const [dateRangeStr, setDateRangeStr] = useState('');
  const [activeCard, setActiveCard] = useState<'workouts' | 'volume'>('workouts');
  const [workoutDaysInMonth, setWorkoutDaysInMonth] = useState<number[]>([]);

  const fadeAnim = useState(new Animated.Value(0))[0];

  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 600,
      useNativeDriver: true,
    }).start();
  }, []);

  useEffect(() => {
    const fetchActivities = async () => {
      try {
        // Use rich mock data for design quality
        const mockWorkoutsData = [3, 4, 2, 5, 4, 3, 5, 4, 6, 5, 4, 5];
        const mockVolumeData = [4500, 5200, 3100, 6800, 5900, 4200, 7100, 5800, 8500, 7200, 6100, 7500];
        
        const now = new Date();
        const mockWeekRanges = Array.from({ length: 12 }).map((_, i) => {
          const end = new Date(now);
          end.setDate(now.getDate() - (11 - i) * 7);
          const start = new Date(end);
          start.setDate(end.getDate() - 6);
          return { start, end };
        });

        // Generate some realistic mock workout days for the current month
        const mockWorkoutDays = [2, 4, 6, 9, 11, 14, 16, 18, 21, 23, 25, 28, 30].filter(d => d <= new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate());

        setWorkoutsData(mockWorkoutsData);
        setVolumeData(mockVolumeData);
        setWeekRanges(mockWeekRanges);
        setTotalWorkouts(50);
        setTotalVolume(71900);
        setWorkoutDaysInMonth(mockWorkoutDays);

        const formatOptions: Intl.DateTimeFormatOptions = { month: 'short', day: 'numeric', year: 'numeric' };
        const firstDate = mockWeekRanges[0].start;
        const lastDate = mockWeekRanges[mockWeekRanges.length - 1].end;
        setDateRangeStr(`${firstDate.toLocaleDateString('en-US', formatOptions)} – ${lastDate.toLocaleDateString('en-US', formatOptions)}`);
      } catch (err) {
        console.error('Failed to fetch activities for chart', err);
      }
    };
    fetchActivities();
  }, []);

  // Build X-axis month labels
  const getXLabels = () =>
    weekRanges.map(r => {
      if (!r) return '';
      const dayOfMonth = r.start.getDate();
      return dayOfMonth <= 7
        ? r.start.toLocaleDateString('en-US', { month: 'short' }).toUpperCase()
        : '';
    });

  // Derived display values
  const displayDate = (() => {
    if (selectedIndex !== null && weekRanges[selectedIndex]) {
      const { start, end } = weekRanges[selectedIndex];
      const fmt: Intl.DateTimeFormatOptions = { month: 'short', day: 'numeric', year: 'numeric' };
      return `${start.toLocaleDateString('en-US', fmt)} – ${end.toLocaleDateString('en-US', fmt)}`;
    }
    return dateRangeStr;
  })();

  const displayWorkouts = selectedIndex !== null ? (workoutsData[selectedIndex] ?? 0) : totalWorkouts;
  const displayVolume = selectedIndex !== null ? (volumeData[selectedIndex] ?? 0) : totalVolume;
  const isWeekSelected = selectedIndex !== null;
  const xLabels = getXLabels();

  // Streak count (weeks with at least 1 workout in last 12 weeks)
  const streakWeeks = workoutsData.filter(v => v > 0).length;

  return (
    <ScrollView
      showsVerticalScrollIndicator={false}
      contentContainerStyle={styles.scrollContent}
    >
      <Animated.View style={{ opacity: fadeAnim }}>

        {/* ── Chart Cards Section ── */}
        <View style={styles.chartSection}>
          {/* Card selector tabs */}
          <View style={styles.cardTabs}>
            <TouchableOpacity
              style={[styles.cardTab, activeCard === 'workouts' && styles.cardTabActive]}
              onPress={() => setActiveCard('workouts')}
            >
              <MaterialCommunityIcons
                name="dumbbell"
                size={14}
                color={activeCard === 'workouts' ? colors.background : colors.textMuted}
              />
              <Text style={[styles.cardTabText, activeCard === 'workouts' && styles.cardTabTextActive]}>
                {t('tabs.activity.overviewTab.workouts')}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.cardTab, activeCard === 'volume' && styles.cardTabActive]}
              onPress={() => setActiveCard('volume')}
            >
              <MaterialCommunityIcons
                name="weight-kilogram"
                size={14}
                color={activeCard === 'volume' ? colors.background : colors.textMuted}
              />
              <Text style={[styles.cardTabText, activeCard === 'volume' && styles.cardTabTextActive]}>
                {t('tabs.activity.overviewTab.volume')}
              </Text>
            </TouchableOpacity>
          </View>

          {/* Stats row */}
          <View style={[styles.chartCard, { backgroundColor: colors.card, borderColor: isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.05)' }]}>
            {/* Accent glow */}
            <View style={[styles.chartCardGlow, { backgroundColor: activeCard === 'workouts' ? colors.primary : colors.blue }]} />

            <Text style={[styles.chartDateLabel, { color: colors.textMuted }]}>{displayDate || t('tabs.activity.overviewTab.last12Weeks')}</Text>

            <View style={styles.chartStatsRow}>
              <View style={styles.chartStat}>
                <Text style={[styles.chartStatValue, { color: colors.text }]}>
                  {activeCard === 'workouts' ? displayWorkouts : (displayVolume >= 1000 ? `${(displayVolume / 1000).toFixed(1)}k` : displayVolume)}
                </Text>
                <Text style={[styles.chartStatLabel, { color: colors.textMuted }]}>
                  {activeCard === 'workouts'
                    ? `${t('tabs.activity.overviewTab.workouts')}${isWeekSelected ? ` ${t('tabs.activity.overviewTab.thisWeek')}` : ` ${t('tabs.activity.overviewTab.total')}`}`
                    : `kg ${isWeekSelected ? t('tabs.activity.overviewTab.thisWeek') : t('tabs.activity.overviewTab.total')}`}
                </Text>
              </View>
              {activeCard === 'workouts' ? (
                <View style={styles.chartStat}>
                  <Text style={[styles.chartStatValue, { color: colors.text }]}>
                    {displayVolume >= 1000 ? `${(displayVolume / 1000).toFixed(1)}k` : displayVolume}
                  </Text>
                  <Text style={[styles.chartStatLabel, { color: colors.textMuted }]}>
                    kg {isWeekSelected ? t('tabs.activity.overviewTab.thisWeek') : t('tabs.activity.overviewTab.volume')}
                  </Text>
                </View>
              ) : (
                <View style={styles.chartStat}>
                  <Text style={[styles.chartStatValue, { color: colors.text }]}>{displayWorkouts}</Text>
                  <Text style={[styles.chartStatLabel, { color: colors.textMuted }]}>
                    {t('tabs.activity.overviewTab.workouts')}{isWeekSelected ? ` ${t('tabs.activity.overviewTab.thisWeek')}` : ''}
                  </Text>
                </View>
              )}
            </View>

            {/* Native Chart */}
            <ActivityChart
              data={activeCard === 'workouts' ? workoutsData : volumeData}
              labels={xLabels}
              color={activeCard === 'workouts' ? colors.primary : colors.blue}
              accentColor={activeCard === 'workouts' ? '#00FF88' : '#90CAF9'}
              label={activeCard === 'workouts' ? t('tabs.activity.overviewTab.workouts') : `${t('tabs.activity.overviewTab.volume')} (kg)`}
              unit={activeCard === 'volume' ? 'kg' : ''}
              isDark={isDark}
              textColor={colors.text}
              mutedColor={colors.textMuted}
            />

            <Text style={[styles.chartHint, { color: colors.textMuted }]}>
              {t('tabs.activity.overviewTab.chartHint')}
            </Text>
          </View>
        </View>

        <View style={[styles.sectionDivider, { backgroundColor: colors.sectionDivider }]} />

        {/* ── Streak & Calendar Section ── */}
        <View style={styles.calendarSection}>
          <View style={styles.sectionHeader}>
            <View>
              <Text style={[styles.sectionTitle, { color: colors.text }]}>
                {new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
              </Text>
              <Text style={[styles.sectionSubtitle, { color: colors.textMuted }]}>{t('tabs.activity.overviewTab.yourCalendar')}</Text>
            </View>
            <TouchableOpacity style={[styles.shareBtn, { borderColor: colors.border }]}>
              <Ionicons name="share-social-outline" size={16} color={colors.text} />
              <Text style={[styles.shareBtnText, { color: colors.text }]}>{t('tabs.activity.overviewTab.share')}</Text>
            </TouchableOpacity>
          </View>

          {/* Native Streak Calendar */}
          <StreakCalendar
            workoutDays={workoutDaysInMonth}
            totalWorkouts={totalWorkouts}
            currentStreak={streakWeeks}
            isDark={isDark}
            primaryColor={colors.primary}
            textColor={colors.text}
            mutedColor={colors.textMuted}
          />
        </View>

        <View style={[styles.sectionDivider, { backgroundColor: colors.sectionDivider }]} />

        {/* ── Goal Section ── */}
        <View style={styles.goalSection}>
          <View>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>{t('tabs.activity.overviewTab.goals')}</Text>
            <Text style={[styles.sectionSubtitle, { color: colors.textMuted }]}>{t('tabs.activity.overviewTab.trackProgress')}</Text>
          </View>
          <TouchableOpacity style={[styles.addGoalBtn, { backgroundColor: colors.primary }]}>
            <Ionicons name="add" size={16} color={isDark ? '#000' : '#000'} />
            <Text style={[styles.addGoalText, { color: isDark ? '#000' : '#000' }]}>{t('tabs.activity.overviewTab.addGoal')}</Text>
          </TouchableOpacity>
        </View>

        {/* Active Goal Card */}
        <View style={styles.goalCardSection}>
          <View style={[styles.activeGoalCard, { backgroundColor: colors.card, borderColor: isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.05)' }]}>
            <View style={styles.goalCardLeft}>
              <View style={[styles.goalIconCircle, { backgroundColor: colors.backgroundSecondary }]}>
                <MaterialCommunityIcons name="dumbbell" size={20} color={colors.primary} />
                <View style={[styles.goalRing, { borderColor: colors.primary }]} />
              </View>
              <View style={styles.goalCardInfo}>
                <Text style={[styles.goalCardTitle, { color: colors.text }]}>1 Workout per week</Text>
                <Text style={[styles.goalCardProgress, { color: colors.textMuted }]}>0 / 1 completed</Text>
                <View style={[styles.progressBarBg, { backgroundColor: colors.backgroundSecondary }]}>
                  <View style={[styles.progressBarFill, { backgroundColor: colors.primary, width: '0%' }]} />
                </View>
              </View>
            </View>
            <TouchableOpacity style={[styles.setGoalButton, { backgroundColor: colors.blue }]}>
              <Text style={styles.setGoalText}>{t('tabs.activity.overviewTab.edit')}</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={[styles.sectionDivider, { backgroundColor: colors.sectionDivider }]} />

        {/* ── This Week – Muscles ── */}
        <View style={styles.muscleSection}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>{t('tabs.activity.overviewTab.sectionThisWeek')}</Text>
          <Text style={[styles.sectionSubtitle, { color: colors.textMuted }]}>{t('tabs.activity.overviewTab.musclesTrained')}</Text>

          <View style={styles.bodyImagesContainer}>
            <View style={[styles.bodyImageWrapper, { backgroundColor: colors.card }]}>
              <Image
                source={{ uri: 'https://my.lyfta.app/icons/muscles/ic_chip_chest_b.svg' }}
                style={styles.bodyImage}
                contentFit="contain"
              />
              <Text style={[styles.muscleLabel, { color: colors.textMuted }]}>{t('tabs.activity.overviewTab.front')}</Text>
            </View>
            <View style={[styles.bodyImageWrapper, { backgroundColor: colors.card }]}>
              <Image
                source={{ uri: 'https://my.lyfta.app/icons/muscles/ic_chip_back_b.svg' }}
                style={styles.bodyImage}
                contentFit="contain"
              />
              <Text style={[styles.muscleLabel, { color: colors.textMuted }]}>{t('tabs.activity.overviewTab.back')}</Text>
            </View>
          </View>
        </View>

        <View style={[styles.sectionDivider, { backgroundColor: colors.sectionDivider }]} />

        {/* ── Workout Log ── */}
        <View style={styles.workoutLogSection}>
          <View style={styles.sectionHeader}>
            <View>
              <Text style={[styles.sectionTitle, { color: colors.text }]}>{t('tabs.activity.overviewTab.workoutLog')}</Text>
              <Text style={[styles.sectionSubtitle, { color: colors.textMuted }]}>{t('tabs.activity.overviewTab.recentSessions')}</Text>
            </View>
            <TouchableOpacity onPress={() => router.push('/tracking/history')}>
              <Text style={[styles.seeAllText, { color: colors.blue }]}>{t('tabs.activity.overviewTab.seeAll')}</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.historyList}>
            {WORKOUT_HISTORY.map((item, index) => (
              <TouchableOpacity
                key={item.id}
                style={[styles.historyCard, { backgroundColor: colors.card, borderColor: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)' }]}
                onPress={() => router.push('/workout/workout-detail')}
                activeOpacity={0.75}
              >
                {/* Left accent bar */}
                <View style={[styles.historyAccent, { backgroundColor: index === 0 ? colors.primary : index === 1 ? colors.blue : '#FF6B6B' }]} />

                <View style={styles.historyContent}>
                  <View style={styles.historyHeader}>
                    <View style={[styles.historyIconBox, { backgroundColor: index === 0 ? colors.primary + '22' : index === 1 ? colors.blue + '22' : '#FF6B6B22' }]}>
                      <MaterialCommunityIcons
                        name="dumbbell"
                        size={18}
                        color={index === 0 ? colors.primary : index === 1 ? colors.blue : '#FF6B6B'}
                      />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={[styles.historyTitle, { color: colors.text }]} numberOfLines={1}>{item.title}</Text>
                      <Text style={[styles.historyDate, { color: colors.textMuted }]}>{item.date}</Text>
                    </View>
                    <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
                  </View>

                  <View style={styles.historyStats}>
                    <View style={styles.historyStat}>
                      <Ionicons name="time-outline" size={13} color={colors.textMuted} />
                      <Text style={[styles.historyStatText, { color: colors.text }]}>{item.duration}</Text>
                    </View>
                    <View style={styles.historyStat}>
                      <MaterialCommunityIcons name="weight-kilogram" size={13} color={colors.textMuted} />
                      <Text style={[styles.historyStatText, { color: colors.text }]}>{item.volume}</Text>
                    </View>
                    <View style={styles.historyStat}>
                      <MaterialCommunityIcons name="medal" size={13} color="#FFD700" />
                      <Text style={[styles.historyStatText, { color: colors.text }]}>{item.records} PRs</Text>
                    </View>
                  </View>
                </View>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View style={[styles.sectionDivider, { backgroundColor: colors.sectionDivider }]} />

        {/* ── Personal Records ── */}
        <View style={styles.personalRecordsSection}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>{t('tabs.activity.overviewTab.personalRecords')}</Text>
          <Text style={[styles.sectionSubtitle, { color: colors.textMuted }]}>{t('tabs.activity.overviewTab.yourBestLifts')}</Text>

          <View style={styles.recordsList}>
            {[
              { name: 'Bench Press', uri: 'https://wger.de/media/exercise-images/88/Bench-press-1.png', pr: '100 kg', color: colors.primary },
              { name: 'Squat', uri: 'https://wger.de/media/exercise-images/111/Squat-1.png', pr: '140 kg', color: colors.blue },
              { name: 'Deadlift', uri: 'https://wger.de/media/exercise-images/105/Deadlift-1.png', pr: '160 kg', color: '#FF6B6B' },
            ].map((record, i) => (
              <TouchableOpacity
                key={record.name}
                style={[styles.recordCard, { backgroundColor: colors.card, borderColor: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)' }]}
                activeOpacity={0.75}
              >
                <View style={[styles.recordImageBox, { backgroundColor: colors.backgroundSecondary }]}>
                  <Image source={{ uri: record.uri }} style={styles.recordImage} contentFit="contain" />
                </View>
                <View style={styles.recordInfo}>
                  <Text style={[styles.recordName, { color: colors.text }]}>{record.name}</Text>
                  <Text style={[styles.recordSub, { color: colors.textMuted }]}>{t('tabs.activity.overviewTab.oneRepMax')}</Text>
                </View>
                <View style={[styles.recordBadge, { backgroundColor: record.color + '22', borderColor: record.color + '44' }]}>
                  <Text style={[styles.recordPR, { color: record.color }]}>{record.pr}</Text>
                </View>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View style={{ height: 30 }} />
      </Animated.View>
    </ScrollView>
  );
};

const makeStyles = (colors: any) =>
  StyleSheet.create({
    scrollContent: { paddingBottom: 20 },

    // ── Chart Section ──
    chartSection: { paddingHorizontal: 20, paddingTop: 20, paddingBottom: 10 },
    cardTabs: {
      flexDirection: 'row',
      gap: 8,
      marginBottom: 14,
    },
    cardTab: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      paddingHorizontal: 14,
      paddingVertical: 8,
      borderRadius: 20,
      backgroundColor: colors.backgroundSecondary,
      borderWidth: 1,
      borderColor: colors.border,
    },
    cardTabActive: {
      backgroundColor: colors.text,
      borderColor: 'transparent',
    },
    cardTabText: {
      fontSize: 13,
      fontFamily: Fonts.semiBold,
      color: colors.textMuted,
    },
    cardTabTextActive: {
      color: colors.background,
    },
    chartCard: {
      borderRadius: 20,
      borderWidth: 1,
      padding: 18,
      paddingBottom: 10,
      overflow: 'hidden',
      gap: 10,
    },
    chartCardGlow: {
      position: 'absolute',
      top: -40,
      right: -40,
      width: 120,
      height: 120,
      borderRadius: 60,
      opacity: 0.08,
    },
    chartDateLabel: {
      fontFamily: Fonts.regular,
      fontSize: 12,
    },
    chartStatsRow: {
      flexDirection: 'row',
      gap: 32,
    },
    chartStat: {},
    chartStatValue: {
      fontFamily: Fonts.bold,
      fontSize: 26,
      lineHeight: 30,
    },
    chartStatLabel: {
      fontFamily: Fonts.regular,
      fontSize: 12,
      marginTop: 2,
    },
    chartHint: {
      fontFamily: Fonts.regular,
      fontSize: 11,
      textAlign: 'center',
      paddingBottom: 2,
    },

    sectionDivider: { height: 1, marginVertical: 20 },

    // ── Calendar ──
    calendarSection: { paddingHorizontal: 20 },
    sectionHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'flex-start',
      marginBottom: 16,
    },
    sectionTitle: {
      fontFamily: Fonts.bold,
      fontSize: 22,
      marginBottom: 2,
    },
    sectionSubtitle: {
      fontFamily: Fonts.regular,
      fontSize: 13,
    },
    shareBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      borderWidth: 1,
      borderRadius: 20,
      paddingHorizontal: 14,
      paddingVertical: 7,
    },
    shareBtnText: { fontFamily: Fonts.semiBold, fontSize: 13 },

    // ── Goals ──
    goalSection: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'flex-end',
      paddingHorizontal: 20,
      marginBottom: 12,
    },
    addGoalBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
      paddingHorizontal: 14,
      paddingVertical: 8,
      borderRadius: 20,
    },
    addGoalText: { fontFamily: Fonts.bold, fontSize: 13 },

    goalCardSection: { paddingHorizontal: 20, marginBottom: 4 },
    activeGoalCard: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: 16,
      borderRadius: 18,
      borderWidth: 1,
    },
    goalCardLeft: { flexDirection: 'row', alignItems: 'center', flex: 1, gap: 14 },
    goalIconCircle: {
      width: 48,
      height: 48,
      borderRadius: 24,
      justifyContent: 'center',
      alignItems: 'center',
      position: 'relative',
    },
    goalRing: {
      position: 'absolute',
      top: 0, left: 0, right: 0, bottom: 0,
      borderRadius: 24,
      borderWidth: 2,
      opacity: 0.4,
    },
    goalCardInfo: { flex: 1, gap: 4 },
    goalCardTitle: { fontFamily: Fonts.bold, fontSize: 14 },
    goalCardProgress: { fontFamily: Fonts.regular, fontSize: 12 },
    progressBarBg: { height: 4, borderRadius: 2, marginTop: 2 },
    progressBarFill: { height: 4, borderRadius: 2 },
    setGoalButton: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 16 },
    setGoalText: { color: '#FFFFFF', fontFamily: Fonts.bold, fontSize: 13 },

    // ── Muscles ──
    muscleSection: { paddingHorizontal: 20 },
    bodyImagesContainer: {
      flexDirection: 'row',
      gap: 12,
      height: 220,
      marginTop: 8,
    },
    bodyImageWrapper: {
      flex: 1,
      borderRadius: 18,
      alignItems: 'center',
      justifyContent: 'center',
      paddingBottom: 8,
      overflow: 'hidden',
    },
    bodyImage: { width: '80%', height: '80%' },
    muscleLabel: {
      fontFamily: Fonts.semiBold,
      fontSize: 12,
    },

    // ── Workout Log ──
    workoutLogSection: { paddingHorizontal: 20 },
    seeAllText: { fontFamily: Fonts.semiBold, fontSize: 14 },
    historyList: { gap: 10, marginTop: 4 },
    historyCard: {
      borderRadius: 18,
      borderWidth: 1,
      flexDirection: 'row',
      overflow: 'hidden',
    },
    historyAccent: { width: 4 },
    historyContent: { flex: 1, padding: 14 },
    historyHeader: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 10 },
    historyIconBox: {
      width: 36,
      height: 36,
      borderRadius: 12,
      justifyContent: 'center',
      alignItems: 'center',
    },
    historyTitle: { fontFamily: Fonts.bold, fontSize: 13 },
    historyDate: { fontFamily: Fonts.regular, fontSize: 11, marginTop: 2 },
    historyStats: { flexDirection: 'row', gap: 16 },
    historyStat: { flexDirection: 'row', alignItems: 'center', gap: 4 },
    historyStatText: { fontSize: 12, fontFamily: Fonts.semiBold },

    // ── PRs ──
    personalRecordsSection: { paddingHorizontal: 20 },
    recordsList: { gap: 10, marginTop: 8 },
    recordCard: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 14,
      padding: 14,
      borderRadius: 18,
      borderWidth: 1,
    },
    recordImageBox: {
      width: 52,
      height: 64,
      borderRadius: 12,
      justifyContent: 'center',
      alignItems: 'center',
    },
    recordImage: { width: '90%', height: '90%' },
    recordInfo: { flex: 1 },
    recordName: { fontFamily: Fonts.bold, fontSize: 15 },
    recordSub: { fontFamily: Fonts.regular, fontSize: 12, marginTop: 2 },
    recordBadge: {
      paddingHorizontal: 12,
      paddingVertical: 8,
      borderRadius: 12,
      borderWidth: 1,
      alignItems: 'center',
    },
    recordPR: { fontFamily: Fonts.bold, fontSize: 18 },
  });
