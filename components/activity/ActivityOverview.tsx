import { activityService } from '@/api-service/sportif/activity-service/activityService';
import { analyticsService } from '@/api-service/sportif/analytics-service/analyticsService';
import { referenceDataService } from '@/api-service/shared/referenceDataService';
import { exerciceService } from '@/api-service/shared/exerciceService';
import { BodyPartDto, TargetDto, ExerciceDto } from '@/models/exercice';
import { WorkoutActivitySummaryDTO } from '@/models/activity';
import { formatVolume } from '@/models/analytics';
import { Fonts } from '@/constants/theme';
import { useTheme } from '@/context/theme';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import React, { useEffect, useState, useMemo } from 'react';
import {
  Dimensions,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  Animated,
  ActivityIndicator,
} from 'react-native';
import ActivityChart from './ActivityChart';
import StreakCalendar from './StreakCalendar';
import { useTranslation } from 'react-i18next';

const { width } = Dimensions.get('window');

// ─── Fallback Data for Offline / Empty State ───
const FALLBACK_BODY_PARTS: BodyPartDto[] = [
  {
    id: 'chest',
    name: 'Chest / Pectoraux',
    imageUrl: 'https://wger.de/media/exercise-images/88/Bench-press-1.png',
    description: 'Muscles de la poitrine et du torse',
    targets: [
      { id: 't1', name: 'Upper Chest (Pectoralis Major)', scientificName: 'Pectoralis major clavicular head', imageUrl: null },
      { id: 't2', name: 'Middle / Lower Chest', scientificName: 'Pectoralis major sternal head', imageUrl: null },
      { id: 't3', name: 'Serratus Anterior', scientificName: 'Serratus anterior', imageUrl: null }
    ]
  },
  {
    id: 'back',
    name: 'Back / Dos',
    imageUrl: 'https://wger.de/media/exercise-images/105/Deadlift-1.png',
    description: 'Grand dorsal, trapèzes et lombaires',
    targets: [
      { id: 't4', name: 'Lats (Grand Dorsal)', scientificName: 'Latissimus dorsi', imageUrl: null },
      { id: 't5', name: 'Traps (Trapèzes)', scientificName: 'Trapezius', imageUrl: null },
      { id: 't6', name: 'Lower Back (Lombaires)', scientificName: 'Erector spinae', imageUrl: null },
      { id: 't7', name: 'Rhomboids', scientificName: 'Rhomboid major/minor', imageUrl: null }
    ]
  },
  {
    id: 'arms',
    name: 'Arms / Bras',
    imageUrl: 'https://wger.de/media/exercise-images/88/Bench-press-1.png',
    description: 'Biceps, Triceps et Avant-bras',
    targets: [
      { id: 't8', name: 'Biceps', scientificName: 'Biceps brachii', imageUrl: null },
      { id: 't9', name: 'Triceps', scientificName: 'Triceps brachii', imageUrl: null },
      { id: 't10', name: 'Forearms (Avant-bras)', scientificName: 'Brachioradialis', imageUrl: null }
    ]
  },
  {
    id: 'legs',
    name: 'Legs / Jambes',
    imageUrl: 'https://wger.de/media/exercise-images/111/Squat-1.png',
    description: 'Quadriceps, Ischio-jambiers et Mollets',
    targets: [
      { id: 't11', name: 'Quads (Quadriceps)', scientificName: 'Quadriceps femoris', imageUrl: null },
      { id: 't12', name: 'Hamstrings (Ischios)', scientificName: 'Biceps femoris', imageUrl: null },
      { id: 't13', name: 'Calves (Mollets)', scientificName: 'Gastrocnemius / Soleus', imageUrl: null },
      { id: 't14', name: 'Glutes (Fessiers)', scientificName: 'Gluteus maximus', imageUrl: null }
    ]
  },
  {
    id: 'shoulders',
    name: 'Shoulders / Épaules',
    imageUrl: null,
    description: 'Deltoïdes antérieurs, latéraux et postérieurs',
    targets: [
      { id: 't15', name: 'Front Delts', scientificName: 'Anterior deltoid', imageUrl: null },
      { id: 't16', name: 'Side Delts', scientificName: 'Lateral deltoid', imageUrl: null },
      { id: 't17', name: 'Rear Delts', scientificName: 'Posterior deltoid', imageUrl: null }
    ]
  },
  {
    id: 'core',
    name: 'Core / Abdominaux',
    imageUrl: null,
    description: 'Sangle abdominale et obliques',
    targets: [
      { id: 't18', name: 'Abs (Grand Droit)', scientificName: 'Rectus abdominis', imageUrl: null },
      { id: 't19', name: 'Obliques', scientificName: 'External/Internal obliques', imageUrl: null }
    ]
  }
];

