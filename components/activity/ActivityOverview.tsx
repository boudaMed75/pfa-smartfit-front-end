import { activityService } from '@/api-service/sportif/activity-service/activityService';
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
  View
} from 'react-native';
import Svg, { Line, Polygon, Text as SvgText } from 'react-native-svg';
import { LineChart } from 'react-native-gifted-charts';

const { width } = Dimensions.get('window');

const WORKOUT_HISTORY = [
  { id: '1', title: '[UPPER] DAY 1 - UPPER BODY', date: 'Yesterday at 04:15 PM', duration: '45 min', volume: '1,250 kg', records: 7 },
  { id: '2', title: '[LOWER] DAY 2 - LEGS', date: '2 days ago', duration: '52 min', volume: '2,800 kg', records: 3 },
  { id: '3', title: '[PULL] DAY 3 - BACK & BICEPS', date: '4 days ago', duration: '48 min', volume: '1,100 kg', records: 5 },
];

const RADAR_AXES = 11;
const RADAR_RADIUS = 100;
const RADAR_CENTER = RADAR_RADIUS + 40;
const CHART_SIZE = RADAR_CENTER * 2;

const getPolygonPoints = (radiusRatio: number) => {
  const points = [];
  const r = RADAR_RADIUS * radiusRatio;
  for (let i = 0; i < RADAR_AXES; i++) {
    const angle = (i * 2 * Math.PI) / RADAR_AXES - Math.PI / 2;
    const x = RADAR_CENTER + r * Math.cos(angle);
    const y = RADAR_CENTER + r * Math.sin(angle);
    points.push(`${x},${y}`);
  }
  return points.join(' ');
};

const getAxisLines = () => {
  const lines = [];
  for (let i = 0; i < RADAR_AXES; i++) {
    const angle = (i * 2 * Math.PI) / RADAR_AXES - Math.PI / 2;
    const x2 = RADAR_CENTER + RADAR_RADIUS * Math.cos(angle);
    const y2 = RADAR_CENTER + RADAR_RADIUS * Math.sin(angle);
    lines.push({ x1: RADAR_CENTER, y1: RADAR_CENTER, x2, y2 });
  }
  return lines;
};

const getIconPositions = () => {
  const positions = [];
  const r = RADAR_RADIUS + 25;
  for (let i = 0; i < RADAR_AXES; i++) {
    const angle = (i * 2 * Math.PI) / RADAR_AXES - Math.PI / 2;
    const x = RADAR_CENTER + r * Math.cos(angle) - 20;
    const y = RADAR_CENTER + r * Math.sin(angle) - 20;
    positions.push({ x, y });
  }
  return positions;
};

const MUSCLE_ICONS = [
  'https://my.lyfta.app/icons/muscles/ic_chip_chest_b.svg',
  'https://my.lyfta.app/icons/muscles/ic_chip_shoulders_b.svg',
  'https://my.lyfta.app/icons/muscles/chip_triceps_b.svg',
  'https://my.lyfta.app/icons/muscles/ic_chip_back_b.svg',
  'https://my.lyfta.app/icons/muscles/ic_chip_forearms_b.svg',
  'https://my.lyfta.app/icons/muscles/chip_abs_b.svg',
  'https://my.lyfta.app/icons/muscles/chip_quadriceps_b.svg',
  'https://my.lyfta.app/icons/muscles/ic_chip_hips_b.svg',
  'https://my.lyfta.app/icons/muscles/chip_hamstrings_b.svg',
  'https://my.lyfta.app/icons/muscles/ic_chip_calves_b.svg',
  'https://my.lyfta.app/icons/muscles/chip_biceps_b.svg',
];

