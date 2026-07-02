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
import { useRouter } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Fonts } from '@/constants/theme';
import { useTheme } from '@/context/theme';
import { LineChart, BarChart } from 'react-native-gifted-charts';
import GlassCard from '@/components/GlassCard';
import { useTranslation } from 'react-i18next';

const { width } = Dimensions.get('window');

const MONTHLY_REVENUE_DATA = {
  labels: ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Jun'],
  datasets: [{ data: [1200, 1800, 2400, 2100, 2800, 3200] }],
};

const REVENUE_BREAKDOWN = [
  { labelKey: 'coach.analytics.revenue.programs', value: '€2,450', pct: 45, color: '#00FF88' },
  { labelKey: 'coach.analytics.revenue.sessions', value: '€1,820', pct: 33, color: '#00BFFF' },
  { labelKey: 'coach.analytics.revenue.nutrition', value: '€980',  pct: 18, color: '#FFD700' },
  { labelKey: 'coach.analytics.revenue.other',     value: '€220',  pct: 4,  color: '#A78BFA' },
];

const QUICK_STATS = [
  { labelKey: 'coach.analytics.stats.totalRevenue', value: '€5,470', icon: 'cash-multiple',    color: '#00FF88', delta: '+12%' },
  { labelKey: 'coach.analytics.stats.monthlyRevenue', value: '€3,200', icon: 'trending-up',     color: '#00BFFF', delta: '+8%' },
  { labelKey: 'coach.analytics.stats.activeClients',  value: '28',    icon: 'account-group',    color: '#FFD700', delta: '+4' },
  { labelKey: 'coach.analytics.stats.newClients',     value: '7',     icon: 'account-plus',     color: '#FF6B6B', delta: '+2' },
];

const RECENT_TRANSACTIONS = [
  { id: 't1', client: 'Alex Dubois',   plan: 'Programme 6 sem.', amount: '€180', date: '28 Mai', status: 'completed', color: '#00FF88' },
  { id: 't2', client: 'Sophie Martin', plan: 'Nutrition Pro',    amount: '€120', date: '27 Mai', status: 'completed', color: '#00FF88' },
  { id: 't3', client: 'Lucas Bernard', plan: 'Session HIIT x8',  amount: '€240', date: '26 Mai', status: 'pending',   color: '#FFD700' },
  { id: 't4', client: 'Camille Leroy', plan: 'Coaching 1 mois',  amount: '€350', date: '25 Mai', status: 'pending',   color: '#FFD700' },
  { id: 't5', client: 'Emma Petit',    plan: 'Programme 4 sem.', amount: '€140', date: '24 Mai', status: 'completed', color: '#00FF88' },
];

const STATUS_LABELS: Record<string, { label: string; color: string }> = {
  completed: { label: 'Payé',      color: '#00FF88' },
  pending:   { label: 'En attente', color: '#FFD700' },
  failed:    { label: 'Échoué',     color: '#FF6B6B' },
};

function RevenueBar({ item, index, colors, t }: { item: typeof REVENUE_BREAKDOWN[0]; index: number; colors: any; t: any }) {
  const anim = useRef(new Animated.Value(0)).current;
  const styles = makeStyles(colors);
  useEffect(() => {
    Animated.timing(anim, {
      toValue: 1, duration: 600, delay: 200 + index * 100, useNativeDriver: false,
    }).start();
  }, []);

  const widthAnim = anim.interpolate({
    inputRange: [0, 1], outputRange: ['0%', `${item.pct}%`],
  });

  return (
    <View style={styles.revenueBarRow}>
      <Text style={[styles.revenueBarLabel, { color: colors.textSecondary }]}>{t(item.labelKey)}</Text>
      <View style={[styles.revenueBarTrack, { backgroundColor: colors.card }]}>
        <Animated.View
          style={[styles.revenueBarFill, { width: widthAnim as any, backgroundColor: item.color }]}
        />
      </View>
      <Text style={[styles.revenueBarValue, { color: colors.text }]}>{item.value}</Text>
    </View>
  );
}

