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

const { width } = Dimensions.get('window');

const MENU_ITEMS = [
  {
    id: 'history',
    icon: 'time-outline' as const,
    title: 'Workout history',
    subtitle: '0 workouts',
    route: '/history'
  },
  {
    id: 'stats',
    icon: 'list-outline' as const,
    title: 'Statistics',
    subtitle: 'Last 3 Months: 0min',
    route: '/stats'
  },
  // Garder les anciens menus
  {
    id: 'goals',
    icon: 'target' as const,
    title: 'Objectifs',
    subtitle: 'Suivez vos buts',
    route: '/goals'
  },
  {
    id: 'notifications',
    icon: 'notifications-outline' as const,
    title: 'Notifications',
    subtitle: '3 nouvelles',
    route: null
  },
];

export default function ProfileScreen() {
  const { signOut } = useAuth();
  const router = useRouter();
  const [activeChartTab, setActiveChartTab] = useState('Duration');
  const { colors } = useTheme();
  const styles = makeStyles(colors);

  return (
    <SafeAreaView style={styles.root} edges={['top']}>

      {/* Top Bar */}
      <Animated.View entering={FadeInDown.delay(100).duration(400)} style={styles.topBar}>
        <TouchableOpacity style={styles.settingsIcon} onPress={() => router.push('/settings')}>
          <Ionicons name="settings-outline" size={24} color={colors.textMuted} />
        </TouchableOpacity>
      </Animated.View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>

        {/* Header Section */}
        <Animated.View entering={FadeInDown.delay(200).duration(400)} style={styles.headerSection}>
          <View style={styles.avatarContainer}>
            <Image
              source={{ uri: 'https://ui-avatars.com/api/?name=Mohamed+Bouda&background=333333&color=fff&size=150' }}
              style={styles.avatar}
              contentFit="cover"
            />
          </View>

          <Text style={styles.profileName}>Mohamed Bouda</Text>

          {/* Stats Row */}
          <View style={styles.statsRow}>
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>0</Text>
              <Text style={styles.statLabel}>Workouts</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>0</Text>
              <Text style={styles.statLabel}>Followers</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>1</Text>
              <Text style={styles.statLabel}>Following</Text>
            </View>
          </View>

          {/* Action Buttons */}
          <View style={styles.actionsRow}>
            <TouchableOpacity style={styles.actionButton}>
              <Text style={styles.actionButtonText}>Edit profile</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.actionButton}>
              <Text style={styles.actionButtonText}>Share profile</Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity>
            <Text style={styles.addBioText}>Add bio...</Text>
          </TouchableOpacity>
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(300).duration(400)} style={styles.sectionDivider} />

        {/* Chart Section */}
        <Animated.View entering={FadeInDown.delay(400).duration(400)} style={styles.chartSection}>
          <Text style={styles.chartSectionSubtitle}>This week</Text>
          <Text style={styles.chartSectionTitle}>0min</Text>

          <View style={styles.chartContainer}>
            {/* Horizontal Line with dots */}
            <View style={styles.chartLine} />
            <View style={styles.chartDotsRow}>
              {[...Array(11)].map((_, i) => (
                <View key={i} style={styles.chartDot} />
              ))}
              {/* Active Dot on the right */}
              <View style={styles.chartActiveDotContainer}>
                <View style={styles.chartActiveVerticalLine} />
                <View style={styles.chartActiveDot} />
              </View>
            </View>
          </View>

          {/* Chart Tabs */}
          <View style={styles.chartTabsRow}>
            <TouchableOpacity
              style={[styles.chartTabPill, activeChartTab === 'Duration' && styles.chartTabPillActive]}
              onPress={() => setActiveChartTab('Duration')}
            >
              <Ionicons
                name="time-outline"
                size={16}
                color={activeChartTab === 'Duration' ? colors.primary : colors.textMuted}
              />
              <Text style={[styles.chartTabText, activeChartTab === 'Duration' && styles.chartTabTextActive]}>
                Duration
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.chartTabPill, activeChartTab === 'Volume' && styles.chartTabPillActive]}
              onPress={() => setActiveChartTab('Volume')}
            >
              <Ionicons
                name="bar-chart-outline"
                size={16}
                color={activeChartTab === 'Volume' ? colors.primary : colors.textMuted}
              />
              <Text style={[styles.chartTabText, activeChartTab === 'Volume' && styles.chartTabTextActive]}>
                Volume
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.chartTabPill, activeChartTab === 'Workouts' && styles.chartTabPillActive]}
              onPress={() => setActiveChartTab('Workouts')}
            >
              <Ionicons
                name="analytics-outline"
                size={16}
                color={activeChartTab === 'Workouts' ? colors.primary : colors.textMuted}
              />
              <Text style={[styles.chartTabText, activeChartTab === 'Workouts' && styles.chartTabTextActive]}>
                Workouts
              </Text>
            </TouchableOpacity>
          </View>
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(500).duration(400)} style={styles.sectionDivider} />

        {/* List Items */}
        <Animated.View entering={FadeInDown.delay(600).duration(400)} style={styles.listSection}>
          {MENU_ITEMS.map((item) => (
            <TouchableOpacity
              key={item.id}
              style={styles.listItem}
              onPress={() => item.route && router.push(item.route as any)}
            >
              <View style={styles.listIconContainer}>
                <Ionicons name={item.icon} size={24} color={colors.textMuted} />
              </View>
              <View style={styles.listTextContainer}>
                <Text style={styles.listTitle}>{item.title}</Text>
                <Text style={styles.listSubtitle}>{item.subtitle}</Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color={colors.textMuted} />
            </TouchableOpacity>
          ))}
        </Animated.View>

        {/* Upgrade Card */}
        <Animated.View entering={FadeInDown.delay(700).duration(400)} style={styles.upgradeSection}>
          <TouchableOpacity style={styles.upgradeCard}>
            <View style={styles.upgradeLeft}>
              <MaterialCommunityIcons name="hexagon-slice-6" size={24} color={colors.background} />
              <Text style={styles.upgradeText}>Upgrade to Premium</Text>
            </View>
            <Ionicons name="arrow-forward" size={20} color={colors.background} />
          </TouchableOpacity>
        </Animated.View>

        {/* Logout */}
        <Animated.View entering={FadeInDown.delay(800).duration(400)}>
          <TouchableOpacity style={styles.logoutButton} onPress={signOut}>
            <MaterialCommunityIcons name="logout" size={20} color={colors.error || '#FF6B6B'} />
            <Text style={styles.logoutText}>Déconnexion</Text>
          </TouchableOpacity>
        </Animated.View>

      </ScrollView>
    </SafeAreaView>
  );
}