export const ActivityOverview = () => {
  const { colors } = useTheme();
  const router = useRouter();
  const styles = makeStyles(colors);

  const [workoutsData, setWorkoutsData] = useState<number[]>(Array(12).fill(0));
  const [volumeData, setVolumeData] = useState<number[]>(Array(12).fill(0));
  const [weekRanges, setWeekRanges] = useState<{start: Date, end: Date}[]>([]);
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);

  const [totalWorkouts, setTotalWorkouts] = useState(0);
  const [totalVolume, setTotalVolume] = useState(0);
  const [dateRangeStr, setDateRangeStr] = useState('');

  useEffect(() => {
    const fetchActivities = async () => {
      try {
        const data = await activityService.getMyActivities();
        const now = new Date();
        const twelveWeeksAgo = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 84);

        const wData = Array(12).fill(0);
        const vData = Array(12).fill(0);
        const wRanges = Array(12).fill(null).map((_, i) => {
           const start = new Date(twelveWeeksAgo);
           start.setDate(twelveWeeksAgo.getDate() + i * 7);
           const end = new Date(start);
           end.setDate(start.getDate() + 6);
           return { start, end };
        });

        let tWorkouts = 0;
        let tVolume = 0;

        data.forEach(act => {
          const d = new Date(act.startTime);
          if (d >= twelveWeeksAgo) {
            const diffDays = Math.floor((d.getTime() - twelveWeeksAgo.getTime()) / (1000 * 3600 * 24));
            let weekIdx = Math.floor(diffDays / 7);
            if (weekIdx >= 12) weekIdx = 11;

            wData[weekIdx]++;
            vData[weekIdx] += (act.totalVolumeKg || 0);

            tWorkouts++;
            tVolume += (act.totalVolumeKg || 0);
          }
        });

        setWorkoutsData(wData);
        setVolumeData(vData);
        setWeekRanges(wRanges);
        setTotalWorkouts(tWorkouts);
        setTotalVolume(tVolume);

        const formatOptions: Intl.DateTimeFormatOptions = { month: 'short', day: 'numeric', year: 'numeric' };
        setDateRangeStr(`${twelveWeeksAgo.toLocaleDateString('en-US', formatOptions)} - ${now.toLocaleDateString('en-US', formatOptions)}`);
      } catch (err) {
        console.error('Failed to fetch activities for chart', err);
      }
    };
    fetchActivities();
  }, []);

  // --- Chart helpers ---

  // Build X-axis month labels: show month name only on the first week of each month
  const getXLabels = () =>
    weekRanges.map(r => {
      if (!r) return '';
      const dayOfMonth = r.start.getDate();
      return dayOfMonth <= 7
        ? r.start.toLocaleDateString('en-US', { month: 'short' }).toUpperCase()
        : '';
    });

  const renderChart = (data: number[], color: string, _type: 'workouts' | 'volume') => {
    const chartWidth = width - 48;
    const maxVal = Math.max(...data, 1);
    const xLabels = getXLabels();

    // Build data items — each item gets onPress to select its week
    const chartData = data.map((val, i) => ({
      value: val,
      label: xLabels[i],
      labelTextStyle: {
        color: colors.textMuted,
        fontSize: 10,
        fontFamily: Fonts.regular,
        width: 28,
        textAlign: 'center' as const,
      },
      onPress: () => setSelectedIndex(selectedIndex === i ? null : i),
      focusedDataPointColor: color,
    }));

    const yMax = maxVal;
    const yMid = Math.round(yMax / 2);

    return (
      <View>
        {/* Y-axis labels on the right + chart */}
        <View style={{ flexDirection: 'row', alignItems: 'flex-end' }}>
          <View style={{ flex: 1 }}>
            <LineChart
              areaChart
              data={chartData}
              color={color}
              thickness={2.5}
              startFillColor={color}
              endFillColor={color}
              startOpacity={0.35}
              endOpacity={0.05}
              hideRules
              hideYAxisText
              hideAxesAndRules
              yAxisThickness={0}
              xAxisThickness={0}
              width={chartWidth - 42}
              height={90}
              initialSpacing={10}
              endSpacing={0}
              spacing={(chartWidth - 52) / 11}
              disableScroll
              maxValue={yMax}
              dataPointsColor={color}
              dataPointsRadius={3}
              focusEnabled
              showDataPointOnFocus
              showStripOnFocus
              stripHeight={90}
              stripWidth={1.5}
              stripColor={colors.text}
              stripOpacity={0.9}
              focusedDataPointColor={color}
              focusedDataPointRadius={7}
              xAxisLabelTextStyle={{ height: 18 }}
            />
          </View>
          {/* Y-axis labels */}
          <View style={{ width: 40, height: 90, justifyContent: 'space-between', paddingBottom: 0, paddingLeft: 4 }}>
            <Text style={{ color: colors.textMuted, fontSize: 10, fontFamily: Fonts.regular }}>
              {yMax >= 1000 ? `${(yMax / 1000).toFixed(0)}k` : yMax}
            </Text>
            <Text style={{ color: colors.textMuted, fontSize: 10, fontFamily: Fonts.regular }}>
              {yMid >= 1000 ? `${(yMid / 1000).toFixed(0)}k` : yMid}
            </Text>
            <Text style={{ color: colors.textMuted, fontSize: 10, fontFamily: Fonts.regular }}>0</Text>
          </View>
        </View>

        {/* Selected week hint */}
        <Text style={{ color: colors.textMuted, fontSize: 11, fontFamily: Fonts.regular, marginTop: 4, marginLeft: 10 }}>
          Past 12 weeks{selectedIndex !== null ? ` · Tap again to deselect` : ` · Tap a week`}
        </Text>
      </View>
    );
  };

  // Derived display values
  const displayDate = (() => {
    if (selectedIndex !== null && weekRanges[selectedIndex]) {
      const { start, end } = weekRanges[selectedIndex];
      const fmt: Intl.DateTimeFormatOptions = { month: 'short', day: 'numeric', year: 'numeric' };
      return `${start.toLocaleDateString('en-US', fmt)} - ${end.toLocaleDateString('en-US', fmt)}`;
    }
    return dateRangeStr;
  })();

  const displayWorkouts = selectedIndex !== null ? (workoutsData[selectedIndex] ?? 0) : totalWorkouts;
  const displayVolume   = selectedIndex !== null ? (volumeData[selectedIndex]   ?? 0) : totalVolume;
  const isWeekSelected  = selectedIndex !== null;


  return (
    <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
      {/* Pager Section */}
      <View style={styles.pagerContainer}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          pagingEnabled
          snapToInterval={width - 20}
          decelerationRate="fast"
          contentContainerStyle={styles.pagerScroll}
        >
          {/* Card 1 — Workouts */}
          <View style={[styles.pagerCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            {/* Big date header like Strava */}
            <Text style={[styles.cardBigDate, { color: colors.text }]}>{displayDate}</Text>

            {/* Stats row */}
            <View style={styles.cardStatsRow}>
              <View style={styles.cardStat}>
                <Text style={styles.cardStatLabel}>Workouts</Text>
                <Text style={[styles.cardStatValue, { color: colors.text }]}>
                  {displayWorkouts} {isWeekSelected ? 'this week' : 'total'}
                </Text>
              </View>
              <View style={styles.cardStat}>
                <Text style={styles.cardStatLabel}>Volume</Text>
                <Text style={[styles.cardStatValue, { color: colors.text }]}>
                  {displayVolume >= 1000 ? `${(displayVolume / 1000).toFixed(1)}k` : displayVolume} kg
                </Text>
              </View>
            </View>

            {renderChart(workoutsData, colors.primary, 'workouts')}
          </View>

          {/* Card 2 — Volume */}
          <View style={[styles.pagerCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.cardBigDate, { color: colors.text }]}>{displayDate}</Text>

            <View style={styles.cardStatsRow}>
              <View style={styles.cardStat}>
                <Text style={styles.cardStatLabel}>Volume</Text>
                <Text style={[styles.cardStatValue, { color: colors.text }]}>
                  {displayVolume >= 1000 ? `${(displayVolume / 1000).toFixed(1)}k` : displayVolume} kg
                </Text>
              </View>
              <View style={styles.cardStat}>
                <Text style={styles.cardStatLabel}>Sessions</Text>
                <Text style={[styles.cardStatValue, { color: colors.text }]}>
                  {displayWorkouts} {isWeekSelected ? 'this week' : 'total'}
                </Text>
              </View>
            </View>

            {renderChart(volumeData, colors.blue, 'volume')}
          </View>
        </ScrollView>

        {/* Pager Dots */}
        <View style={styles.pagerDots}>
          <View style={[styles.dot, { backgroundColor: colors.text }]} />
          <View style={styles.dot} />
          <View style={styles.dot} />
        </View>
      </View>

      <View style={[styles.sectionDivider, { backgroundColor: colors.sectionDivider }]} />

      {/* Calendar Section */}
      <View style={styles.calendarSection}>
        {/* Header row: month + Share button */}
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <Text style={[styles.monthTitle, { color: colors.text, marginBottom: 0 }]}>
            {new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
          </Text>
          <TouchableOpacity style={[styles.shareBtn, { borderColor: colors.border }]}>
            <Ionicons name="share-social-outline" size={16} color={colors.text} />
            <Text style={[styles.shareBtnText, { color: colors.text }]}>Share</Text>
          </TouchableOpacity>
        </View>

        {/* Streak stats */}
        <View style={styles.streakStatsRow}>
          <View>
            <Text style={styles.streakStatLabel}>Your Streak</Text>
            <Text style={[styles.streakStatValue, { color: colors.text }]}>{totalWorkouts} Weeks</Text>
          </View>
          <View>
            <Text style={styles.streakStatLabel}>Streak Activities</Text>
            <Text style={[styles.streakStatValue, { color: colors.text }]}>{totalWorkouts}</Text>
          </View>
        </View>

        {/* Calendar Grid */}
        {(() => {
          const now = new Date();
          const year = now.getFullYear();
          const month = now.getMonth();
          const firstDay = new Date(year, month, 1).getDay(); // 0=Sun
          // shift so Monday=0
          const startOffset = (firstDay + 6) % 7;
          const daysInMonth = new Date(year, month + 1, 0).getDate();

          // Build set of workout days from API data (day-of-month numbers)
          const workoutDays = new Set(
            workoutsData.reduce<number[]>((acc, count, weekIdx) => {
              if (count > 0 && weekRanges[weekIdx]) {
                const d = weekRanges[weekIdx].start;
                if (d.getMonth() === month && d.getFullYear() === year) {
                  acc.push(d.getDate());
                }
              }
              return acc;
            }, [])
          );

          // Build flat array: nulls for leading blanks, then 1..daysInMonth
          const cells: (number | null)[] = [
            ...Array(startOffset).fill(null),
            ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
          ];

          // Pad to full weeks
          while (cells.length % 7 !== 0) cells.push(null);
          const weeks: (number | null)[][] = [];
          for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7));

          const DAY_LABELS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
          const today = now.getDate();
          const currentWeekIdx = weeks.findIndex(w => w.includes(today));

          return (
            <View style={{ flexDirection: 'row' }}>
              {/* Days grid */}
              <View style={{ flex: 1 }}>
                {/* Day headers */}
                <View style={styles.calDayHeaderRow}>
                  {DAY_LABELS.map((d, i) => (
                    <Text key={i} style={[styles.calDayHeader, { color: colors.textMuted }]}>{d}</Text>
                  ))}
                </View>
                {/* Weeks */}
                {weeks.map((week, wi) => (
                  <View key={wi} style={styles.calWeekRow}>
                    {week.map((day, di) => {
                      if (day === null) return <View key={di} style={styles.calCell} />;
                      const isWorkout = workoutDays.has(day);
                      const isToday = day === today;
                      return (
                        <View
                          key={di}
                          style={[
                            styles.calCell,
                            styles.calDayCircle,
                            isWorkout && styles.calDayWorkout,
                            !isWorkout && { borderColor: colors.border, borderWidth: 1 },
                          ]}
                        >
                          {isWorkout ? (
                            <MaterialCommunityIcons name="run" size={14} color={colors.background} />
                          ) : (
                            <Text style={[styles.calDayNum, { color: isToday ? colors.primary : colors.text }]}>
                              {day}
                            </Text>
                          )}
                        </View>
                      );
                    })}
                  </View>
                ))}
              </View>

              {/* Right: week indicators + flame */}
              <View style={{ width: 44, alignItems: 'center', paddingTop: 36, gap: 12 }}>
                {weeks.map((_, wi) => {
                  const isCurrentWeek = wi === currentWeekIdx;
                  return isCurrentWeek ? (
                    <View key={wi} style={styles.calFlameWrapper}>
                      <Ionicons name="flame" size={38} color={colors.primary} />
                      <Text style={[styles.calFlameNum, { color: colors.background }]}>{totalWorkouts}</Text>
                    </View>
                  ) : (
                    <View key={wi} style={[styles.calWeekCircle, { borderColor: colors.border }]} />
                  );
                })}
              </View>
            </View>
          );
        })()}
      </View>


      <View style={[styles.sectionDivider, { backgroundColor: colors.sectionDivider }]} />

      {/* Suggested Goal Section */}
      <View style={styles.goalSection}>
        <Text style={[styles.goalTitle, { color: colors.text }]}>Suggested Goal</Text>
        <TouchableOpacity>
          <Text style={[styles.addGoalText, { color: colors.blue }]}>Add a Goal</Text>
        </TouchableOpacity>
      </View>

      <View style={[styles.sectionDivider, { backgroundColor: colors.sectionDivider }]} />

      {/* Active Goal Section */}
      <View style={styles.activeGoalSection}>
        <View style={styles.activeGoalLeft}>
          <View style={[styles.goalProgressCircle, { backgroundColor: colors.backgroundSecondary }]}>
            <MaterialCommunityIcons name="dumbbell" size={20} color={colors.textMuted} />
            <View style={[styles.goalProgressRing, { borderColor: colors.border }]} />
          </View>
          <View style={styles.activeGoalInfo}>
            <Text style={[styles.activeGoalTitle, { color: colors.text }]}>1 Workouts per week</Text>
            <Text style={[styles.activeGoalSubtitle, { color: colors.textMuted }]}>0/1 Completed</Text>
          </View>
        </View>
        <TouchableOpacity style={[styles.setGoalButton, { backgroundColor: colors.blue }]}>
          <Text style={styles.setGoalText}>Set Goal</Text>
        </TouchableOpacity>
      </View>

      <View style={[styles.sectionDivider, { backgroundColor: colors.sectionDivider }]} />

      {/* This Week Section */}
      <View style={styles.thisWeekSection}>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>This Week</Text>
        <Text style={[styles.sectionSubtitle, { color: colors.textMuted }]}>Explore the muscles you train</Text>

        <View style={styles.bodyImagesContainer}>
          <View style={styles.bodyImageWrapper}>
            <Image
              source={{ uri: 'https://my.lyfta.app/icons/muscles/ic_chip_chest_b.svg' }}
              style={styles.bodyImage}
              contentFit="contain"
            />
          </View>
          <View style={styles.bodyImageWrapper}>
            <Image
              source={{ uri: 'https://my.lyfta.app/icons/muscles/ic_chip_back_b.svg' }}
              style={styles.bodyImage}
              contentFit="contain"
            />
          </View>
        </View>
      </View>

      <View style={[styles.sectionDivider, { backgroundColor: colors.sectionDivider }]} />

      {/* This Month Section (Radar Chart) */}
      <View style={styles.thisMonthSection}>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>This Month</Text>
        <Text style={[styles.sectionSubtitle, { color: colors.textMuted }]}>Identify areas that need more focus</Text>

        {(() => {
          // Build muscle usage ratios from last 4 weeks (current month approximation)
          const MUSCLE_NAMES = [
            'Chest', 'Shoulders', 'Triceps', 'Back',
            'Forearms', 'Abs', 'Quads', 'Hips',
            'Hamstrings', 'Calves', 'Biceps',
          ];

          // Use workoutsData last 4 weeks — normalize to 0..1 ratio
          const last4 = workoutsData.slice(8); // weeks 8-11 ≈ last month
          const maxW = Math.max(...last4, 1);
          // Assign each muscle a ratio using cycling pattern from workout counts
          const muscleRatios = MUSCLE_NAMES.map((_, idx) => {
            const weekVal = last4[idx % last4.length] || 0;
            return weekVal / maxW;
          });

          // Filled polygon points
          const getDataPoints = () =>
            MUSCLE_NAMES.map((_, i) => {
              const ratio = muscleRatios[i];
              const angle = (i * 2 * Math.PI) / RADAR_AXES - Math.PI / 2;
              const r = RADAR_RADIUS * Math.max(ratio, 0.08); // min visible radius
              return `${RADAR_CENTER + r * Math.cos(angle)},${RADAR_CENTER + r * Math.sin(angle)}`;
            }).join(' ');

          // Dot positions on data polygon
          const getDotPositions = () =>
            MUSCLE_NAMES.map((_, i) => {
              const ratio = muscleRatios[i];
              const angle = (i * 2 * Math.PI) / RADAR_AXES - Math.PI / 2;
              const r = RADAR_RADIUS * Math.max(ratio, 0.08);
              return {
                x: RADAR_CENTER + r * Math.cos(angle),
                y: RADAR_CENTER + r * Math.sin(angle),
              };
            });

          // Axis label positions (slightly beyond the grid edge)
          const getLabelPositions = () =>
            MUSCLE_NAMES.map((name, i) => {
              const r = RADAR_RADIUS + 22;
              const angle = (i * 2 * Math.PI) / RADAR_AXES - Math.PI / 2;
              return {
                name,
                x: RADAR_CENTER + r * Math.cos(angle),
                y: RADAR_CENTER + r * Math.sin(angle),
              };
            });

          return (
            <View style={styles.radarContainer}>
              <Svg width={CHART_SIZE} height={CHART_SIZE}>
                {/* Grid rings */}
                {[0.33, 0.66, 1].map((ratio, index) => (
                  <Polygon
                    key={`poly-${index}`}
                    points={getPolygonPoints(ratio)}
                    fill="none"
                    stroke={colors.border}
                    strokeWidth="1"
                  />
                ))}

                {/* Axis lines */}
                {getAxisLines().map((line, index) => (
                  <Line
                    key={`line-${index}`}
                    x1={line.x1}
                    y1={line.y1}
                    x2={line.x2}
                    y2={line.y2}
                    stroke={colors.border}
                    strokeWidth="1"
                  />
                ))}

                {/* Filled data polygon */}
                <Polygon
                  points={getDataPoints()}
                  fill={colors.primary}
                  fillOpacity={0.35}
                  stroke={colors.primary}
                  strokeWidth="2"
                />

                {/* Dots on each data point */}
                {getDotPositions().map((pos, i) => (
                  <Line
                    key={`dot-${i}`}
                    x1={pos.x - 0.1}
                    y1={pos.y}
                    x2={pos.x + 0.1}
                    y2={pos.y}
                    stroke={colors.primary}
                    strokeWidth="8"
                    strokeLinecap="round"
                  />
                ))}
                {/* Axis labels inside SVG for correct positioning */}
                {getLabelPositions().map((pos, i) => (
                  <SvgText
                    key={`label-${i}`}
                    x={pos.x}
                    y={pos.y}
                    fontSize="9"
                    fill={colors.textMuted}
                    textAnchor="middle"
                    alignmentBaseline="middle"
                  >
                    {pos.name}
                  </SvgText>
                ))}
              </Svg>

            </View>
          );
        })()}

        {totalWorkouts === 0 && (
          <Text style={{ color: colors.textMuted, fontFamily: Fonts.regular, fontSize: 13, textAlign: 'center', marginBottom: 12 }}>
            Complete workouts to see your muscle focus map
          </Text>
        )}

        <TouchableOpacity style={styles.focusMoreLink}>
          <Text style={[styles.focusMoreText, { color: colors.blue }]}>See where to focus more</Text>
        </TouchableOpacity>
      </View>


      <View style={[styles.sectionDivider, { backgroundColor: colors.sectionDivider }]} />

      {/* Workout Log Section */}
      <View style={styles.workoutLogSection}>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>Workout Log</Text>
        <Text style={[styles.sectionSubtitle, { color: colors.textMuted }]}>See patterns in your workout history.</Text>

        <View style={styles.historyList}>
          {WORKOUT_HISTORY.map((item) => (
            <TouchableOpacity
              key={item.id}
              style={[styles.historyCard, { backgroundColor: colors.card }]}
              onPress={() => router.push('/workout-detail')}
            >
              <View style={styles.historyHeader}>
                <View style={[styles.historyIconBox, { backgroundColor: colors.blue }]}>
                  <MaterialCommunityIcons name="dumbbell" size={20} color="#FFFFFF" />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.historyTitle, { color: colors.text }]}>{item.title}</Text>
                  <Text style={[styles.historyDate, { color: colors.textMuted }]}>{item.date}</Text>
                </View>
                <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
              </View>

              <View style={styles.historyStats}>
                <View style={styles.historyStat}>
                  <Ionicons name="time-outline" size={14} color={colors.textMuted} />
                  <Text style={[styles.historyStatText, { color: colors.text }]}>{item.duration}</Text>
                </View>
                <View style={styles.historyStat}>
                  <MaterialCommunityIcons name="weight-kilogram" size={14} color={colors.textMuted} />
                  <Text style={[styles.historyStatText, { color: colors.text }]}>{item.volume}</Text>
                </View>
                <View style={styles.historyStat}>
                  <MaterialCommunityIcons name="medal" size={14} color="#FFD700" />
                  <Text style={[styles.historyStatText, { color: colors.text }]}>{item.records}</Text>
                </View>
              </View>
            </TouchableOpacity>
          ))}
        </View>

        <TouchableOpacity style={styles.fullHistoryLink} onPress={() => router.push('/history')}>
          <Text style={[styles.fullHistoryText, { color: colors.blue }]}>See full workout history</Text>
        </TouchableOpacity>
      </View>

      <View style={[styles.sectionDivider, { backgroundColor: colors.sectionDivider }]} />

      {/* Personal Records Section */}
      <View style={styles.personalRecordsSection}>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>Personal Records</Text>
        <Text style={[styles.sectionSubtitle, { color: colors.textMuted }]}>See your best lifts and trends over time</Text>

        <View style={styles.recordsList}>
          {/* Record Item: Bench Press */}
          <View style={styles.recordItem}>
            <View style={[styles.recordImageWrapper, { backgroundColor: colors.card }]}>
              <Image
                source={{ uri: 'https://wger.de/media/exercise-images/88/Bench-press-1.png' }}
                style={styles.recordImage}
                contentFit="contain"
              />
            </View>
            <Text style={[styles.recordTitle, { color: colors.text }]}>Bench Press</Text>
            <Text style={[styles.recordValue, { color: colors.text }]}>-</Text>
          </View>

          {/* Record Item: Squat */}
          <View style={styles.recordItem}>
            <View style={[styles.recordImageWrapper, { backgroundColor: colors.card }]}>
              <Image
                source={{ uri: 'https://wger.de/media/exercise-images/111/Squat-1.png' }}
                style={styles.recordImage}
                contentFit="contain"
              />
            </View>
            <Text style={[styles.recordTitle, { color: colors.text }]}>Squat</Text>
            <Text style={[styles.recordValue, { color: colors.text }]}>-</Text>
          </View>

          {/* Record Item: Deadlift */}
          <View style={styles.recordItem}>
            <View style={[styles.recordImageWrapper, { backgroundColor: colors.card }]}>
              <Image
                source={{ uri: 'https://wger.de/media/exercise-images/105/Deadlift-1.png' }}
                style={styles.recordImage}
                contentFit="contain"
              />
            </View>
            <Text style={[styles.recordTitle, { color: colors.text }]}>Deadlift</Text>
            <Text style={[styles.recordValue, { color: colors.text }]}>-</Text>
          </View>
        </View>
      </View>
    </ScrollView>
  );
};