const WORKOUT_HISTORY_FALLBACK = [
  { id: '1', title: '[UPPER] DAY 1 - UPPER BODY', date: 'Yesterday at 04:15 PM', duration: '45 min', volume: '1,250 kg', records: 7, tags: ['Chest', 'Upper Chest', 'Triceps'] },
  { id: '2', title: '[LOWER] DAY 2 - LEGS', date: '2 days ago', duration: '52 min', volume: '2,800 kg', records: 3, tags: ['Legs', 'Quads', 'Hamstrings'] },
  { id: '3', title: '[PULL] DAY 3 - BACK & BICEPS', date: '4 days ago', duration: '48 min', volume: '1,100 kg', records: 5, tags: ['Back', 'Lats', 'Biceps'] },
];

const getBodyPartIcon = (name: string): any => {
  const lower = name.toLowerCase();
  if (lower.includes('chest') || lower.includes('pec') || lower.includes('poitrine')) return 'shield';
  if (lower.includes('back') || lower.includes('dos')) return 'human';
  if (lower.includes('arm') || lower.includes('bras') || lower.includes('bicep') || lower.includes('tricep')) return 'arm-flex';
  if (lower.includes('leg') || lower.includes('jambe') || lower.includes('quad') || lower.includes('mollet') || lower.includes('calves')) return 'run';
  if (lower.includes('shoulder') || lower.includes('épaule') || lower.includes('deltoid')) return 'weight-lifter';
  if (lower.includes('core') || lower.includes('abdo') || lower.includes('waist')) return 'target';
  if (lower.includes('cardio')) return 'heart-pulse';
  return 'dumbbell';
};

