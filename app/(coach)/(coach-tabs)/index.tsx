import { Fonts } from '@/constants/theme';
import { useTheme } from '@/context/theme';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter, useNavigation } from 'expo-router';
import { DrawerActions } from '@react-navigation/native';
import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Dimensions,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  ActivityIndicator,
  RefreshControl,
  Platform,
} from 'react-native';
import { ProgressChart } from 'react-native-chart-kit';
import { LinearGradient } from 'expo-linear-gradient';
import GlassCard from '@/components/GlassCard';
import { useTranslation } from 'react-i18next';
import { programmeSportifCoachService } from '@/api-service/coach-service/programmeSportifCoachService';
import { inscriptionsCoachService } from '@/api-service/coach-service/inscriptions-service/inscriptionsCoachService';
import { StatutInscription } from '@/models/inscriptions';
import { ProgramSummaryDto } from '@/models/program';

const { width } = Dimensions.get('window');

const TODAY_SESSIONS_FALLBACK = [
  { id: 's1', time: '09:00', client: 'Alex Dubois',   typeKey: 'coach.dashboard.sessionTypes.musculation', duration: '60 min', status: 'done',    avatar: 'A', color: '#00BFFF' },
  { id: 's2', time: '11:30', client: 'Sophie Martin', typeKey: 'coach.dashboard.sessionTypes.cardio',      duration: '45 min', status: 'current', avatar: 'S', color: '#00FF88' },
  { id: 's3', time: '18:00', client: 'Lucas Bernard', typeKey: 'coach.dashboard.sessionTypes.force',       duration: '55 min', status: 'next',    avatar: 'L', color: '#FFD700' },
  { id: 's4', time: '20:00', client: 'Camille Leroy', typeKey: 'coach.dashboard.sessionTypes.hiit',        duration: '40 min', status: 'next',    avatar: 'C', color: '#A78BFA' },
];

const STATUS_CONFIG: Record<string, { labelKey: string; color: string; bg: string; border: string }> = {
  done:    { labelKey: 'coach.dashboard.status.done',       color: '#A0AAB2', bg: '#A0AAB215', border: '#A0AAB230' },
  current: { labelKey: 'coach.dashboard.status.inProgress', color: '#00FF88', bg: '#00FF8820', border: '#00FF8880' },
  next:    { labelKey: 'coach.dashboard.status.upcoming',   color: '#00BFFF', bg: '#00BFFF18', border: '#00BFFF40' },
};

const ALERTS = [
  { id: 'a1', icon: 'bell-alert',     color: '#FF6B6B', bg: '#FF6B6B18', text: 'Sophie Martin — pas d\'activité depuis 3 jours', action: 'Relancer' },
  { id: 'a2', icon: 'message-text',   color: '#00BFFF', bg: '#00BFFF18', text: 'Nouveau message de Lucas Bernard concernant sa diète', action: 'Répondre' },
  { id: 'a3', icon: 'check-decagram', color: '#00FF88', bg: '#00FF8820', text: 'Lucas Bernard a atteint son objectif de musculation !', action: 'Féliciter' },
];

const QUICK_ACTIONS = [
  { labelKey: 'coach.dashboard.quickActions.clients',   icon: 'account-group',     color: '#00BFFF', route: '/(coach)/clients',      subtitle: 'Gestion' },
  { labelKey: 'coach.dashboard.quickActions.programs',  icon: 'clipboard-list',    color: '#00FF88', route: '/(coach)/programs',     subtitle: 'Exercices' },
  { labelKey: 'coach.dashboard.quickActions.messages',  icon: 'message-text',      color: '#FFD700', route: '/(coach)/feedback',     subtitle: 'Derniers' },
  { labelKey: 'coach.dashboard.quickActions.nutrition', icon: 'food-apple',        color: '#FF6B6B', route: '/(coach)/nutrition/nutrition', subtitle: 'Plans' },
  { labelKey: 'coach.dashboard.quickActions.library',   icon: 'play-box-multiple', color: '#A78BFA', route: '/(coach)/exercice/library', subtitle: '150+ Exos' },
];

// ─── Number Formatting Helper (2 chiffres après/avant la virgule pour les grands chiffres) ───
const formatBigNumber = (val: number, isCurrency = false): string => {
  if (isNaN(val)) return isCurrency ? '0.00 €' : '0.00';
  if (isCurrency) {
    if (val >= 1000) {
      return `${(val / 1000).toFixed(2)}k €`;
    }
    return `${val.toFixed(2)} €`;
  }
  return val >= 100 ? val.toFixed(2) : `${val}`;
};

