import { Fonts } from '@/constants/theme';
import { useTheme } from '@/context/theme';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter, useNavigation } from 'expo-router';
import { DrawerActions } from '@react-navigation/native';
import React, { useEffect, useRef } from 'react';
import {
  Animated,
  Dimensions,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { ProgressChart } from 'react-native-chart-kit';
import GlassCard from '@/components/GlassCard';
import { useTranslation } from 'react-i18next';

const { width } = Dimensions.get('window');

const QUICK_STATS = [
  { labelKey: 'coach.dashboard.stats.activeClients', value: '12', icon: 'account-group',    color: '#00FF88' },
  { labelKey: 'coach.dashboard.stats.sessionsPerWeek',   value: '8',  icon: 'calendar-check',   color: '#00BFFF' },
  { labelKey: 'coach.dashboard.stats.successRate',  value: '95%',icon: 'trending-up',      color: '#FFD700' },
  { labelKey: 'coach.dashboard.stats.monthlyRevenue', value: '2.4k',icon: 'cash-multiple',   color: '#FF6B6B' },
];

const TODAY_SESSIONS = [
  { id: 's1', time: '09:00', client: 'Alex Dubois',   typeKey: 'coach.dashboard.sessionTypes.musculation', duration: '60 min', status: 'done',    avatar: 'A', color: '#00BFFF' },
  { id: 's2', time: '11:30', client: 'Sophie Martin', typeKey: 'coach.dashboard.sessionTypes.cardio',      duration: '45 min', status: 'current', avatar: 'S', color: '#FF6B6B' },
  { id: 's3', time: '18:00', client: 'Lucas Bernard', typeKey: 'coach.dashboard.sessionTypes.force',       duration: '55 min', status: 'next',    avatar: 'L', color: '#00FF88' },
  { id: 's4', time: '20:00', client: 'Camille Leroy', typeKey: 'coach.dashboard.sessionTypes.hiit',        duration: '40 min', status: 'next',    avatar: 'C', color: '#FFD700' },
];

const STATUS_CONFIG: Record<string, { labelKey: string; color: string; bg: string }> = {
  done:    { labelKey: 'coach.dashboard.status.done',  color: '#A0AAB2', bg: '#A0AAB215' },
  current: { labelKey: 'coach.dashboard.status.inProgress', color: '#00FF88', bg: '#00FF8820' },
  next:    { labelKey: 'coach.dashboard.status.upcoming',   color: '#00BFFF', bg: '#00BFFF18' },
};

const ALERTS = [
  { id: 'a1', icon: 'bell-alert',        color: '#FF6B6B', bg: '#FF6B6B18', text: 'Sophie Martin — pas d\'activité depuis 3 jours' },
  { id: 'a2', icon: 'message-text',      color: '#00BFFF', bg: '#00BFFF18', text: 'Nouveau message de Lucas Bernard' },
  { id: 'a3', icon: 'check-decagram',    color: '#00FF88', bg: '#00FF8820', text: 'Lucas Bernard a atteint son objectif !' },
];

const QUICK_ACTIONS = [
  { labelKey: 'coach.dashboard.quickActions.clients',    icon: 'account-group',      color: '#00BFFF', route: '/(coach)/clients' },
  { labelKey: 'coach.dashboard.quickActions.programs', icon: 'clipboard-list',     color: '#00FF88', route: '/(coach)/programs' },
  { labelKey: 'coach.dashboard.quickActions.messages',   icon: 'message-text',       color: '#FFD700', route: '/(coach)/feedback' },
  { labelKey: 'coach.dashboard.quickActions.nutrition',  icon: 'food-apple',         color: '#FF6B6B', route: '/(coach)/nutrition/nutrition' },
  { labelKey: 'coach.dashboard.quickActions.library',    icon: 'play-box-multiple',  color: '#A78BFA', route: '/(coach)/exercice/library' },
];

// ─── Animated stat card ───────────────────────────────────────────────────────

function StatCard({ stat, index, colors }: { stat: typeof QUICK_STATS[0]; index: number; colors: any }) {
  const { t } = useTranslation();
  const styles = makeStyles(colors);
  const anim = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(anim, { toValue: 1, duration: 400, delay: 100 + index * 80, useNativeDriver: true }).start();
  }, []);
  return (
    <Animated.View style={{ opacity: anim, transform: [{ translateY: anim.interpolate({ inputRange: [0, 1], outputRange: [16, 0] }) }], flex: 1 }}>
      <View style={[styles.statCard, { backgroundColor: colors.backgroundSecondary, borderColor: colors.border }]}>
        <View style={[styles.statIconWrap, { backgroundColor: stat.color + '18' }]}>
          <MaterialCommunityIcons name={stat.icon as any} size={20} color={stat.color} />
        </View>
        <Text style={[styles.statCardValue, { color: colors.text }]}>{stat.value}</Text>
        <Text style={[styles.statCardLabel, { color: colors.textMuted }]}>{t(stat.labelKey)}</Text>
      </View>
    </Animated.View>
  );
}

