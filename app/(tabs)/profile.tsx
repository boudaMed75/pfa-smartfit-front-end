import { Fonts } from '@/constants/theme';
import { useAuth } from '@/context/auth';
import { useTheme } from '@/context/theme';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
  Dimensions,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { WebView } from 'react-native-webview';
import { useTranslation } from 'react-i18next';

const { width } = Dimensions.get('window');

const MENU_ITEMS = [
  { id: 'history', icon: 'time-outline' as const, title: 'tabs.profile.workoutHistory', subtitle: 'tabs.profile.workoutsSub', route: '/tracking/history' },
  { id: 'stats', icon: 'list-outline' as const, title: 'tabs.profile.statistics', subtitle: 'tabs.profile.last3Months', route: '/tracking/stats' },
  { id: 'goals', icon: 'flag-outline' as const, title: 'tabs.profile.goals', subtitle: 'tabs.profile.goalsSub', route: '/tracking/goals' },
  { id: 'notifications', icon: 'notifications-outline' as const, title: 'tabs.profile.notifications', subtitle: 'tabs.profile.notificationsSub', route: '/tracking/notifications' },
  { id: 'inscriptions', icon: 'calendar-outline' as const, title: 'tabs.profile.registrations', subtitle: 'tabs.profile.registrationsSub', route: '/profile/inscriptions' },
];