function makeStyles(colors: ReturnType<typeof useTheme>['colors']) {
  return StyleSheet.create({
    root: {
      flex: 1,
      backgroundColor: colors.background,
    },
    topBar: {
      alignItems: 'flex-end',
      paddingHorizontal: 20,
      paddingTop: 10,
    },
    settingsIcon: {
      padding: 5,
    },
    scrollContent: {
      paddingBottom: 40,
    },
    headerSection: {
      alignItems: 'center',
      paddingHorizontal: 20,
      marginTop: 10,
    },
    avatarContainer: {
      width: 90,
      height: 90,
      borderRadius: 45,
      overflow: 'hidden',
      backgroundColor: colors.backgroundSecondary,
      marginBottom: 15,
    },
    avatar: {
      width: '100%',
      height: '100%',
    },
    profileName: {
      color: colors.text,
      fontFamily: Fonts.bold,
      fontSize: 22,
      marginBottom: 20,
    },
    statsRow: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 25,
    },
    statItem: {
      alignItems: 'center',
      paddingHorizontal: 15,
    },
    statNumber: {
      color: colors.text,
      fontFamily: Fonts.bold,
      fontSize: 16,
      marginBottom: 4,
    },
    statLabel: {
      color: colors.textMuted,
      fontFamily: Fonts.regular,
      fontSize: 12,
    },
    statDivider: {
      width: 1,
      height: 25,
      backgroundColor: colors.border,
    },
    actionsRow: {
      flexDirection: 'row',
      gap: 15,
      marginBottom: 25,
    },
    actionButton: {
      backgroundColor: colors.card,
      paddingHorizontal: 25,
      paddingVertical: 12,
      borderRadius: 25,
      borderWidth: 1,
      borderColor: colors.border,
    },
    actionButtonText: {
      color: colors.text,
      fontFamily: Fonts.semiBold,
      fontSize: 14,
    },
    addBioText: {
      color: colors.textMuted,
      fontFamily: Fonts.regular,
      fontSize: 14,
      marginBottom: 10,
    },
    sectionDivider: {
      height: 1,
      backgroundColor: colors.border,
      marginVertical: 20,
    },
    chartSection: {
      paddingHorizontal: 20,
    },
    chartSectionSubtitle: {
      color: colors.textMuted,
      fontFamily: Fonts.bold,
      fontSize: 14,
    },
    chartSectionTitle: {
      color: colors.text,
      fontFamily: Fonts.bold,
      fontSize: 28,
      marginTop: 5,
      marginBottom: 30,
    },
    chartContainer: {
      height: 100,
      justifyContent: 'flex-end',
      marginBottom: 25,
      position: 'relative',
    },
    chartLine: {
      position: 'absolute',
      bottom: 5,
      left: 0,
      right: 0,
      height: 2,
      backgroundColor: colors.primary,
    },
    chartDotsRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      width: '100%',
      paddingHorizontal: 0,
    },
    chartDot: {
      width: 8,
      height: 8,
      borderRadius: 4,
      backgroundColor: colors.background,
      borderWidth: 2,
      borderColor: colors.primary,
    },
    chartActiveDotContainer: {
      alignItems: 'center',
      position: 'relative',
    },
    chartActiveVerticalLine: {
      position: 'absolute',
      bottom: 10,
      width: 2,
      height: 70,
      backgroundColor: colors.primary,
    },
    chartActiveDot: {
      width: 12,
      height: 12,
      borderRadius: 6,
      backgroundColor: colors.primary,
    },
    chartTabsRow: {
      flexDirection: 'row',
      gap: 10,
    },
    chartTabPill: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 16,
      paddingVertical: 8,
      borderRadius: 20,
      borderWidth: 1,
      borderColor: colors.border,
      backgroundColor: colors.backgroundSecondary,
      gap: 6,
    },
    chartTabPillActive: {
      borderColor: colors.primary,
      backgroundColor: 'rgba(0, 255, 136, 0.1)',
    },
    chartTabText: {
      color: colors.text,
      fontFamily: Fonts.regular,
      fontSize: 13,
    },
    chartTabTextActive: {
      color: colors.primary,
      fontFamily: Fonts.semiBold,
    },
    listSection: {
      paddingHorizontal: 20,
    },
    listItem: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: 15,
    },
    listIconContainer: {
      width: 40,
      alignItems: 'flex-start',
      justifyContent: 'center',
    },
    listTextContainer: {
      flex: 1,
    },
    listTitle: {
      color: colors.text,
      fontFamily: Fonts.bold,
      fontSize: 16,
      marginBottom: 4,
    },
    listSubtitle: {
      color: colors.textMuted,
      fontFamily: Fonts.regular,
      fontSize: 13,
    },
    upgradeSection: {
      paddingHorizontal: 20,
      marginTop: 20,
      marginBottom: 30,
    },
    upgradeCard: {
      backgroundColor: colors.primary,
      borderRadius: 12,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: 20,
      paddingVertical: 16,
    },
    upgradeLeft: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
    },
    upgradeText: {
      color: colors.background,
      fontFamily: Fonts.bold,
      fontSize: 16,
    },
    logoutButton: {
      marginHorizontal: 20,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 8,
      paddingVertical: 16,
      backgroundColor: 'rgba(255, 107, 107, 0.1)',
      borderRadius: 16,
      borderWidth: 1,
      borderColor: 'rgba(255, 107, 107, 0.2)',
    },
    logoutText: {
      color: '#FF6B6B',
      fontSize: 15,
      fontFamily: Fonts.bold,
    },
  });
}