function StatCard({ stat, index, colors }: { stat: typeof QUICK_STATS[0]; index: number; colors: any }) {
  const { t } = useTranslation();
  const styles = makeStyles(colors);
  const anim = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(anim, {
      toValue: 1, duration: 400, delay: 100 + index * 80, useNativeDriver: true,
    }).start();
  }, []);

  return (
    <Animated.View style={{ opacity: anim, transform: [{ translateY: anim.interpolate({ inputRange: [0, 1], outputRange: [16, 0] }) }], flex: 1 }}>
      <View style={[styles.statCard, { backgroundColor: colors.backgroundSecondary, borderColor: colors.border }]}>
        <View style={styles.statCardTop}>
          <View style={[styles.statIconWrap, { backgroundColor: stat.color + '18' }]}>
            <MaterialCommunityIcons name={stat.icon as any} size={20} color={stat.color} />
          </View>
          <Text style={[styles.statDelta, { color: stat.color }]}>{stat.delta}</Text>
        </View>
        <Text style={[styles.statCardValue, { color: colors.text }]}>{stat.value}</Text>
        <Text style={[styles.statCardLabel, { color: colors.textMuted }]}>{t(stat.labelKey)}</Text>
      </View>
    </Animated.View>
  );
}

function TransactionRow({ tx, colors, index }: { tx: typeof RECENT_TRANSACTIONS[0]; colors: any; index: number }) {
  const anim = useRef(new Animated.Value(0)).current;
  const styles = makeStyles(colors);
  const status = STATUS_LABELS[tx.status] ?? { label: tx.status, color: colors.primary };
  useEffect(() => {
    Animated.timing(anim, {
      toValue: 1, duration: 400, delay: 200 + index * 80, useNativeDriver: true,
    }).start();
  }, []);

  return (
    <Animated.View style={{ opacity: anim, transform: [{ translateX: anim.interpolate({ inputRange: [0, 1], outputRange: [-16, 0] }) }] }}>
      <View style={[styles.txRow, { backgroundColor: colors.backgroundSecondary, borderColor: colors.border }]}>
        <View style={[styles.txAvatar, { backgroundColor: tx.color + '20' }]}>
          <Text style={[styles.txAvatarText, { color: tx.color }]}>{tx.client.charAt(0)}</Text>
        </View>
        <View style={styles.txInfo}>
          <Text style={[styles.txClient, { color: colors.text }]} numberOfLines={1}>{tx.client}</Text>
          <Text style={[styles.txPlan, { color: colors.textMuted }]}>{tx.plan} · {tx.date}</Text>
        </View>
        <View style={styles.txRight}>
          <Text style={[styles.txAmount, { color: colors.text }]}>{tx.amount}</Text>
          <View style={[styles.txStatusBadge, { backgroundColor: status.color + '20' }]}>
            <Text style={[styles.txStatusText, { color: status.color }]}>{status.label}</Text>
          </View>
        </View>
      </View>
    </Animated.View>
  );
}