export default function ProfileScreen() {
  const { t } = useTranslation();
  const { signOut, user } = useAuth();
  const router = useRouter();
  const [activeChartTab, setActiveChartTab] = useState('Duration');
  const { colors } = useTheme();
  const styles = makeStyles(colors);

  const userName = user?.name || t('tabs.profile.userPlaceholder');
  const userEmail = user?.email || '';
  const avatarUrl = `https://ui-avatars.com/api/?name=${encodeURIComponent(userName)}&background=333333&color=fff&size=150`;

  const dayLabels = [t('tabs.profile.dayMon'), t('tabs.profile.dayTue'), t('tabs.profile.dayWed'), t('tabs.profile.dayThu'), t('tabs.profile.dayFri'), t('tabs.profile.daySat'), t('tabs.profile.daySun')];

  const chartData = React.useMemo(() => {
    switch (activeChartTab) {
      case 'Duration':
        return {
          labels: dayLabels,
          data: [20, 45, 0, 60, 30, 90, 0],
          title: '3h 25m',
        };
      case 'Volume':
        return {
          labels: dayLabels,
          data: [1200, 3500, 0, 4200, 2100, 5600, 0],
          title: '16.6t',
        };
      case 'Workouts':
        return {
          labels: dayLabels,
          data: [1, 1, 0, 1, 1, 2, 0],
          title: `6 ${t('tabs.profile.sessions')}`,
        };
      default:
        return { labels: [], data: [], title: '' };
    }
  }, [activeChartTab, t]);

  const chartHtml = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
      <script src="https://cdn.jsdelivr.net/npm/chart.js"></script>
      <style>
        body { margin: 0; padding: 0; background-color: transparent; display: flex; justify-content: center; align-items: flex-end; height: 100vh; overflow: hidden; }
        canvas { width: 100% !important; height: 100% !important; }
      </style>
    </head>
    <body>
      <canvas id="myChart"></canvas>
      <script>
        const ctx = document.getElementById('myChart').getContext('2d');
        const gradient = ctx.createLinearGradient(0, 0, 0, 400);
        gradient.addColorStop(0, '${colors.primary}50');
        gradient.addColorStop(1, '${colors.primary}00');

        new Chart(ctx, {
          type: 'line',
          data: {
            labels: ${JSON.stringify(chartData.labels)},
            datasets: [{
              data: ${JSON.stringify(chartData.data)},
              borderColor: '${colors.primary}',
              backgroundColor: gradient,
              borderWidth: 3,
              pointBackgroundColor: '${colors.background}',
              pointBorderColor: '${colors.primary}',
              pointBorderWidth: 2,
              pointRadius: 4,
              pointHoverRadius: 6,
              fill: true,
              tension: 0.4
            }]
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
              legend: { display: false },
              tooltip: {
                backgroundColor: '${colors.card}',
                titleColor: '${colors.textMuted}',
                bodyColor: '${colors.text}',
                borderColor: '${colors.border}',
                borderWidth: 1,
                displayColors: false,
                padding: 10,
                cornerRadius: 8,
              }
            },
            scales: {
              x: { display: false },
              y: { display: false, beginAtZero: true }
            },
            layout: {
              padding: { top: 10, bottom: 10, left: 10, right: 10 }
            }
          }
        });
      </script>
    </body>
    </html>
  `;

  return (
    <View style={styles.container}>
      <View style={styles.bgDecor}>
        <View style={styles.circle1} />
        <View style={styles.circle2} />
      </View>

      <SafeAreaView style={styles.safeArea} edges={['top']}>
        {/* Top Bar */}
        <Animated.View entering={FadeInDown.delay(100).duration(400)} style={styles.topBar}>
          <TouchableOpacity style={styles.settingsIcon} onPress={() => router.push('/profile/settings')}>
            <Ionicons name="settings-outline" size={24} color={colors.text} />
          </TouchableOpacity>
        </Animated.View>

        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>

          {/* Header Section */}
          <Animated.View entering={FadeInDown.delay(200).duration(400)} style={styles.headerSection}>
            <View style={styles.avatarContainer}>
              <Image
                source={{ uri: avatarUrl }}
                style={styles.avatar}
                contentFit="cover"
              />
            </View>

            <Text style={[styles.profileName, { color: colors.text }]}>{userName}</Text>
            {userEmail ? (
              <Text style={[styles.profileEmail, { color: colors.textSecondary }]}>{userEmail}</Text>
            ) : null}

            {/* Stats Row */}
            <View style={styles.statsRow}>
              <View style={styles.statItem}>
                <Text style={[styles.statNumber, { color: colors.text }]}>0</Text>
                <Text style={styles.statLabel}>{t('tabs.profile.workoutsStat')}</Text>
              </View>
              <View style={[styles.statDivider, { backgroundColor: colors.border }]} />
              <View style={styles.statItem}>
                <Text style={[styles.statNumber, { color: colors.text }]}>0</Text>
                <Text style={styles.statLabel}>{t('tabs.profile.followers')}</Text>
              </View>
              <View style={[styles.statDivider, { backgroundColor: colors.border }]} />
              <View style={styles.statItem}>
                <Text style={[styles.statNumber, { color: colors.text }]}>1</Text>
                <Text style={styles.statLabel}>{t('tabs.profile.following')}</Text>
              </View>
            </View>

            {/* Action Buttons */}
            <View style={styles.actionsRow}>
              <TouchableOpacity 
                style={[styles.actionButton, { backgroundColor: colors.backgroundSecondary, borderColor: colors.border }]}
                onPress={() => router.push('/profile/edit-profile')}
              >
                <Text style={[styles.actionButtonText, { color: colors.text }]}>{t('tabs.profile.editProfile')}</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={[styles.actionButton, { backgroundColor: colors.backgroundSecondary, borderColor: colors.border }]}
                onPress={() => router.push('/profile/share-profile')}
              >
                <Text style={[styles.actionButtonText, { color: colors.text }]}>{t('tabs.profile.shareProfile')}</Text>
              </TouchableOpacity>
            </View>
          </Animated.View>

          <Animated.View entering={FadeInDown.delay(300).duration(400)} style={[styles.sectionDivider, { backgroundColor: colors.border }]} />

          {/* Chart Section */}
          <Animated.View entering={FadeInDown.delay(400).duration(400)} style={styles.chartSection}>
            <Text style={styles.chartSectionSubtitle}>{t('tabs.profile.thisWeek')}</Text>
            <Text style={[styles.chartSectionTitle, { color: colors.text }]}>{chartData.title}</Text>

            <View style={styles.chartContainer}>
              <WebView
                originWhitelist={['*']}
                source={{ html: chartHtml }}
                style={{ backgroundColor: 'transparent' }}
                scrollEnabled={false}
                showsHorizontalScrollIndicator={false}
                showsVerticalScrollIndicator={false}
              />
            </View>

            {/* Chart Tabs */}
            <View style={styles.chartTabsRow}>
              <TouchableOpacity
                style={[styles.chartTabPill, activeChartTab === 'Duration' && styles.chartTabPillActive, { borderColor: activeChartTab === 'Duration' ? colors.primary : colors.border, backgroundColor: activeChartTab === 'Duration' ? '#00FF8815' : colors.backgroundSecondary }]}
                onPress={() => setActiveChartTab('Duration')}
              >
                <Ionicons name="time-outline" size={16} color={activeChartTab === 'Duration' ? colors.primary : colors.textMuted} />
                <Text style={[styles.chartTabText, activeChartTab === 'Duration' && styles.chartTabTextActive, { color: activeChartTab === 'Duration' ? colors.primary : colors.textMuted }]}>
                  {t('tabs.profile.duration')}
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.chartTabPill, activeChartTab === 'Volume' && styles.chartTabPillActive, { borderColor: activeChartTab === 'Volume' ? colors.primary : colors.border, backgroundColor: activeChartTab === 'Volume' ? '#00FF8815' : colors.backgroundSecondary }]}
                onPress={() => setActiveChartTab('Volume')}
              >
                <Ionicons name="bar-chart-outline" size={16} color={activeChartTab === 'Volume' ? colors.primary : colors.textMuted} />
                <Text style={[styles.chartTabText, activeChartTab === 'Volume' && styles.chartTabTextActive, { color: activeChartTab === 'Volume' ? colors.primary : colors.textMuted }]}>
                  {t('tabs.profile.volume')}
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.chartTabPill, activeChartTab === 'Workouts' && styles.chartTabPillActive, { borderColor: activeChartTab === 'Workouts' ? colors.primary : colors.border, backgroundColor: activeChartTab === 'Workouts' ? '#00FF8815' : colors.backgroundSecondary }]}
                onPress={() => setActiveChartTab('Workouts')}
              >
                <Ionicons name="analytics-outline" size={16} color={activeChartTab === 'Workouts' ? colors.primary : colors.textMuted} />
                <Text style={[styles.chartTabText, activeChartTab === 'Workouts' && styles.chartTabTextActive, { color: activeChartTab === 'Workouts' ? colors.primary : colors.textMuted }]}>
                  {t('tabs.profile.workouts')}
                </Text>
              </TouchableOpacity>
            </View>
          </Animated.View>

          <Animated.View entering={FadeInDown.delay(500).duration(400)} style={[styles.sectionDivider, { backgroundColor: colors.border }]} />

          {/* List Items */}
          <Animated.View entering={FadeInDown.delay(600).duration(400)} style={styles.listSection}>
            {MENU_ITEMS.map((item) => (
              <TouchableOpacity
                key={item.id}
                style={[styles.listItem, { backgroundColor: colors.backgroundSecondary, borderColor: colors.border }]}
                onPress={() => item.route && router.push(item.route as any)}
              >
                <View style={styles.listIconContainer}>
                  <Ionicons name={item.icon} size={24} color={colors.text} />
                </View>
                <View style={styles.listTextContainer}>
                  <Text style={[styles.listTitle, { color: colors.text }]}>{t(item.title)}</Text>
                  <Text style={styles.listSubtitle}>{t(item.subtitle)}</Text>
                </View>
                <Ionicons name="chevron-forward" size={20} color={colors.textMuted} />
              </TouchableOpacity>
            ))}
          </Animated.View>

          {/* Upgrade Card */}
          <Animated.View entering={FadeInDown.delay(700).duration(400)} style={styles.upgradeSection}>
            <TouchableOpacity style={[styles.upgradeCard, { backgroundColor: colors.primary }]}>
              <View style={styles.upgradeLeft}>
                <MaterialCommunityIcons name="hexagon-slice-6" size={24} color={colors.background} />
                <Text style={[styles.upgradeText, { color: colors.background }]}>{t('tabs.profile.upgrade')}</Text>
              </View>
              <Ionicons name="arrow-forward" size={20} color={colors.background} />
            </TouchableOpacity>
          </Animated.View>

          {/* Logout */}
          <Animated.View entering={FadeInDown.delay(800).duration(400)}>
            <TouchableOpacity style={styles.logoutButton} onPress={signOut}>
              <MaterialCommunityIcons name="logout" size={20} color="#FF6B6B" />
              <Text style={styles.logoutText}>{t('tabs.profile.logout')}</Text>
            </TouchableOpacity>
          </Animated.View>

        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

function makeStyles(colors: ReturnType<typeof useTheme>['colors']) {
  return StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },
    bgDecor: { ...StyleSheet.absoluteFillObject, zIndex: 0, overflow: 'hidden' },
    circle1: { position: 'absolute', width: 300, height: 300, borderRadius: 150, top: -100, left: -100, backgroundColor: '#00ff8808' },
    circle2: { position: 'absolute', width: 250, height: 250, borderRadius: 125, bottom: 200, right: -100, backgroundColor: '#00ff8808' },
    safeArea: { flex: 1, zIndex: 1 },

    topBar: { alignItems: 'flex-end', paddingHorizontal: 20, paddingTop: 10 },
    settingsIcon: { padding: 5 },
    scrollContent: { paddingBottom: 40 },

    headerSection: { alignItems: 'center', paddingHorizontal: 20, marginTop: 10 },
    avatarContainer: { width: 96, height: 96, borderRadius: 48, overflow: 'hidden', marginBottom: 16, borderWidth: 2, borderColor: colors.primary },
    avatar: { width: '100%', height: '100%' },
    profileName: { fontFamily: Fonts.bold, fontSize: 24, marginBottom: 4 },
    profileEmail: { fontFamily: Fonts.regular, fontSize: 14, marginBottom: 20 },
    
    statsRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 24 },
    statItem: { alignItems: 'center', paddingHorizontal: 20 },
    statNumber: { fontFamily: Fonts.bold, fontSize: 18, marginBottom: 4 },
    statLabel: { color: colors.textMuted, fontFamily: Fonts.medium, fontSize: 13 },
    statDivider: { width: 1, height: 28 },
    
    actionsRow: { flexDirection: 'row', gap: 12, marginBottom: 10 },
    actionButton: { paddingHorizontal: 24, paddingVertical: 12, borderRadius: 20, borderWidth: 1 },
    actionButtonText: { fontFamily: Fonts.semiBold, fontSize: 14 },
    
    sectionDivider: { height: 1, marginVertical: 24 },
    
    chartSection: { paddingHorizontal: 20 },
    chartSectionSubtitle: { color: colors.textMuted, fontFamily: Fonts.semiBold, fontSize: 13 },
    chartSectionTitle: { fontFamily: Fonts.bold, fontSize: 28, marginTop: 4, marginBottom: 24 },
    chartContainer: { height: 120, justifyContent: 'flex-end', marginBottom: 24 },
    
    chartTabsRow: { flexDirection: 'row', gap: 10 },
    chartTabPill: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 10, borderRadius: 20, borderWidth: 1, gap: 6 },
    chartTabPillActive: {},
    chartTabText: { fontFamily: Fonts.medium, fontSize: 13 },
    chartTabTextActive: { fontFamily: Fonts.bold },

    listSection: { paddingHorizontal: 20, gap: 12 },
    listItem: { flexDirection: 'row', alignItems: 'center', padding: 16, borderRadius: 16, borderWidth: 1 },
    listIconContainer: { width: 44, height: 44, borderRadius: 12, backgroundColor: 'rgba(255,255,255,0.05)', alignItems: 'center', justifyContent: 'center', marginRight: 16 },
    listTextContainer: { flex: 1 },
    listTitle: { fontFamily: Fonts.bold, fontSize: 15, marginBottom: 4 },
    listSubtitle: { color: colors.textMuted, fontFamily: Fonts.regular, fontSize: 13 },

    upgradeSection: { paddingHorizontal: 20, marginTop: 24, marginBottom: 30 },
    upgradeCard: { borderRadius: 16, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingVertical: 18, shadowColor: '#00FF88', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 10, elevation: 6 },
    upgradeLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
    upgradeText: { fontFamily: Fonts.bold, fontSize: 16 },

    logoutButton: { marginHorizontal: 20, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingVertical: 16, backgroundColor: 'rgba(255, 107, 107, 0.1)', borderRadius: 16, borderWidth: 1, borderColor: 'rgba(255, 107, 107, 0.2)' },
    logoutText: { color: '#FF6B6B', fontSize: 15, fontFamily: Fonts.bold },
  });
}