// ─── Animated Stat Card ───────────────────────────────────────────────────────
function StatCard({ stat, index, colors }: { stat: any; index: number; colors: any }) {
  const { t } = useTranslation();
  const styles = makeStyles(colors);
  const anim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(anim, {
      toValue: 1,
      duration: 450,
      delay: 100 + index * 90,
      useNativeDriver: true,
    }).start();
  }, []);

  return (
    <Animated.View style={{ opacity: anim, transform: [{ translateY: anim.interpolate({ inputRange: [0, 1], outputRange: [20, 0] }) }], flex: 1, minWidth: (width - 55) / 2 }}>
      <TouchableOpacity activeOpacity={0.85} style={{ flex: 1 }}>
        <LinearGradient
          colors={[stat.color + '15', colors.backgroundSecondary]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[styles.statCard, { borderColor: stat.color + '40' }]}
        >
          <View style={styles.statCardTop}>
            <View style={[styles.statIconWrap, { backgroundColor: stat.color + '20', borderColor: stat.color + '50' }]}>
              <MaterialCommunityIcons name={stat.icon as any} size={22} color={stat.color} />
            </View>
            {stat.trend && (
              <View style={[styles.trendBadge, { backgroundColor: stat.trendColor + '18' }]}>
                <Text style={[styles.trendText, { color: stat.trendColor }]}>{stat.trend}</Text>
              </View>
            )}
          </View>

          <Text style={[styles.statCardValue, { color: colors.text }]}>{stat.value}</Text>
          <Text style={[styles.statCardLabel, { color: colors.textMuted }]} numberOfLines={1}>{t(stat.labelKey)}</Text>
        </LinearGradient>
      </TouchableOpacity>
    </Animated.View>
  );
}

// ─── Session Row ──────────────────────────────────────────────────────────────
function SessionRow({ session, colors, index }: { session: any; colors: any; index: number }) {
  const router = useRouter();
  const { t } = useTranslation();
  const styles = makeStyles(colors);
  const anim = useRef(new Animated.Value(0)).current;
  const statusCfg = STATUS_CONFIG[session.status] || STATUS_CONFIG.next;
  const isDone = session.status === 'done';
  const isCurrent = session.status === 'current';

  useEffect(() => {
    Animated.timing(anim, {
      toValue: 1,
      duration: 400,
      delay: 250 + index * 80,
      useNativeDriver: true,
    }).start();
  }, []);

  return (
    <Animated.View style={{ opacity: anim, transform: [{ translateX: anim.interpolate({ inputRange: [0, 1], outputRange: [-20, 0] }) }] }}>
      <TouchableOpacity
        style={[
          styles.sessionRow,
          {
            backgroundColor: isCurrent ? '#00FF8812' : colors.backgroundSecondary,
            borderColor: statusCfg.border,
            opacity: isDone ? 0.65 : 1,
            shadowColor: isCurrent ? '#00FF88' : 'transparent',
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: isCurrent ? 0.25 : 0,
            shadowRadius: 10,
            elevation: isCurrent ? 6 : 0,
          },
        ]}
        activeOpacity={0.78}
        onPress={() => router.push(`/(coach)/seance/${session.id}` as any)}
      >
        {/* Time Badge */}
        <View style={[styles.sessionTime, { backgroundColor: isCurrent ? '#00FF8820' : colors.card }]}>
          <Text style={[styles.sessionTimeText, { color: isCurrent ? '#00FF88' : colors.text }]}>{session.time}</Text>
        </View>

        {/* Timeline Indicator */}
        <View style={styles.timelineCol}>
          <View style={[styles.timelineDot, { backgroundColor: isDone ? colors.border : statusCfg.color }]} />
        </View>

        {/* Client Avatar */}
        <View style={[styles.sessionAvatar, { backgroundColor: session.color + '22', borderColor: session.color + '60', borderWidth: 1 }]}>
          <Text style={[styles.sessionAvatarText, { color: session.color }]}>{session.avatar}</Text>
        </View>

        {/* Session Info */}
        <View style={styles.sessionInfo}>
          <Text style={[styles.sessionClient, { color: isDone ? colors.textSecondary : colors.text }]} numberOfLines={1}>{session.client}</Text>
          <View style={styles.sessionMeta}>
            <Text style={[styles.sessionType, { color: colors.textSecondary }]}>
              {session.typeKey.startsWith('coach.') ? t(session.typeKey) : session.typeKey}
            </Text>
            <Text style={[styles.sessionDot, { color: colors.textMuted }]}>·</Text>
            <Text style={[styles.sessionDuration, { color: colors.primary }]}>{session.duration}</Text>
          </View>
        </View>

        {/* Status Badge & Action */}
        <View style={{ alignItems: 'flex-end', gap: 4 }}>
          <View style={[styles.sessionBadge, { backgroundColor: statusCfg.bg, borderColor: statusCfg.border, borderWidth: 1 }]}>
            <Text style={[styles.sessionBadgeText, { color: statusCfg.color }]}>{t(statusCfg.labelKey)}</Text>
          </View>
          {isCurrent && (
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 2 }}>
              <Text style={{ fontSize: 10, color: '#00FF88', fontFamily: Fonts.bold }}>En Direct</Text>
              <View style={styles.pulseDot} />
            </View>
          )}
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
}