export default function CoachAnalyticsScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const { t } = useTranslation();
  const styles = makeStyles(colors);

  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/(coach)/(coach-tabs)');
    }
  };

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 700, useNativeDriver: true }),
      Animated.timing(slideAnim, { toValue: 0, duration: 700, useNativeDriver: true }),
    ]).start();
  }, []);

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.backgroundContainer}>
        <View style={[styles.circle, styles.circle1]} />
        <View style={[styles.glow, styles.glowRight]} />
      </View>

      <SafeAreaView style={{ flex: 1, zIndex: 1 }}>
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <Animated.View style={{ opacity: fadeAnim, transform: [{ translateY: slideAnim }] }}>
            {/* Header */}
            <View style={styles.header}>
              <TouchableOpacity style={{ marginRight: 16 }} onPress={handleBack}>
                <MaterialCommunityIcons name="arrow-left" size={32} color={colors.text} />
              </TouchableOpacity>
              <View style={{ flex: 1 }}>
                <Text style={[styles.title, { color: colors.text }]}>{t('coach.analytics.title')}</Text>
                <Text style={[styles.subtitle, { color: colors.textSecondary }]}>{t('coach.analytics.subtitle')}</Text>
              </View>
              <TouchableOpacity style={[styles.filterBtn, { backgroundColor: colors.backgroundSecondary, borderColor: colors.border }]}>
                <MaterialCommunityIcons name="calendar-filter" size={20} color={colors.text} />
              </TouchableOpacity>
            </View>

            {/* Quick Stats */}
            <View style={styles.statsGrid}>
              {QUICK_STATS.map((s, i) => (
                <StatCard key={s.labelKey} stat={s} index={i} colors={colors} />
              ))}
            </View>

            {/* Revenue Chart */}
            <GlassCard style={styles.chartCard}>
              <View style={styles.chartHeader}>
                <Text style={[styles.sectionTitle, { color: colors.text, marginBottom: 0 }]}>{t('coach.analytics.chart.revenueTitle')}</Text>
                <View style={styles.chartPeriod}>
                  <Text style={[styles.chartPeriodText, { color: colors.textMuted }]}>6 derniers mois</Text>
                </View>
              </View>
              <View style={{ alignItems: 'center', marginTop: 8 }}>
                <View style={{ overflow: 'hidden', paddingLeft: 10 }}>
                  <LineChart
                    data={MONTHLY_REVENUE_DATA.datasets[0].data.map((val, idx) => ({
                      value: val,
                      label: MONTHLY_REVENUE_DATA.labels[idx],
                    }))}
                    width={width - 100}
                    height={150}
                    spacing={(width - 100) / 5.5}
                    color={colors.primary}
                    thickness={3}
                    startFillColor={colors.primary}
                    endFillColor={colors.primary}
                    startOpacity={0.4}
                    endOpacity={0.01}
                    initialSpacing={10}
                    noOfSections={4}
                    yAxisColor="transparent"
                    yAxisThickness={0}
                    xAxisColor="transparent"
                    xAxisThickness={0}
                    yAxisTextStyle={{ color: colors.textMuted, fontSize: 10, paddingRight: 5 }}
                    xAxisLabelTextStyle={{ color: colors.textMuted, fontSize: 11 }}
                    rulesColor={colors.border}
                    rulesType="solid"
                    hideDataPoints={true}
                    curved
                    areaChart
                    isAnimated
                    animationDuration={1200}
                  />
                </View>
              </View>
              <View style={[styles.chartStats, { borderTopColor: colors.border }]}>
                {MONTHLY_REVENUE_DATA.labels.slice(-3).map((label, i) => {
                  const val = MONTHLY_REVENUE_DATA.datasets[0].data.slice(-3)[i];
                  return (
                    <View key={label} style={styles.chartStatItem}>
                      <Text style={[styles.chartStatValue, { color: '#00FF88' }]}>€{val}</Text>
                      <Text style={[styles.chartStatLabel, { color: colors.textMuted }]}>{label}</Text>
                    </View>
                  );
                })}
              </View>
            </GlassCard>

            {/* Revenue Breakdown */}
            <View style={styles.section}>
              <Text style={[styles.sectionTitle, { color: colors.text }]}>{t('coach.analytics.revenue.breakdown')}</Text>
              <View style={[styles.breakdownCard, { backgroundColor: colors.backgroundSecondary, borderColor: colors.border }]}>
                {REVENUE_BREAKDOWN.map((item, i) => (
                  <RevenueBar key={item.labelKey} item={item} index={i} colors={colors} t={t} />
                ))}
                <View style={[styles.breakdownTotal, { borderTopColor: colors.border }]}>
                  <Text style={[styles.breakdownTotalLabel, { color: colors.textSecondary }]}>{t('coach.analytics.revenue.total')}</Text>
                  <Text style={[styles.breakdownTotalValue, { color: colors.text }]}>€5,470</Text>
                </View>
              </View>
            </View>

            {/* Recent Transactions */}
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <Text style={[styles.sectionTitle, { color: colors.text, marginBottom: 0 }]}>{t('coach.analytics.transactions.title')}</Text>
                <TouchableOpacity style={[styles.seeAllBtn, { borderColor: colors.border }]}>
                  <Text style={[styles.seeAllText, { color: colors.primary }]}>{t('coach.analytics.transactions.seeAll')}</Text>
                  <MaterialCommunityIcons name="chevron-right" size={16} color={colors.primary} />
                </TouchableOpacity>
              </View>
              {RECENT_TRANSACTIONS.map((tx, i) => (
                <TransactionRow key={tx.id} tx={tx} colors={colors} index={i} />
              ))}
            </View>
          </Animated.View>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