const formatActivityDate = (isoString?: string): string => {
  if (!isoString) return 'Recent';
  try {
    const date = new Date(isoString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
    if (diffDays === 0) {
      return `Today at ${date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
    } else if (diffDays === 1) {
      return `Yesterday at ${date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
    } else if (diffDays < 7 && diffDays > 0) {
      return `${diffDays} days ago`;
    }
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  } catch {
    return isoString;
  }
};

const formatActivityDuration = (start?: string, end?: string): string => {
  if (start && end) {
    try {
      const startTime = new Date(start).getTime();
      const endTime = new Date(end).getTime();
      const diffMins = Math.round((endTime - startTime) / (1000 * 60));
      if (diffMins > 0 && diffMins < 600) {
        return `${diffMins} min`;
      }
    } catch {
      // ignore
    }
  }
  return '45 min';
};

const getTargetsForBodyPart = (bp: BodyPartDto, allTargets: TargetDto[]): TargetDto[] => {
  if (bp.targets && bp.targets.length > 0) return bp.targets;
  const matched = allTargets.filter(t => 
    t.id.toLowerCase().includes(bp.id.toLowerCase()) || 
    t.name.toLowerCase().includes(bp.name.toLowerCase()) ||
    (bp.id === 'chest' && t.name.toLowerCase().includes('chest')) ||
    (bp.id === 'back' && (t.name.toLowerCase().includes('lat') || t.name.toLowerCase().includes('back') || t.name.toLowerCase().includes('trap'))) ||
    (bp.id === 'arms' && (t.name.toLowerCase().includes('bicep') || t.name.toLowerCase().includes('tricep') || t.name.toLowerCase().includes('forearm'))) ||
    (bp.id === 'legs' && (t.name.toLowerCase().includes('quad') || t.name.toLowerCase().includes('hamstring') || t.name.toLowerCase().includes('calv') || t.name.toLowerCase().includes('glute'))) ||
    (bp.id === 'shoulders' && t.name.toLowerCase().includes('delt')) ||
    (bp.id === 'core' && (t.name.toLowerCase().includes('abs') || t.name.toLowerCase().includes('oblique')))
  );
  if (matched.length > 0) return matched;
  
  const fallbackBp = FALLBACK_BODY_PARTS.find(f => f.id.toLowerCase() === bp.id.toLowerCase() || f.name.toLowerCase().includes(bp.name.toLowerCase()));
  return fallbackBp?.targets || [];
};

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

  // API Data States
  const [recentActivities, setRecentActivities] = useState<WorkoutActivitySummaryDTO[]>([]);
  const [bodyParts, setBodyParts] = useState<BodyPartDto[]>([]);
  const [targets, setTargets] = useState<TargetDto[]>([]);
  const [allExercises, setAllExercises] = useState<ExerciceDto[]>([]);
  const [selectedBodyPart, setSelectedBodyPart] = useState<string>('ALL');
  const [isLoadingApi, setIsLoadingApi] = useState<boolean>(true);

  const fadeAnim = useState(new Animated.Value(0))[0];

  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 600,
      useNativeDriver: true,
    }).start();
  }, []);

  useEffect(() => {
    const fetchActivitiesAndReferenceData = async () => {
      setIsLoadingApi(true);
      try {
        const [
          reportResult,
          streakResult,
          activitiesResult,
          bodyPartsResult,
          targetsResult,
          exercisesResult,
        ] = await Promise.allSettled([
          analyticsService.getLast12WeeksReport(),
          analyticsService.getCurrentMonthStreak(),
          activityService.getMyActivities(0, 15),
          referenceDataService.getBodyParts(),
          referenceDataService.getTargets(),
          exerciceService.getAllExercices({ size: 100 }),
        ]);

        // 1. Process 12 Weeks Report
        if (reportResult.status === 'fulfilled' && reportResult.value && reportResult.value.weeks && reportResult.value.weeks.length > 0) {
          const rep = reportResult.value;
          const weeksData = rep.weeks.map(w => w.totalWorkouts || 0);
          const volData = rep.weeks.map(w => w.totalVolumeKg || 0);
          const ranges = rep.weeks.map(w => {
            const start = new Date(w.weekStartDate || new Date());
            const end = new Date(start);
            end.setDate(start.getDate() + 6);
            return { start, end };
          });
          setWorkoutsData(weeksData);
          setVolumeData(volData);
          setWeekRanges(ranges);
          setTotalWorkouts(rep.totalWorkoutsLast12Weeks || 0);
          setTotalVolume(rep.totalVolumeKgLast12Weeks || 0);
          
          if (ranges.length > 0) {
            const formatOptions: Intl.DateTimeFormatOptions = { month: 'short', day: 'numeric', year: 'numeric' };
            const firstDate = ranges[0].start;
            const lastDate = ranges[ranges.length - 1].end;
            setDateRangeStr(`${firstDate.toLocaleDateString('en-US', formatOptions)} – ${lastDate.toLocaleDateString('en-US', formatOptions)}`);
          }
        } else {
          // Fallback mock chart data if API report is empty/unavailable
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
          setWorkoutsData(mockWorkoutsData);
          setVolumeData(mockVolumeData);
          setWeekRanges(mockWeekRanges);
          setTotalWorkouts(50);
          setTotalVolume(71900);
          if (mockWeekRanges.length > 0) {
            const formatOptions: Intl.DateTimeFormatOptions = { month: 'short', day: 'numeric', year: 'numeric' };
            const firstDate = mockWeekRanges[0].start;
            const lastDate = mockWeekRanges[mockWeekRanges.length - 1].end;
            setDateRangeStr(`${firstDate.toLocaleDateString('en-US', formatOptions)} – ${lastDate.toLocaleDateString('en-US', formatOptions)}`);
          }
        }

        // 2. Process Streak Data
        if (streakResult.status === 'fulfilled' && streakResult.value && streakResult.value.monthDays) {
          const streakRep = streakResult.value;
          const activeDays = streakRep.monthDays
            .filter(d => d.hasActivity)
            .map(d => new Date(d.date).getDate());
          setWorkoutDaysInMonth(activeDays.length > 0 ? activeDays : [2, 4, 6, 9, 11, 14, 16, 18, 21, 23, 25, 28]);
        } else {
          const now = new Date();
          const mockWorkoutDays = [2, 4, 6, 9, 11, 14, 16, 18, 21, 23, 25, 28, 30].filter(d => d <= new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate());
          setWorkoutDaysInMonth(mockWorkoutDays);
        }

        // 3. Process Activities
        if (activitiesResult.status === 'fulfilled' && activitiesResult.value && activitiesResult.value.content) {
          setRecentActivities(activitiesResult.value.content);
        }

        // 4. Process Body Parts & Targets & Exercises
        let fetchedBodyParts: BodyPartDto[] = [];
        let fetchedTargets: TargetDto[] = [];
        let fetchedExercises: ExerciceDto[] = [];

        if (bodyPartsResult.status === 'fulfilled' && bodyPartsResult.value && bodyPartsResult.value.length > 0) {
          fetchedBodyParts = bodyPartsResult.value;
        } else {
          fetchedBodyParts = FALLBACK_BODY_PARTS;
        }
        setBodyParts(fetchedBodyParts);

        if (targetsResult.status === 'fulfilled' && targetsResult.value && targetsResult.value.length > 0) {
          fetchedTargets = targetsResult.value;
        } else {
          const extracted: TargetDto[] = [];
          fetchedBodyParts.forEach(bp => {
            if (bp.targets && Array.isArray(bp.targets)) {
              bp.targets.forEach(t => extracted.push(t));
            }
          });
          fetchedTargets = extracted;
        }
        setTargets(fetchedTargets);

        if (exercisesResult.status === 'fulfilled' && exercisesResult.value && exercisesResult.value.content) {
          fetchedExercises = exercisesResult.value.content;
        }
        setAllExercises(fetchedExercises);

      } catch (err) {
        console.error('Failed to fetch activity overview data from API:', err);
        setBodyParts(FALLBACK_BODY_PARTS);
      } finally {
        setIsLoadingApi(false);
      }
    };

    fetchActivitiesAndReferenceData();
  }, []);

  // Filtered Body Parts for Display
  const displayedBodyParts = useMemo(() => {
    if (!selectedBodyPart || selectedBodyPart === 'ALL') return bodyParts;
    return bodyParts.filter(bp => bp.id === selectedBodyPart || bp.name.toLowerCase().includes(selectedBodyPart.toLowerCase()));
  }, [bodyParts, selectedBodyPart]);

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
                <Text style={[styles.goalCardTitle, { color: colors.text }]}>{t('tabs.activity.overviewTab.defaultGoalTitle', '1 Workout per week')}</Text>
                <Text style={[styles.goalCardProgress, { color: colors.textMuted }]}>{t('tabs.activity.overviewTab.defaultGoalProgress', '0 / 1 completed')}</Text>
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

        {/* ── Body Parts & Muscle Targets (API Data) ── */}
        <View style={styles.muscleSection}>
          <View style={styles.sectionHeader}>
            <View style={{ flex: 1 }}>
              <Text style={[styles.sectionTitle, { color: colors.text }]}>
                {t('tabs.activity.overviewTab.musclesTrained', 'Groupes Musculaires & Cibles')}
              </Text>
              <Text style={[styles.sectionSubtitle, { color: colors.textMuted }]}>
                {t('tabs.activity.overviewTab.musclesSubtitle', 'Données API : Body Parts et Target Muscles intégrés')}
              </Text>
            </View>
            {isLoadingApi && (
              <ActivityIndicator size="small" color={colors.primary} />
            )}
          </View>

          {/* Filter Pill Bar */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.bodyPartFilterScroll}
          >
            <TouchableOpacity
              style={[styles.bodyPartFilterPill, selectedBodyPart === 'ALL' && styles.bodyPartFilterPillActive]}
              onPress={() => setSelectedBodyPart('ALL')}
            >
              <Text style={[styles.bodyPartFilterText, selectedBodyPart === 'ALL' && styles.bodyPartFilterTextActive]}>
                {t('tabs.activity.overviewTab.all', 'Tout')} ({bodyParts.length})
              </Text>
            </TouchableOpacity>
            {bodyParts.map(bp => (
              <TouchableOpacity
                key={bp.id}
                style={[styles.bodyPartFilterPill, selectedBodyPart === bp.id && styles.bodyPartFilterPillActive]}
                onPress={() => setSelectedBodyPart(bp.id)}
              >
                <Text style={[styles.bodyPartFilterText, selectedBodyPart === bp.id && styles.bodyPartFilterTextActive]}>
                  {bp.name}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          {/* Body Parts Cards & Target Muscles Grid */}
          <View style={styles.bodyPartsGrid}>
            {displayedBodyParts.map((bp) => {
              const bpTargets = getTargetsForBodyPart(bp, targets);
              const iconName = getBodyPartIcon(bp.name);

              return (
                <View
                  key={bp.id}
                  style={[styles.bodyPartCard, { backgroundColor: colors.card, borderColor: isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.05)' }]}
                >
                  <View style={styles.bodyPartCardHeader}>
                    <View style={[styles.bodyPartIconCircle, { backgroundColor: colors.backgroundSecondary }]}>
                      <MaterialCommunityIcons name={iconName} size={22} color={colors.primary} />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={[styles.bodyPartTitleText, { color: colors.text }]}>{bp.name}</Text>
                      <Text style={[styles.bodyPartSubText, { color: colors.textMuted }]}>
                        {bp.description || t('tabs.activity.overviewTab.targetCount', { count: bpTargets.length, defaultValue: `${bpTargets.length} cibles musculaires (Muscle Targets)` })}
                      </Text>
                    </View>
                    <View style={[styles.apiBadge, { backgroundColor: colors.primary + '22' }]}>
                      <Ionicons name="cloud-done-outline" size={12} color={colors.primary} />
                      <Text style={[styles.apiBadgeText, { color: colors.primary }]}>API</Text>
                    </View>
                  </View>

                  {/* Muscle Targets Chips */}
                  <View style={[styles.targetsContainer, { borderTopColor: colors.border }]}>
                    {bpTargets.length > 0 ? (
                      bpTargets.map((tgt, idx) => (
                        <View
                          key={tgt.id || idx}
                          style={[styles.targetChip, { backgroundColor: colors.backgroundSecondary, borderColor: colors.border }]}
                        >
                          <View style={[styles.targetDot, { backgroundColor: colors.primary }]} />
                          <Text style={[styles.targetChipText, { color: colors.text }]}>{tgt.name}</Text>
                          {tgt.scientificName && (
                            <Text style={[styles.targetScientificText, { color: colors.textMuted }]}>
                              ({tgt.scientificName})
                            </Text>
                          )}
                        </View>
                      ))
                    ) : (
                      <Text style={[styles.bodyPartSubText, { color: colors.textMuted }]}>
                        {t('tabs.activity.overviewTab.noTargets', 'Aucun muscle target spécifique')}
                      </Text>
                    )}
                  </View>
                </View>
              );
            })}
          </View>
        </View>

        <View style={[styles.sectionDivider, { backgroundColor: colors.sectionDivider }]} />

        {/* ── Workout Log (API Data) ── */}
        <View style={styles.workoutLogSection}>
          <View style={styles.sectionHeader}>
            <View>
              <Text style={[styles.sectionTitle, { color: colors.text }]}>{t('tabs.activity.overviewTab.workoutLog')}</Text>
              <Text style={[styles.sectionSubtitle, { color: colors.textMuted }]}>
                {recentActivities.length > 0 ? t('tabs.activity.overviewTab.apiRecentSessions', 'Dernières séances API & muscles travaillés') : t('tabs.activity.overviewTab.recentSessions')}
              </Text>
            </View>
            <TouchableOpacity onPress={() => router.push('/tracking/history')}>
              <Text style={[styles.seeAllText, { color: colors.blue }]}>{t('tabs.activity.overviewTab.seeAll')}</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.historyList}>
            {recentActivities.length > 0 ? (
              recentActivities.map((item, index) => {
                const accentColor = index === 0 ? colors.primary : index === 1 ? colors.blue : '#FF6B6B';
                return (
                  <TouchableOpacity
                    key={item.id}
                    style={[styles.historyCard, { backgroundColor: colors.card, borderColor: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)' }]}
                    onPress={() => router.push('/workout/workout-detail')}
                    activeOpacity={0.75}
                  >
                    <View style={[styles.historyAccent, { backgroundColor: accentColor }]} />

                    <View style={styles.historyContent}>
                      <View style={styles.historyHeader}>
                        <View style={[styles.historyIconBox, { backgroundColor: accentColor + '22' }]}>
                          <MaterialCommunityIcons
                            name={item.activityType === 'CARDIO' ? 'run' : 'dumbbell'}
                            size={18}
                            color={accentColor}
                          />
                        </View>
                        <View style={{ flex: 1 }}>
                          <Text style={[styles.historyTitle, { color: colors.text }]} numberOfLines={1}>
                            {item.title || `Séance #${item.id}`}
                          </Text>
                          <Text style={[styles.historyDate, { color: colors.textMuted }]}>
                            {formatActivityDate(item.startTime)}
                          </Text>
                        </View>
                        <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
                      </View>

                      <View style={styles.historyStats}>
                        <View style={styles.historyStat}>
                          <Ionicons name="time-outline" size={13} color={colors.textMuted} />
                          <Text style={[styles.historyStatText, { color: colors.text }]}>
                            {formatActivityDuration(item.startTime, item.endTime)}
                          </Text>
                        </View>
                        <View style={styles.historyStat}>
                          <MaterialCommunityIcons name="weight-kilogram" size={13} color={colors.textMuted} />
                          <Text style={[styles.historyStatText, { color: colors.text }]}>
                            {formatVolume(item.totalVolumeKg || 0)}
                          </Text>
                        </View>
                        <View style={styles.historyStat}>
                          <MaterialCommunityIcons name="medal" size={13} color="#FFD700" />
                          <Text style={[styles.historyStatText, { color: colors.text }]}>
                            {item.recordsCount || 0} PRs
                          </Text>
                        </View>
                      </View>

                      {/* Exercises / Muscle Targets Tags */}
                      {item.exercises && item.exercises.length > 0 && (
                        <View style={styles.activityExercisesRow}>
                          {item.exercises.slice(0, 4).map((ex, idx) => (
                            <View key={idx} style={[styles.exerciseTag, { backgroundColor: colors.backgroundSecondary, borderColor: colors.border }]}>
                              <Text style={[styles.exerciseTagText, { color: colors.textMuted }]} numberOfLines={1}>{ex.name}</Text>
                            </View>
                          ))}
                          {item.exercises.length > 4 && (
                            <View style={[styles.exerciseTag, { backgroundColor: colors.primary + '22', borderColor: 'transparent' }]}>
                              <Text style={[styles.exerciseTagText, { color: colors.primary }]}>+{item.exercises.length - 4}</Text>
                            </View>
                          )}
                        </View>
                      )}
                    </View>
                  </TouchableOpacity>
                );
              })
            ) : (
              WORKOUT_HISTORY_FALLBACK.map((item, index) => {
                const accentColor = index === 0 ? colors.primary : index === 1 ? colors.blue : '#FF6B6B';
                return (
                  <TouchableOpacity
                    key={item.id}
                    style={[styles.historyCard, { backgroundColor: colors.card, borderColor: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)' }]}
                    onPress={() => router.push('/workout/workout-detail')}
                    activeOpacity={0.75}
                  >
                    <View style={[styles.historyAccent, { backgroundColor: accentColor }]} />

                    <View style={styles.historyContent}>
                      <View style={styles.historyHeader}>
                        <View style={[styles.historyIconBox, { backgroundColor: accentColor + '22' }]}>
                          <MaterialCommunityIcons name="dumbbell" size={18} color={accentColor} />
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

                      <View style={styles.activityExercisesRow}>
                        {item.tags.map((tag, idx) => (
                          <View key={idx} style={[styles.exerciseTag, { backgroundColor: colors.backgroundSecondary, borderColor: colors.border }]}>
                            <Text style={[styles.exerciseTagText, { color: colors.textMuted }]}>{tag}</Text>
                          </View>
                        ))}
                      </View>
                    </View>
                  </TouchableOpacity>
                );
              })
            )}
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

    // ── Body Parts & Target Muscles API Section ──
    muscleSection: { paddingHorizontal: 20 },
    bodyPartFilterScroll: {
      flexDirection: 'row',
      gap: 8,
      marginVertical: 12,
      paddingBottom: 4,
    },
    bodyPartFilterPill: {
      paddingHorizontal: 16,
      paddingVertical: 8,
      borderRadius: 20,
      backgroundColor: colors.backgroundSecondary,
      borderWidth: 1,
      borderColor: colors.border,
    },
    bodyPartFilterPillActive: {
      backgroundColor: colors.primary,
      borderColor: 'transparent',
    },
    bodyPartFilterText: {
      fontSize: 13,
      fontFamily: Fonts.semiBold,
      color: colors.textMuted,
    },
    bodyPartFilterTextActive: {
      color: '#000000',
      fontFamily: Fonts.bold,
    },
    bodyPartsGrid: {
      gap: 14,
      marginTop: 4,
    },
    bodyPartCard: {
      borderRadius: 20,
      borderWidth: 1,
      padding: 16,
      overflow: 'hidden',
    },
    bodyPartCardHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 14,
    },
    bodyPartIconCircle: {
      width: 44,
      height: 44,
      borderRadius: 14,
      justifyContent: 'center',
      alignItems: 'center',
    },
    bodyPartTitleText: {
      fontFamily: Fonts.bold,
      fontSize: 16,
    },
    bodyPartSubText: {
      fontFamily: Fonts.regular,
      fontSize: 12,
      marginTop: 2,
    },
    apiBadge: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
      paddingHorizontal: 10,
      paddingVertical: 4,
      borderRadius: 12,
    },
    apiBadgeText: {
      fontSize: 11,
      fontFamily: Fonts.bold,
    },
    targetsContainer: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 8,
      marginTop: 14,
      paddingTop: 14,
      borderTopWidth: 1,
    },
    targetChip: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      paddingHorizontal: 12,
      paddingVertical: 6,
      borderRadius: 14,
      borderWidth: 1,
    },
    targetDot: {
      width: 6,
      height: 6,
      borderRadius: 3,
    },
    targetChipText: {
      fontSize: 12,
      fontFamily: Fonts.semiBold,
    },
    targetScientificText: {
      fontSize: 10,
      fontFamily: Fonts.regular,
      opacity: 0.7,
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
    activityExercisesRow: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 6,
      marginTop: 10,
      paddingTop: 10,
      borderTopWidth: 1,
      borderTopColor: 'rgba(150,150,150,0.1)',
    },
    exerciseTag: {
      paddingHorizontal: 8,
      paddingVertical: 4,
      borderRadius: 8,
      borderWidth: 1,
    },
    exerciseTagText: {
      fontSize: 11,
      fontFamily: Fonts.semiBold,
    },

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