// ─── Session row ──────────────────────────────────────────────────────────────

function SessionRow({ session, colors, index }: { session: typeof TODAY_SESSIONS[0]; colors: any; index: number }) {
  const router = useRouter();
  const { t } = useTranslation();
  const styles = makeStyles(colors);
  const anim = useRef(new Animated.Value(0)).current;
  const statusCfg = STATUS_CONFIG[session.status];
  const isDone = session.status === 'done';
  useEffect(() => {
    Animated.timing(anim, { toValue: 1, duration: 400, delay: 200 + index * 80, useNativeDriver: true }).start();
  }, []);
  return (
    <Animated.View style={{ opacity: anim, transform: [{ translateX: anim.interpolate({ inputRange: [0, 1], outputRange: [-16, 0] }) }] }}>
      <TouchableOpacity
        style={[styles.sessionRow, {
          backgroundColor: session.status === 'current' ? '#00FF8810' : colors.backgroundSecondary,
          borderColor: session.status === 'current' ? '#00FF8840' : colors.border,
          opacity: isDone ? 0.55 : 1,
        }]}
        activeOpacity={0.75}
        onPress={() => router.push(`/(coach)/seance/${session.id}` as any)}
      >
        {/* Time */}
        <View style={styles.sessionTime}>
          <Text style={[styles.sessionTimeText, { color: isDone ? colors.textMuted : colors.text }]}>{session.time}</Text>
        </View>

        {/* Timeline dot */}
        <View style={styles.timelineCol}>
          <View style={[styles.timelineDot, { backgroundColor: isDone ? colors.border : statusCfg.color }]} />
        </View>

        {/* Avatar */}
        <View style={[styles.sessionAvatar, { backgroundColor: session.color + '20' }]}>
          <Text style={[styles.sessionAvatarText, { color: session.color }]}>{session.avatar}</Text>
        </View>

        {/* Info */}
        <View style={styles.sessionInfo}>
          <Text style={[styles.sessionClient, { color: isDone ? colors.textSecondary : colors.text }]} numberOfLines={1}>{session.client}</Text>
          <View style={styles.sessionMeta}>
            <Text style={[styles.sessionType, { color: colors.textMuted }]}>{t(session.typeKey)}</Text>
            <Text style={[styles.sessionDot, { color: colors.textMuted }]}>·</Text>
            <Text style={[styles.sessionDuration, { color: colors.textMuted }]}>{session.duration}</Text>
          </View>
        </View>

        {/* Status badge */}
        <View style={[styles.sessionBadge, { backgroundColor: statusCfg.bg }]}>
          <Text style={[styles.sessionBadgeText, { color: statusCfg.color }]}>{t(statusCfg.labelKey)}</Text>
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
}

// ─── Main component ───────────────────────────────────────────────────────────

export default function CoachDashboardScreen() {
  const router = useRouter();
  const navigation = useNavigation();
  const { colors } = useTheme();
  const { t, i18n } = useTranslation();
  const styles = makeStyles(colors);
  const TODAY = new Date().toLocaleDateString(i18n.language === 'ar' ? 'ar-AR' : i18n.language === 'en' ? 'en-US' : i18n.language === 'fr' ? 'fr-FR' : i18n.language === 'es' ? 'es-ES' : 'de-DE', { weekday: 'long', day: 'numeric', month: 'long' });

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 700, useNativeDriver: true }),
      Animated.timing(slideAnim, { toValue: 0, duration: 700, useNativeDriver: true }),
    ]).start();
  }, []);

  return (
    <View style={styles.container}>
      {/* Background decorations */}
      <View style={styles.backgroundContainer}>
        <View style={[styles.circle, styles.circle1]} />
        <View style={[styles.circle, styles.circle2]} />
        <View style={[styles.glow, styles.glowRight]} />
      </View>

      <SafeAreaView style={styles.safeArea}>
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <Animated.View style={{ opacity: fadeAnim, transform: [{ translateY: slideAnim }] }}>

            {/* ── Header ──────────────────────────────────── */}
            <View style={styles.header}>
              <TouchableOpacity style={{ marginRight: 14 }} onPress={() => navigation.dispatch(DrawerActions.openDrawer())}>
                <MaterialCommunityIcons name="menu" size={32} color={colors.text} />
              </TouchableOpacity>
              <View style={styles.headerContent}>
                <Text style={styles.greeting}>{t('coach.dashboard.greeting')} 👋</Text>
                <Text style={styles.dateText}>{TODAY.charAt(0).toUpperCase() + TODAY.slice(1)}</Text>
              </View>
              <TouchableOpacity style={[styles.notifBtn, { backgroundColor: colors.backgroundSecondary, borderColor: colors.border }]}>
                <MaterialCommunityIcons name="bell-outline" size={22} color={colors.text} />
                <View style={styles.notifDot} />
              </TouchableOpacity>
              <TouchableOpacity style={styles.avatarBtn} onPress={() => {}}>
                <View style={[styles.coachAvatar, { backgroundColor: '#00FF8820' }]}>
                  <Text style={styles.coachAvatarText}>C</Text>
                </View>
              </TouchableOpacity>
            </View>

            {/* ── Quick Stats 2x2 grid ─────────────────────── */}
            <View style={styles.statsGrid}>
              {QUICK_STATS.map((s, i) => (
                <StatCard key={s.labelKey} stat={s} index={i} colors={colors} />
              ))}
            </View>

            {/* ── Engagement chart ─────────────────────────── */}
            <GlassCard style={styles.chartCard}>
              <View style={styles.chartHeader}>
                <Text style={[styles.sectionTitle, { color: colors.text }]}>{t('coach.dashboard.chart.title')}</Text>
                <View style={styles.chartLegend}>
                  {[
                    { labelKey: 'coach.dashboard.chart.assiduite', color: '#00FF88' },
                    { labelKey: 'coach.dashboard.chart.reussite',  color: '#44AAFF' },
                    { labelKey: 'coach.dashboard.chart.retention', color: '#FFD700' },
                  ].map(l => (
                    <View key={l.labelKey} style={styles.legendItem}>
                      <View style={[styles.legendDot, { backgroundColor: l.color }]} />
                      <Text style={[styles.legendText, { color: colors.textMuted }]}>{t(l.labelKey)}</Text>
                    </View>
                  ))}
                </View>
              </View>
              <View style={{ alignItems: 'center' }}>
                <ProgressChart
                  data={{ labels: [t('coach.dashboard.chart.assiduite'), t('coach.dashboard.chart.reussite'), t('coach.dashboard.chart.retention')], data: [0.85, 0.92, 0.78] }}
                  width={width - 80}
                  height={130}
                  strokeWidth={14}
                  radius={26}
                  chartConfig={{
                    backgroundColor: 'transparent',
                    backgroundGradientFrom: 'transparent',
                    backgroundGradientTo: 'transparent',
                    backgroundGradientFromOpacity: 0,
                    backgroundGradientToOpacity: 0,
                    color: (opacity = 1, index = 0) => {
                      const c = ['rgba(0,255,136,', 'rgba(68,170,255,', 'rgba(255,215,0,'];
                      const i = index !== undefined ? index : 0;
                      return `${c[i % 3]}${opacity})`;
                    },
                    labelColor: () => colors.textMuted,
                  }}
                  hideLegend={false}
                />
              </View>
              <View style={[styles.chartStats, { borderTopColor: colors.border }]}>
                  {[
                    { n: '85%', labelKey: 'coach.dashboard.chart.assiduite', c: '#00FF88' },
                    { n: '92%', labelKey: 'coach.dashboard.chart.reussite',  c: '#44AAFF' },
                    { n: '78%', labelKey: 'coach.dashboard.chart.retention', c: '#FFD700' },
                  ].map(s => (
                    <View key={s.labelKey} style={styles.chartStatItem}>
                      <Text style={[styles.chartStatValue, { color: s.c }]}>{s.n}</Text>
                      <Text style={[styles.chartStatLabel, { color: colors.textMuted }]}>{t(s.labelKey)}</Text>
                  </View>
                ))}
              </View>
            </GlassCard>

            {/* ── Today's sessions ─────────────────────────── */}
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <Text style={[styles.sectionTitle, { color: colors.text }]}>{t('coach.dashboard.sessionsTitle')}</Text>
                <TouchableOpacity 
                  style={[styles.seeAllBtn, { borderColor: colors.border }]}
                  onPress={() => router.push('/(coach)/agenda')}
                >
                  <Text style={[styles.seeAllText, { color: colors.primary }]}>{t('coach.dashboard.seeAll')}</Text>
                  <MaterialCommunityIcons name="chevron-right" size={16} color={colors.primary} />
                </TouchableOpacity>
              </View>

              {TODAY_SESSIONS.map((s, i) => (
                <SessionRow key={s.id} session={s} colors={colors} index={i} />
              ))}
            </View>

            {/* ── Quick actions ────────────────────────────── */}
            <View style={styles.section}>
              <Text style={[styles.sectionTitle, { color: colors.text }]}>{t('coach.dashboard.quickAccess')}</Text>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.quickActionsRow}
              >
                {QUICK_ACTIONS.map((a, i) => (
                  <TouchableOpacity
                    key={a.labelKey}
                    style={[styles.quickActionCard, { backgroundColor: colors.backgroundSecondary, borderColor: colors.border }]}
                    onPress={() => router.push(a.route as any)}
                    activeOpacity={0.75}
                  >
                    <View style={[styles.quickActionIcon, { backgroundColor: a.color + '18' }]}>
                      <MaterialCommunityIcons name={a.icon as any} size={26} color={a.color} />
                    </View>
                    <Text style={[styles.quickActionLabel, { color: colors.text }]}>{t(a.labelKey)}</Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>

            {/* ── Alerts / notifications ───────────────────── */}
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <Text style={[styles.sectionTitle, { color: colors.text }]}>{t('coach.dashboard.alertsTitle')}</Text>
                <View style={[styles.alertBadge, { backgroundColor: '#FF6B6B20' }]}>
                  <Text style={[styles.alertBadgeText, { color: '#FF6B6B' }]}>{ALERTS.length} {t('coach.dashboard.newAlerts')}</Text>
                </View>
              </View>
              {ALERTS.map((alert, i) => (
                <Animated.View
                  key={alert.id}
                  style={{
                    opacity: fadeAnim,
                    transform: [{ translateX: fadeAnim.interpolate({ inputRange: [0, 1], outputRange: [20, 0] }) }],
                  }}
                >
                  <TouchableOpacity
                    style={[styles.alertCard, { backgroundColor: colors.backgroundSecondary, borderColor: colors.border }]}
                    activeOpacity={0.75}
                    onPress={() => router.push('/(coach)/clients')}
                  >
                    <View style={[styles.alertIcon, { backgroundColor: alert.bg }]}>
                      <MaterialCommunityIcons name={alert.icon as any} size={20} color={alert.color} />
                    </View>
                    <Text style={[styles.alertText, { color: colors.text }]} numberOfLines={2}>{alert.text}</Text>
                    <MaterialCommunityIcons name="chevron-right" size={18} color={colors.textMuted} />
                  </TouchableOpacity>
                </Animated.View>
              ))}
            </View>

          </Animated.View>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const makeStyles = (colors: ReturnType<typeof useTheme>['colors']) =>
  StyleSheet.create({
    container: { flex: 1, overflow: 'hidden', backgroundColor: colors.background },
    backgroundContainer: { ...StyleSheet.absoluteFillObject, zIndex: 0 },
    circle: { position: 'absolute', borderRadius: 999 },
    circle1: { width: 320, height: 320, top: -130, right: -100, borderWidth: 2, borderColor: '#00ff8820', opacity: 0.2 },
    circle2: { width: 200, height: 200, bottom: 200, left: -70, borderWidth: 1, borderColor: '#00ff8812', opacity: 0.12 },
    glow: { position: 'absolute', borderRadius: 999 },
    glowRight: { width: 280, height: 280, top: 80, right: -90, backgroundColor: '#00ff8804', shadowColor: '#00ff88', shadowOffset: { width: 0, height: 0 }, shadowOpacity: 0.1, shadowRadius: 50, elevation: 12 },
    safeArea: { flex: 1, zIndex: 1 },
    scrollView: { flex: 1 },
    scrollContent: { paddingBottom: 110 },

    // Header
    header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, paddingTop: 40, paddingBottom: 24 },
    headerContent: { flex: 1 },
    greeting: { fontSize: 22, fontFamily: Fonts.bold, color: colors.text, letterSpacing: -0.3 },
    dateText: { fontSize: 13, color: colors.textSecondary, fontFamily: Fonts.medium, marginTop: 2 },
    notifBtn: { width: 40, height: 40, borderRadius: 12, justifyContent: 'center', alignItems: 'center', borderWidth: 1, marginRight: 8, position: 'relative' },
    notifDot: { position: 'absolute', top: 8, right: 8, width: 8, height: 8, borderRadius: 4, backgroundColor: '#FF6B6B' },
    avatarBtn: {},
    coachAvatar: { width: 40, height: 40, borderRadius: 20, justifyContent: 'center', alignItems: 'center' },
    coachAvatarText: { fontSize: 17, fontFamily: Fonts.bold, color: '#00FF88' },

    // Stats grid
    statsGrid: { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: 20, gap: 10, marginBottom: 20 },
    statCard: { borderRadius: 14, padding: 14, borderWidth: 1, alignItems: 'flex-start', gap: 6, minWidth: (width - 60) / 2 },
    statIconWrap: { width: 36, height: 36, borderRadius: 10, justifyContent: 'center', alignItems: 'center' },
    statCardValue: { fontSize: 22, fontFamily: Fonts.bold },
    statCardLabel: { fontSize: 11, fontFamily: Fonts.medium },

    // Chart card
    chartCard: { marginHorizontal: 20, marginBottom: 24, padding: 18 },
    chartHeader: { marginBottom: 8 },
    chartLegend: { flexDirection: 'row', gap: 12, marginTop: 6 },
    legendItem: { flexDirection: 'row', alignItems: 'center', gap: 4 },
    legendDot: { width: 8, height: 8, borderRadius: 4 },
    legendText: { fontSize: 11, fontFamily: Fonts.medium },
    chartStats: { flexDirection: 'row', justifyContent: 'space-around', paddingTop: 14, borderTopWidth: 1, marginTop: 4 },
    chartStatItem: { alignItems: 'center' },
    chartStatValue: { fontSize: 18, fontFamily: Fonts.bold },
    chartStatLabel: { fontSize: 11, fontFamily: Fonts.medium, marginTop: 2 },

    // Sections
    section: { paddingHorizontal: 20, marginBottom: 24 },
    sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 },
    sectionTitle: { fontSize: 19, fontFamily: Fonts.bold, marginBottom: 14 },
    seeAllBtn: { flexDirection: 'row', alignItems: 'center', gap: 2, paddingHorizontal: 10, paddingVertical: 5, borderRadius: 10, borderWidth: 1 },
    seeAllText: { fontSize: 13, fontFamily: Fonts.semiBold },

    // Sessions
    sessionRow: {
      flexDirection: 'row', alignItems: 'center',
      borderRadius: 14, borderWidth: 1, padding: 12,
      marginBottom: 8, gap: 10,
    },
    sessionTime: { width: 44 },
    sessionTimeText: { fontSize: 13, fontFamily: Fonts.bold, textAlign: 'center' },
    timelineCol: { alignItems: 'center' },
    timelineDot: { width: 10, height: 10, borderRadius: 5 },
    sessionAvatar: { width: 38, height: 38, borderRadius: 19, justifyContent: 'center', alignItems: 'center' },
    sessionAvatarText: { fontSize: 16, fontFamily: Fonts.bold },
    sessionInfo: { flex: 1 },
    sessionClient: { fontSize: 14, fontFamily: Fonts.semiBold, marginBottom: 2 },
    sessionMeta: { flexDirection: 'row', alignItems: 'center', gap: 4 },
    sessionType: { fontSize: 12, fontFamily: Fonts.regular },
    sessionDot: { fontSize: 12 },
    sessionDuration: { fontSize: 12, fontFamily: Fonts.regular },
    sessionBadge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8 },
    sessionBadgeText: { fontSize: 11, fontFamily: Fonts.semiBold },

    // Quick actions
    quickActionsRow: { paddingBottom: 4, gap: 10 },
    quickActionCard: {
      width: 88, alignItems: 'center', paddingVertical: 14,
      borderRadius: 16, borderWidth: 1, gap: 8,
    },
    quickActionIcon: { width: 48, height: 48, borderRadius: 14, justifyContent: 'center', alignItems: 'center' },
    quickActionLabel: { fontSize: 12, fontFamily: Fonts.semiBold },

    // Alerts
    alertBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 10 },
    alertBadgeText: { fontSize: 12, fontFamily: Fonts.bold },
    alertCard: {
      flexDirection: 'row', alignItems: 'center',
      borderRadius: 12, borderWidth: 1, padding: 12,
      marginBottom: 8, gap: 12,
    },
    alertIcon: { width: 40, height: 40, borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
    alertText: { flex: 1, fontSize: 13, fontFamily: Fonts.medium, lineHeight: 18 },
  });