const makeStyles = (colors: ReturnType<typeof useTheme>['colors']) =>
  StyleSheet.create({
    container: { flex: 1, overflow: 'hidden', backgroundColor: colors.background },
    backgroundContainer: { ...StyleSheet.absoluteFillObject, zIndex: 0 },
    circle: { position: 'absolute', borderRadius: 999 },
    circle1: { width: 320, height: 320, top: -130, right: -100, borderWidth: 2, borderColor: '#00ff8820', opacity: 0.2 },
    glow: { position: 'absolute', borderRadius: 999 },
    glowRight: { width: 280, height: 280, top: 80, right: -90, backgroundColor: '#00ff8804', shadowColor: '#00ff88', shadowOffset: { width: 0, height: 0 }, shadowOpacity: 0.1, shadowRadius: 50, elevation: 12 },
    safeArea: { flex: 1, zIndex: 1 },
    scrollView: { flex: 1 },
    scrollContent: { paddingBottom: 110 },

    header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, paddingTop: 40, paddingBottom: 24 },
    title: { fontSize: 28, fontFamily: Fonts.bold, marginBottom: 2 },
    subtitle: { fontSize: 13, fontFamily: Fonts.medium },
    filterBtn: { width: 40, height: 40, borderRadius: 12, justifyContent: 'center', alignItems: 'center', borderWidth: 1, marginLeft: 8 },

    statsGrid: { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: 20, gap: 10, marginBottom: 20 },
    statCard: { borderRadius: 14, padding: 14, borderWidth: 1, gap: 6, minWidth: (width - 60) / 2, flex: 1 },
    statCardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
    statIconWrap: { width: 36, height: 36, borderRadius: 10, justifyContent: 'center', alignItems: 'center' },
    statDelta: { fontSize: 12, fontFamily: Fonts.bold },
    statCardValue: { fontSize: 22, fontFamily: Fonts.bold },
    statCardLabel: { fontSize: 11, fontFamily: Fonts.medium },

    chartCard: { marginHorizontal: 20, marginBottom: 24, padding: 18 },
    chartHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
    chartPeriod: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8, backgroundColor: 'rgba(255,255,255,0.05)' },
    chartPeriodText: { fontSize: 11, fontFamily: Fonts.medium },
    chartStats: { flexDirection: 'row', justifyContent: 'space-around', paddingTop: 14, borderTopWidth: 1, marginTop: 4 },
    chartStatItem: { alignItems: 'center' },
    chartStatValue: { fontSize: 18, fontFamily: Fonts.bold },
    chartStatLabel: { fontSize: 11, fontFamily: Fonts.medium, marginTop: 2 },

    section: { paddingHorizontal: 20, marginBottom: 24 },
    sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 },
    sectionTitle: { fontSize: 19, fontFamily: Fonts.bold, marginBottom: 14 },
    seeAllBtn: { flexDirection: 'row', alignItems: 'center', gap: 2, paddingHorizontal: 10, paddingVertical: 5, borderRadius: 10, borderWidth: 1 },
    seeAllText: { fontSize: 13, fontFamily: Fonts.semiBold },

    breakdownCard: { borderRadius: 16, borderWidth: 1, padding: 18, gap: 14 },
    revenueBarRow: { gap: 6 },
    revenueBarLabel: { fontSize: 12, fontFamily: Fonts.medium },
    revenueBarTrack: { height: 8, borderRadius: 4, overflow: 'hidden' },
    revenueBarFill: { height: '100%', borderRadius: 4 },
    revenueBarValue: { fontSize: 14, fontFamily: Fonts.bold, textAlign: 'right' },
    breakdownTotal: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingTop: 14, borderTopWidth: 1, marginTop: 4 },
    breakdownTotalLabel: { fontSize: 14, fontFamily: Fonts.semiBold },
    breakdownTotalValue: { fontSize: 20, fontFamily: Fonts.bold },

    txRow: {
      flexDirection: 'row', alignItems: 'center',
      borderRadius: 14, borderWidth: 1, padding: 12,
      marginBottom: 8, gap: 12,
    },
    txAvatar: { width: 38, height: 38, borderRadius: 19, justifyContent: 'center', alignItems: 'center' },
    txAvatarText: { fontSize: 16, fontFamily: Fonts.bold },
    txInfo: { flex: 1 },
    txClient: { fontSize: 14, fontFamily: Fonts.semiBold, marginBottom: 2 },
    txPlan: { fontSize: 11, fontFamily: Fonts.regular },
    txRight: { alignItems: 'flex-end', gap: 4 },
    txAmount: { fontSize: 15, fontFamily: Fonts.bold },
    txStatusBadge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8 },
    txStatusText: { fontSize: 11, fontFamily: Fonts.semiBold },
  });