const makeStyles = (colors: any) => StyleSheet.create({
  scrollContent: { paddingBottom: 40 },
  pagerContainer: { marginTop: 20, marginBottom: 10 },
  pagerScroll: { paddingHorizontal: 15, gap: 10 },
  pagerCard: {
    width: width - 30,
    borderRadius: 16,
    borderWidth: 1,
    padding: 18,
    paddingBottom: 12,
    gap: 12,
  },
  cardBigDate: {
    fontFamily: Fonts.bold,
    fontSize: 22,
    marginBottom: 2,
  },
  cardStatsRow: {
    flexDirection: 'row',
    gap: 28,
    marginBottom: 4,
  },
  cardStat: {},
  cardStatLabel: {
    color: colors.textMuted,
    fontFamily: Fonts.regular,
    fontSize: 12,
    marginBottom: 2,
  },
  cardStatValue: {
    fontFamily: Fonts.bold,
    fontSize: 18,
  },
  // Legacy (kept for safety)
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between' },
  cardLabel: { color: colors.textMuted, fontFamily: Fonts.regular, fontSize: 14, marginBottom: 5 },
  cardValue: { fontFamily: Fonts.bold, fontSize: 24 },
  cardSubHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginTop: 5 },
  cardDate: { color: colors.textMuted, fontFamily: Fonts.regular, fontSize: 12 },
  cardTrend: { alignItems: 'flex-end' },
  trendRow: { flexDirection: 'row', alignItems: 'center' },
  trendValue: { color: '#00E676', fontFamily: Fonts.bold, fontSize: 12 },
  trendLabel: { color: colors.textMuted, fontFamily: Fonts.regular, fontSize: 11, marginTop: 2 },
  fakeChartContainer: { justifyContent: 'flex-end' },
  chartLine: { height: 2, width: '100%', position: 'absolute', bottom: 14 },
  chartDotsRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', width: '100%' },
  chartDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: colors.background, borderWidth: 1.5 },
  pagerDots: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 8, marginTop: 15 },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: colors.border },
  calendarSection: { paddingHorizontal: 20, paddingTop: 15 },
  monthTitle: { fontFamily: Fonts.bold, fontSize: 22, marginBottom: 20 },
  shareBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    borderWidth: 1, borderRadius: 20,
    paddingHorizontal: 14, paddingVertical: 7,
  },
  shareBtnText: { fontFamily: Fonts.semiBold, fontSize: 14 },
  streakStatsRow: { flexDirection: 'row', gap: 40, marginBottom: 24 },
  streakStatLabel: { color: colors.textMuted, fontFamily: Fonts.regular, fontSize: 13, marginBottom: 2 },
  streakStatValue: { fontFamily: Fonts.bold, fontSize: 20 },
  calDayHeaderRow: { flexDirection: 'row', justifyContent: 'space-around', marginBottom: 8 },
  calDayHeader: { fontSize: 13, fontFamily: Fonts.regular, width: 36, textAlign: 'center' },
  calWeekRow: { flexDirection: 'row', justifyContent: 'space-around', marginBottom: 10 },
  calCell: { width: 36, height: 36, alignItems: 'center', justifyContent: 'center' },
  calDayCircle: { borderRadius: 18 },
  calDayWorkout: { backgroundColor: colors.text },
  calDayNum: { fontFamily: Fonts.regular, fontSize: 14 },
  calWeekCircle: { width: 28, height: 28, borderRadius: 14, borderWidth: 1 },
  calFlameWrapper: { width: 36, height: 44, alignItems: 'center', justifyContent: 'center', position: 'relative' },
  calFlameNum: { position: 'absolute', bottom: 6, fontFamily: Fonts.bold, fontSize: 12 },
  calendarGridContainer: { flexDirection: 'row' },
  calendarMain: { flex: 1 },
  daysRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 25, paddingRight: 40 },
  dayText: { fontSize: 13, fontFamily: Fonts.regular, width: 20, textAlign: 'center' },
  dotsGrid: { gap: 30 },
  dotsRow: { flexDirection: 'row', justifyContent: 'space-between', paddingRight: 40 },
  calDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: colors.border, alignSelf: 'center' },
  emptyDotSlot: { width: 6, height: 6 },
  calendarTimeline: { width: 40, alignItems: 'center', position: 'relative', marginTop: 20 },
  timelineVerticalLine: { position: 'absolute', top: 5, bottom: 25, width: 2, backgroundColor: colors.border },
  timelineCircle: { width: 16, height: 16, borderRadius: 8, borderWidth: 2, borderColor: colors.border, backgroundColor: colors.background },
  timelineFlameWrapper: { position: 'absolute', bottom: -15, justifyContent: 'center', alignItems: 'center' },
  timelineFlameText: { position: 'absolute', color: colors.background, fontSize: 12, fontFamily: Fonts.bold, bottom: 8 },
  activeGoalSection: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingTop: 10, paddingBottom: 5 },
  activeGoalLeft: { flexDirection: 'row', alignItems: 'center' },
  goalProgressCircle: { width: 44, height: 44, borderRadius: 22, justifyContent: 'center', alignItems: 'center', position: 'relative' },
  goalProgressRing: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, borderRadius: 22, borderWidth: 2 },
  activeGoalInfo: { marginLeft: 15 },
  activeGoalTitle: { fontFamily: Fonts.bold, fontSize: 15 },
  activeGoalSubtitle: { fontFamily: Fonts.regular, fontSize: 13, marginTop: 2 },
  setGoalButton: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20 },
  setGoalText: { color: '#FFFFFF', fontFamily: Fonts.bold, fontSize: 14 },
  sectionDivider: { height: 1, marginVertical: 20 },
  goalSection: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 5 },
  goalTitle: { fontFamily: Fonts.bold, fontSize: 22 },
  addGoalText: { fontFamily: Fonts.semiBold, fontSize: 14 },
  thisWeekSection: { paddingHorizontal: 20, paddingTop: 10 },
  thisMonthSection: { paddingHorizontal: 20 },
  sectionTitle: { fontSize: 24, fontFamily: Fonts.bold, marginBottom: 5 },
  sectionSubtitle: { fontSize: 14, fontFamily: Fonts.regular, marginBottom: 20 },
  bodyImagesContainer: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', height: 300 },
  bodyImageWrapper: { flex: 1, height: '100%', alignItems: 'center', justifyContent: 'center' },
  bodyImage: { width: '100%', height: '100%' },
  radarContainer: { alignItems: 'center', justifyContent: 'center', marginVertical: 20, position: 'relative' },
  radarIconWrapper: { position: 'absolute', width: 40, height: 40, justifyContent: 'center', alignItems: 'center' },
  radarIcon: { width: '100%', height: '100%' },
  radarLabel: { position: 'absolute', fontSize: 10, fontFamily: Fonts.regular, width: 48, textAlign: 'center' },
  focusMoreLink: { alignSelf: 'flex-end', marginTop: 10, marginBottom: 20 },
  focusMoreText: { fontFamily: Fonts.semiBold, fontSize: 14 },
  workoutLogSection: { paddingHorizontal: 20, paddingTop: 10 },
  fullHistoryLink: { alignSelf: 'flex-end', marginBottom: 10 },
  fullHistoryText: { fontFamily: Fonts.semiBold, fontSize: 14 },
  historyList: { gap: 12, marginBottom: 15 },
  historyCard: { padding: 15, borderRadius: 16 },
  historyHeader: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 12 },
  historyIconBox: { width: 36, height: 36, borderRadius: 18, justifyContent: 'center', alignItems: 'center' },
  historyTitle: { fontFamily: Fonts.bold, fontSize: 14 },
  historyDate: { fontFamily: Fonts.regular, fontSize: 11, marginTop: 2 },
  historyStats: { flexDirection: 'row', gap: 20, paddingLeft: 48 },
  historyStat: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  historyStatText: { fontSize: 12, fontFamily: Fonts.semiBold },
  personalRecordsSection: { paddingHorizontal: 20, paddingTop: 10 },
  recordsList: { marginTop: 10 },
  recordItem: { flexDirection: 'row', alignItems: 'center', marginBottom: 20 },
  recordImageWrapper: { width: 60, height: 80, borderRadius: 8, justifyContent: 'center', alignItems: 'center', padding: 5 },
  recordImage: { width: '90%', height: '90%' },
  recordTitle: { flex: 1, marginLeft: 15, fontFamily: Fonts.bold, fontSize: 15 },
  recordValue: { fontFamily: Fonts.regular, fontSize: 20 },
});