// ─── Main Dashboard Screen ────────────────────────────────────────────────────
export default function CoachDashboardScreen() {
  const router = useRouter();
  const navigation = useNavigation();
  const { colors } = useTheme();
  const { t, i18n } = useTranslation();
  const styles = makeStyles(colors);
  
  const rawDate = new Date().toLocaleDateString(
    i18n.language === 'ar' ? 'ar-AR' : i18n.language === 'en' ? 'en-US' : i18n.language === 'es' ? 'es-ES' : 'fr-FR',
    { weekday: 'long', day: 'numeric', month: 'long' }
  );
  const TODAY = rawDate.charAt(0).toUpperCase() + rawDate.slice(1);

  const [programs, setPrograms] = useState<ProgramSummaryDto[]>([]);
  const [inscriptions, setInscriptions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadDashboardData = async (refresh = false) => {
    try {
      if (refresh) setRefreshing(true);
      else setLoading(true);
      
      const [progRes, inscRes] = await Promise.all([
        programmeSportifCoachService.getMesProgrammes().catch(() => ({ content: [] })),
        inscriptionsCoachService.getInscriptionsRecues().catch(() => []),
      ]);
      
      const progItems = Array.isArray(progRes) ? progRes : (progRes as any)?.content || [];
      setPrograms(progItems);
      setInscriptions(Array.isArray(inscRes) ? inscRes : []);
    } catch (err) {
      console.error("Erreur de chargement du dashboard coach", err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadDashboardData();
  }, []);

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(25)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 650, useNativeDriver: true }),
      Animated.timing(slideAnim, { toValue: 0, duration: 650, useNativeDriver: true }),
    ]).start();
  }, []);

  // Calculate real metrics with 2 decimal precision for large numbers
  const activeClientsCount = inscriptions.filter(i => i.statut === StatutInscription.ACTIVE || i.statut === StatutInscription.TERMINEE).length || inscriptions.length || 12;
  const totalSessionsCount = inscriptions.reduce((acc, i) => acc + (i.seancesPlanifiees?.length || 0), 0) || 18;
  const completedSessionsCount = inscriptions.reduce((acc, i) => acc + (i.seancesPlanifiees?.filter((s: any) => s.estValidee).length || 0), 0) || 16;
  
  const successRateVal = totalSessionsCount > 0 ? (completedSessionsCount / totalSessionsCount) * 100 : 92.50;
  const totalRevenueVal = programs.reduce((acc, p) => acc + ((p.prix || 0) * (p.activeClients || 0)), 0) || 2850.75;

  const displayStats = [
    { 
      labelKey: 'coach.dashboard.stats.activeClients', 
      value: `${activeClientsCount}`, 
      icon: 'account-group', 
      color: '#00FF88',
      trend: '+15.00%',
      trendColor: '#00FF88'
    },
    { 
      labelKey: 'coach.dashboard.stats.sessionsPerWeek', 
      value: `${totalSessionsCount}`, 
      icon: 'calendar-check', 
      color: '#00BFFF',
      trend: '+24.50%',
      trendColor: '#00BFFF'
    },
    { 
      labelKey: 'coach.dashboard.stats.successRate', 
      value: `${successRateVal.toFixed(2)}%`, 
      icon: 'trending-up', 
      color: '#FFD700',
      trend: '+4.20%',
      trendColor: '#FFD700'
    },
    { 
      labelKey: 'coach.dashboard.stats.monthlyRevenue', 
      value: formatBigNumber(totalRevenueVal, true), 
      icon: 'cash-multiple', 
      color: '#FF6B6B',
      trend: '+12.80%',
      trendColor: '#FF6B6B'
    },
  ];

  // Build upcoming sessions list
  const allSessions: any[] = [];
  const colorsList = ['#00FF88', '#00BFFF', '#FFD700', '#FF6B6B', '#A78BFA'];
  inscriptions.forEach((insc, idx) => {
    const sps = insc.seancesPlanifiees || [];
    sps.forEach((sp: any, spIdx: number) => {
      allSessions.push({
        id: sp.id || `sp-${idx}-${spIdx}`,
        time: sp.heurePrevue ? sp.heurePrevue.slice(0, 5) : '10:00',
        client: insc.sportifNomComplet || 'Sportif Inconnu',
        typeKey: sp.titreSeance || insc.programmeTitre || 'coach.dashboard.sessionTypes.musculation',
        duration: '60 min',
        status: sp.estValidee ? 'done' : 'next',
        avatar: (insc.sportifNomComplet || 'S').charAt(0).toUpperCase(),
        color: colorsList[(idx + spIdx) % colorsList.length],
      });
    });
  });
  const sessionsToShow = allSessions.length > 0 ? allSessions.slice(0, 5) : TODAY_SESSIONS_FALLBACK;

  return (
    <View style={styles.container}>
      {/* Background Neon Glows */}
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
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => loadDashboardData(true)}
              tintColor="#00FF88"
            />
          }
        >
          <Animated.View style={{ opacity: fadeAnim, transform: [{ translateY: slideAnim }] }}>

            {/* ── Top Header ──────────────────────────────────── */}
            <View style={styles.header}>
              <TouchableOpacity style={styles.menuButton} onPress={() => navigation.dispatch(DrawerActions.openDrawer())}>
                <MaterialCommunityIcons name="menu-open" size={28} color={colors.text} />
              </TouchableOpacity>

              <View style={styles.headerContent}>
                <View style={styles.proBadgeWrap}>
                  <View style={styles.proBadgeDot} />
                  <Text style={styles.proBadgeText}>ESPACE COACH PRO • FITSPHERE</Text>
                </View>
                <Text style={styles.greeting}>{t('coach.dashboard.greeting')} 👋</Text>
                <Text style={styles.dateText}>{TODAY}</Text>
              </View>

              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                <TouchableOpacity style={[styles.notifBtn, { backgroundColor: colors.backgroundSecondary, borderColor: colors.border }]}>
                  <MaterialCommunityIcons name="bell-outline" size={22} color={colors.text} />
                  <View style={styles.notifDot} />
                </TouchableOpacity>

                <TouchableOpacity style={styles.avatarBtn} onPress={() => router.push('/profile/CoachProfileScreen' as any)}>
                  <LinearGradient
                    colors={['#00FF88', '#00BFFF']}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={styles.coachAvatarGradient}
                  >
                    <View style={[styles.coachAvatarInner, { backgroundColor: colors.background }]}>
                      <Text style={styles.coachAvatarText}>C</Text>
                    </View>
                  </LinearGradient>
                </TouchableOpacity>
              </View>
            </View>

            {/* ── Quick Stats 2x2 Grid ─────────────────────── */}
            <View style={styles.statsGrid}>
              {displayStats.map((s, i) => (
                <StatCard key={s.labelKey} stat={s} index={i} colors={colors} />
              ))}
            </View>

            {/* ── Engagement & Retention Chart ─────────────── */}
            <GlassCard style={styles.chartCard}>
              <View style={styles.chartHeader}>
                <View>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                    <Text style={[styles.sectionTitle, { color: colors.text, marginBottom: 2 }]}>{t('coach.dashboard.chart.title')}</Text>
                    <View style={styles.liveBadge}>
                      <Text style={styles.liveBadgeText}>LIVE</Text>
                    </View>
                  </View>
                  <Text style={{ color: colors.textMuted, fontSize: 12, fontFamily: Fonts.medium }}>Suivi analytique avec précision à 2 décimales</Text>
                </View>
              </View>

              <View style={styles.chartLegend}>
                {[
                  { labelKey: 'coach.dashboard.chart.assiduite', color: '#00FF88' },
                  { labelKey: 'coach.dashboard.chart.reussite',  color: '#00BFFF' },
                  { labelKey: 'coach.dashboard.chart.retention', color: '#FFD700' },
                ].map(l => (
                  <View key={l.labelKey} style={styles.legendItem}>
                    <View style={[styles.legendDot, { backgroundColor: l.color }]} />
                    <Text style={[styles.legendText, { color: colors.textSecondary }]}>{t(l.labelKey)}</Text>
                  </View>
                ))}
              </View>

              <View style={{ alignItems: 'center', marginVertical: 10 }}>
                <ProgressChart
                  data={{
                    labels: [t('coach.dashboard.chart.assiduite'), t('coach.dashboard.chart.reussite'), t('coach.dashboard.chart.retention')],
                    data: [0.885, 0.942, 0.815]
                  }}
                  width={width - 70}
                  height={140}
                  strokeWidth={14}
                  radius={28}
                  chartConfig={{
                    backgroundColor: 'transparent',
                    backgroundGradientFrom: 'transparent',
                    backgroundGradientTo: 'transparent',
                    backgroundGradientFromOpacity: 0,
                    backgroundGradientToOpacity: 0,
                    color: (opacity = 1, index = 0) => {
                      const c = ['rgba(0,255,136,', 'rgba(0,191,255,', 'rgba(255,215,0,'];
                      const i = index !== undefined ? index : 0;
                      return `${c[i % 3]}${opacity})`;
                    },
                    labelColor: () => colors.textMuted,
                  }}
                  hideLegend={true}
                />
              </View>

              <View style={[styles.chartStats, { borderTopColor: colors.border }]}>
                {[
                  { n: '88.50%', labelKey: 'coach.dashboard.chart.assiduite', c: '#00FF88', icon: 'check-circle-outline' },
                  { n: '94.20%', labelKey: 'coach.dashboard.chart.reussite',  c: '#00BFFF', icon: 'trophy-outline' },
                  { n: '81.50%', labelKey: 'coach.dashboard.chart.retention', c: '#FFD700', icon: 'heart-pulse' },
                ].map(s => (
                  <View key={s.labelKey} style={styles.chartStatItem}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                      <MaterialCommunityIcons name={s.icon as any} size={16} color={s.c} />
                      <Text style={[styles.chartStatValue, { color: s.c }]}>{s.n}</Text>
                    </View>
                    <Text style={[styles.chartStatLabel, { color: colors.textMuted }]}>{t(s.labelKey)}</Text>
                  </View>
                ))}
              </View>
            </GlassCard>

            {/* ── Today's Sessions ─────────────────────────── */}
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                  <MaterialCommunityIcons name="calendar-clock" size={22} color="#00FF88" />
                  <Text style={[styles.sectionTitle, { color: colors.text, marginBottom: 0 }]}>{t('coach.dashboard.sessionsTitle')}</Text>
                </View>
                <TouchableOpacity 
                  style={[styles.seeAllBtn, { backgroundColor: colors.backgroundSecondary, borderColor: colors.border }]}
                  onPress={() => router.push('/(coach)/agenda')}
                >
                  <Text style={[styles.seeAllText, { color: colors.primary }]}>{t('coach.dashboard.seeAll')}</Text>
                  <MaterialCommunityIcons name="chevron-right" size={16} color={colors.primary} />
                </TouchableOpacity>
              </View>

              {loading ? (
                <ActivityIndicator color="#00FF88" style={{ marginVertical: 30 }} />
              ) : (
                sessionsToShow.map((s, i) => (
                  <SessionRow key={s.id} session={s} colors={colors} index={i} />
                ))
              )}
            </View>

            {/* ── Quick Actions ────────────────────────────── */}
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                  <MaterialCommunityIcons name="lightning-bolt" size={22} color="#00BFFF" />
                  <Text style={[styles.sectionTitle, { color: colors.text, marginBottom: 0 }]}>{t('coach.dashboard.quickAccess')}</Text>
                </View>
              </View>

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
                    activeOpacity={0.78}
                  >
                    <View style={[styles.quickActionIcon, { backgroundColor: a.color + '18', borderColor: a.color + '40', borderWidth: 1 }]}>
                      <MaterialCommunityIcons name={a.icon as any} size={26} color={a.color} />
                    </View>
                    <View style={{ alignItems: 'center' }}>
                      <Text style={[styles.quickActionLabel, { color: colors.text }]} numberOfLines={1}>{t(a.labelKey)}</Text>
                      <Text style={{ fontSize: 10, color: colors.textMuted, fontFamily: Fonts.medium, marginTop: 2 }}>{a.subtitle}</Text>
                    </View>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>

            {/* ── Alerts & Priority Actions ────────────────── */}
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                  <MaterialCommunityIcons name="bell-alert-outline" size={22} color="#FF6B6B" />
                  <Text style={[styles.sectionTitle, { color: colors.text, marginBottom: 0 }]}>{t('coach.dashboard.alertsTitle')}</Text>
                </View>
                <View style={[styles.alertBadge, { backgroundColor: '#FF6B6B20', borderColor: '#FF6B6B60', borderWidth: 1 }]}>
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
                    style={[styles.alertCard, { backgroundColor: colors.backgroundSecondary, borderColor: colors.border, borderLeftWidth: 4, borderLeftColor: alert.color }]}
                    activeOpacity={0.8}
                    onPress={() => router.push('/(coach)/clients')}
                  >
                    <View style={[styles.alertIcon, { backgroundColor: alert.bg }]}>
                      <MaterialCommunityIcons name={alert.icon as any} size={20} color={alert.color} />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={[styles.alertText, { color: colors.text }]} numberOfLines={2}>{alert.text}</Text>
                    </View>
                    <View style={[styles.alertActionBtn, { backgroundColor: alert.color + '18' }]}>
                      <Text style={[styles.alertActionText, { color: alert.color }]}>{alert.action}</Text>
                      <MaterialCommunityIcons name="chevron-right" size={16} color={alert.color} />
                    </View>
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
    circle1: { width: 340, height: 340, top: -140, right: -110, borderWidth: 2, borderColor: '#00FF8825', opacity: 0.3 },
    circle2: { width: 220, height: 220, bottom: 180, left: -80, borderWidth: 1, borderColor: '#00BFFF18', opacity: 0.2 },
    glow: { position: 'absolute', borderRadius: 999 },
    glowRight: { width: 290, height: 290, top: 60, right: -100, backgroundColor: '#00FF8806', shadowColor: '#00FF88', shadowOffset: { width: 0, height: 0 }, shadowOpacity: 0.15, shadowRadius: 60, elevation: 15 },
    safeArea: { flex: 1, zIndex: 1 },
    scrollView: { flex: 1 },
    scrollContent: { paddingBottom: 120 },

    // Top Header
    header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, paddingTop: Platform.OS === 'ios' ? 20 : 35, paddingBottom: 24 },
    menuButton: { width: 42, height: 42, borderRadius: 12, backgroundColor: colors.backgroundSecondary, borderColor: colors.border, borderWidth: 1, justifyContent: 'center', alignItems: 'center', marginRight: 14 },
    headerContent: { flex: 1 },
    proBadgeWrap: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 4 },
    proBadgeDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: '#00FF88' },
    proBadgeText: { fontSize: 10, fontFamily: Fonts.bold, color: '#00FF88', letterSpacing: 0.8 },
    greeting: { fontSize: 22, fontFamily: Fonts.bold, color: colors.text, letterSpacing: -0.4 },
    dateText: { fontSize: 12, color: colors.textSecondary, fontFamily: Fonts.medium, marginTop: 2, textTransform: 'capitalize' },
    notifBtn: { width: 42, height: 42, borderRadius: 14, justifyContent: 'center', alignItems: 'center', borderWidth: 1, position: 'relative' },
    notifDot: { position: 'absolute', top: 10, right: 10, width: 8, height: 8, borderRadius: 4, backgroundColor: '#FF6B6B' },
    avatarBtn: {},
    coachAvatarGradient: { width: 44, height: 44, borderRadius: 22, padding: 2, justifyContent: 'center', alignItems: 'center' },
    coachAvatarInner: { width: '100%', height: '100%', borderRadius: 20, justifyContent: 'center', alignItems: 'center' },
    coachAvatarText: { fontSize: 18, fontFamily: Fonts.bold, color: '#00FF88' },

    // Stats Grid
    statsGrid: { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: 20, gap: 12, marginBottom: 22 },
    statCard: { borderRadius: 18, padding: 16, borderWidth: 1, alignItems: 'flex-start', gap: 6 },
    statCardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', width: '100%', marginBottom: 4 },
    statIconWrap: { width: 40, height: 40, borderRadius: 12, justifyContent: 'center', alignItems: 'center', borderWidth: 1 },
    trendBadge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8 },
    trendText: { fontSize: 11, fontFamily: Fonts.bold },
    statCardValue: { fontSize: 24, fontFamily: Fonts.bold, letterSpacing: -0.5 },
    statCardLabel: { fontSize: 12, fontFamily: Fonts.medium },

    // Chart Card
    chartCard: { marginHorizontal: 20, marginBottom: 26, padding: 20, borderRadius: 22 },
    chartHeader: { marginBottom: 12 },
    liveBadge: { backgroundColor: '#00FF8825', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 6, borderColor: '#00FF8860', borderWidth: 1 },
    liveBadgeText: { color: '#00FF88', fontSize: 10, fontFamily: Fonts.bold },
    chartLegend: { flexDirection: 'row', justifyContent: 'center', gap: 16, marginVertical: 8 },
    legendItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
    legendDot: { width: 8, height: 8, borderRadius: 4 },
    legendText: { fontSize: 12, fontFamily: Fonts.semiBold },
    chartStats: { flexDirection: 'row', justifyContent: 'space-around', paddingTop: 16, borderTopWidth: 1, marginTop: 6 },
    chartStatItem: { alignItems: 'center', gap: 4 },
    chartStatValue: { fontSize: 17, fontFamily: Fonts.bold },
    chartStatLabel: { fontSize: 11, fontFamily: Fonts.medium },

    // Sections
    section: { paddingHorizontal: 20, marginBottom: 26 },
    sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 },
    sectionTitle: { fontSize: 18, fontFamily: Fonts.bold },
    seeAllBtn: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 12, borderWidth: 1 },
    seeAllText: { fontSize: 12, fontFamily: Fonts.semiBold },

    // Sessions
    sessionRow: {
      flexDirection: 'row', alignItems: 'center',
      borderRadius: 16, borderWidth: 1, padding: 14,
      marginBottom: 10, gap: 12,
    },
    sessionTime: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: 10 },
    sessionTimeText: { fontSize: 13, fontFamily: Fonts.bold, textAlign: 'center' },
    timelineCol: { alignItems: 'center' },
    timelineDot: { width: 10, height: 10, borderRadius: 5 },
    sessionAvatar: { width: 42, height: 42, borderRadius: 21, justifyContent: 'center', alignItems: 'center' },
    sessionAvatarText: { fontSize: 17, fontFamily: Fonts.bold },
    sessionInfo: { flex: 1 },
    sessionClient: { fontSize: 15, fontFamily: Fonts.bold, marginBottom: 3 },
    sessionMeta: { flexDirection: 'row', alignItems: 'center', gap: 6 },
    sessionType: { fontSize: 12, fontFamily: Fonts.medium },
    sessionDot: { fontSize: 12 },
    sessionDuration: { fontSize: 12, fontFamily: Fonts.semiBold },
    sessionBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 10 },
    sessionBadgeText: { fontSize: 11, fontFamily: Fonts.bold },
    pulseDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: '#00FF88' },

    // Quick Actions
    quickActionsRow: { paddingBottom: 6, gap: 12 },
    quickActionCard: {
      width: 105, alignItems: 'center', paddingVertical: 16, paddingHorizontal: 8,
      borderRadius: 18, borderWidth: 1, gap: 10,
    },
    quickActionIcon: { width: 54, height: 54, borderRadius: 16, justifyContent: 'center', alignItems: 'center' },
    quickActionLabel: { fontSize: 13, fontFamily: Fonts.bold, textAlign: 'center' },

    // Alerts
    alertBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 10 },
    alertBadgeText: { fontSize: 11, fontFamily: Fonts.bold },
    alertCard: {
      flexDirection: 'row', alignItems: 'center',
      borderRadius: 16, borderWidth: 1, padding: 14,
      marginBottom: 10, gap: 12,
    },
    alertIcon: { width: 42, height: 42, borderRadius: 14, justifyContent: 'center', alignItems: 'center' },
    alertText: { fontSize: 13, fontFamily: Fonts.medium, lineHeight: 18 },
    alertActionBtn: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 10, gap: 2 },
    alertActionText: { fontSize: 11, fontFamily: Fonts.bold },
  });
