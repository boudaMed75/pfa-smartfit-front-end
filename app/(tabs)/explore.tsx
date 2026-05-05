import { wgerService } from '@/api-service/exercises/wgerService';
import { Fonts } from '@/constants/theme';
import { useTheme } from '@/context/theme';
import { WgerExerciseInfo } from '@/models/exercise';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
  Dimensions,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

const { width } = Dimensions.get('window');

const CATEGORY_TABS = [
  { id: 'programs', label: 'Programs', icon: 'calendar-outline' },
  { id: 'exercises', label: 'Exercises', icon: 'barbell-outline' },
  { id: 'coaches', label: 'Coaches', icon: 'person-outline' },
];

const MUSCLE_GROUPS = [
  { id: 'chest', name: 'Chest', image: 'https://my.lyfta.app/icons/muscles/ic_chip_chest_b.svg' },
  { id: 'biceps', name: 'Biceps', image: 'https://my.lyfta.app/icons/muscles/chip_biceps_b.svg' },
  { id: 'triceps', name: 'Triceps', image: 'https://my.lyfta.app/icons/muscles/chip_triceps_b.svg' },
  { id: 'back', name: 'Back', image: 'https://my.lyfta.app/icons/muscles/ic_chip_back_b.svg' },
  { id: 'shoulders', name: 'Shoulders', image: 'https://my.lyfta.app/icons/muscles/ic_chip_shoulders_b.svg' },
  { id: 'abs', name: 'Abs', image: 'https://my.lyfta.app/icons/muscles/chip_abs_b.svg' },
  { id: 'quadriceps', name: 'Quadriceps', image: 'https://my.lyfta.app/icons/muscles/chip_quadriceps_b.svg' },
  { id: 'hamstrings', name: 'Hamstrings', image: 'https://my.lyfta.app/icons/muscles/chip_hamstrings_b.svg' },
  { id: 'hips', name: 'Hips', image: 'https://my.lyfta.app/icons/muscles/ic_chip_hips_b.svg' },
  { id: 'calves', name: 'Calves', image: 'https://my.lyfta.app/icons/muscles/ic_chip_calves_b.svg' },
  { id: 'forearms', name: 'Forearms', image: 'https://my.lyfta.app/icons/muscles/ic_chip_forearms_b.svg' },
  { id: 'neck', name: 'Neck', image: 'https://my.lyfta.app/icons/muscles/ic_chip_neck_b.svg' },
  { id: 'cardio', name: 'Cardio', image: 'https://my.lyfta.app/icons/muscles/chip_cardio.svg' },
];

const POPULAR_PROGRAMS = [
  {
    id: 'prog_001',
    title: '6-Week Fundamentals',
    imageColor: '#2C3E50', // Placeholder for dumbbell_dark.jpg
    badge: { text: '6 Week Plan', position: 'bottom-left' },
    stats: { downloads: '23.7K', rating: 4.5 },
    bookmarked: false,
  },
  {
    id: 'prog_002',
    title: "Lyfta's 4-day upper/lower",
    imageColor: '#8E44AD', // Placeholder for squat_dark.jpg
    badge: { text: '4 Day Split', position: 'center' },
    overlayText: ['Upper', 'Lower'],
    stats: { downloads: '57.5K', rating: 4.4 },
    bookmarked: false,
  },
];

const RECOMMENDED_PROGRAMS = [
  {
    id: 'prog_003',
    title: 'The PHUL Program',
    imageColor: '#D35400', // Placeholder for phul_dark.jpg
    badge: { text: '4 Day Split', position: 'top-left' },
    overlayTextHighlight: [
      { highlight: 'P', rest: 'ower' },
      { highlight: 'H', rest: 'ypertrophy' },
      { highlight: 'U', rest: 'pper' },
      { highlight: 'L', rest: 'ower' },
    ],
    stats: { downloads: '12K', rating: null },
    bookmarked: false,
  },
  {
    id: 'prog_004',
    title: 'Arnold PPL',
    imageColor: '#27AE60', // Placeholder for arnold_dark.jpg
    topPick: true,
    badge: { text: '3 Day Split', position: 'top-left' },
    overlayText: ['PPL'],
    stats: { downloads: '11.3K', rating: null },
    bookmarked: false,
  },
];

const POPULAR_COACHES = [
  { id: 'c1', name: 'Juan Bolivar', verified: true, image: 'https://images.unsplash.com/photo-1571019614242-c5c5dee9f50b?q=80&w=2070&auto=format&fit=crop' },
  { id: 'c2', name: 'Zayd Jaber', verified: true, image: 'https://images.unsplash.com/photo-1568602471122-7832951cc4c5?q=80&w=2070&auto=format&fit=crop' }
];

const NEW_COACHES = [
  { id: 'c3', name: 'Johan Santos', verified: true, image: 'https://images.unsplash.com/photo-1581009146145-b5ef050c2e1e?q=80&w=2070&auto=format&fit=crop' },
  { id: 'c4', name: 'Chris Cooper', verified: true, image: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?q=80&w=1974&auto=format&fit=crop' }
];

export default function ExploreScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const styles = makeStyles(colors);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState('programs');

  // Exercises State
  const [exercises, setExercises] = useState<WgerExerciseInfo[]>([]);
  const [isLoadingExercises, setIsLoadingExercises] = useState(false);

  useEffect(() => {
    if (activeTab === 'exercises' && exercises.length === 0) {
      loadExercises();
    }
  }, [activeTab]);

  const loadExercises = async () => {
    setIsLoadingExercises(true);
    try {
      const response = await wgerService.getExercises(1);
      setExercises(response.results);
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoadingExercises(false);
    }
  };

  const renderProgramCard = (item: any, index: number) => {
    return (
      <Animated.View
        key={item.id}
        entering={FadeInDown.delay(index * 100).duration(500)}
        style={styles.card}
      >
        <TouchableOpacity
          activeOpacity={0.9}
          style={{ flex: 1 }}
          onPress={() => router.push({ pathname: '/programme-detaille', params: { id: item.id } })}
        >
          {/* Card Background / Image Placeholder */}
          <View style={[styles.cardImage, { backgroundColor: item.imageColor }]}>
            {/* Top Pick Badge */}
            {item.topPick && (
              <View style={styles.topPickBadge}>
                <Text style={styles.topPickText}>Top Picks</Text>
              </View>
            )}

            {/* Bookmark Icon */}
            <TouchableOpacity style={styles.bookmarkButton}>
              <Ionicons name={item.bookmarked ? "bookmark" : "bookmark-outline"} size={20} color="#FFFFFF" />
            </TouchableOpacity>

            {/* Overlay Texts based on JSON spec */}
            {item.overlayText && (
              <View style={styles.centerOverlay}>
                {item.overlayText.map((line: string, i: number) => (
                  <Text key={i} style={styles.overlayTextLine}>{line}</Text>
                ))}
              </View>
            )}

            {item.overlayTextHighlight && (
              <View style={styles.centerOverlay}>
                {item.overlayTextHighlight.map((line: any, i: number) => (
                  <View key={i} style={{ flexDirection: 'row' }}>
                    <Text style={[styles.overlayTextLine, { color: '#E63946' }]}>{line.highlight}</Text>
                    <Text style={styles.overlayTextLine}>{line.rest}</Text>
                  </View>
                ))}
              </View>
            )}

            {/* Badges positioning */}
            {item.badge && (
              <View style={[
                styles.badge,
                item.badge.position === 'bottom-left' && { bottom: 10, left: 10 },
                item.badge.position === 'top-left' && { top: 10, left: 10 },
                item.badge.position === 'center' && { bottom: 10, alignSelf: 'center' },
              ]}>
                <Text style={styles.badgeText}>{item.badge.text}</Text>
              </View>
            )}
          </View>

          {/* Card Content Footer */}
          <View style={styles.cardFooter}>
            <Text style={styles.cardTitle} numberOfLines={1}>{item.title}</Text>
            <View style={styles.statsRow}>
              <View style={styles.statItem}>
                <Ionicons name="download-outline" size={13} color={colors.textMuted} />
                <Text style={styles.statText}>{item.stats.downloads}</Text>
              </View>
              {item.stats.rating && (
                <View style={styles.statItem}>
                  <Ionicons name="star" size={13} color="#FFD700" />
                  <Text style={styles.statText}>{item.stats.rating}</Text>
                </View>
              )}
            </View>
          </View>
        </TouchableOpacity>
      </Animated.View>
    );
  };

  const renderMuscleCard = (item: any, index: number) => {
    return (
      <Animated.View
        key={item.id}
        entering={FadeInDown.delay(index * 50).duration(400)}
        style={styles.muscleCard}
      >
        <TouchableOpacity
          activeOpacity={0.7}
          style={styles.muscleContent}
          onPress={() => router.push({ pathname: '/muscle-exercises', params: { muscleId: item.id } })}
        >
          <Image
            source={{ uri: item.image }}
            style={styles.muscleImage}
            contentFit="contain"
          />
          <Text style={styles.muscleName}>{item.name}</Text>
        </TouchableOpacity>
      </Animated.View>
    );
  };

  const renderCoachCard = (item: any, index: number) => (
    <Animated.View
      key={item.id}
      entering={FadeInDown.delay(index * 100).duration(500)}
      style={styles.coachCard}
    >
      <TouchableOpacity
        activeOpacity={0.8}
        style={{ flex: 1 }}
        onPress={() => router.push({
          pathname: '/CoachProfileScreen', // Correspond à CoachProfileScreen.tsx
          params: { coachId: item.id, coachName: item.name }
        })}
      >
        <View style={styles.coachImageContainer}>
          <Image source={{ uri: item.image }} style={styles.coachImage} contentFit="cover" />
        </View>
        <View style={styles.coachInfo}>
          <Text style={styles.coachName} numberOfLines={1}>{item.name}</Text>
          <View style={styles.verifiedRow}>
            {item.verified && <MaterialCommunityIcons name="check-decagram" size={14} color={colors.primary} />}
            <Text style={styles.verifiedText}>Verified Coach</Text>
          </View>
          <TouchableOpacity style={styles.followButton}>
            <Text style={styles.followButtonText}>Follow</Text>
          </TouchableOpacity>
        </View>
      </TouchableOpacity>
    </Animated.View>
  );

  return (
    <SafeAreaView style={styles.root} edges={['top']}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 100 }}>

        {/* Header Search Bar */}
        <View style={styles.header}>
          <View style={styles.searchContainer}>
            <Ionicons name="search" size={20} color={colors.textMuted} style={styles.searchIcon} />
            <TextInput
              style={styles.searchInput}
              placeholder={
                activeTab === 'programs' ? "Search programs..." :
                  activeTab === 'exercises' ? "Search exercises..." :
                    "Search coaches..."
              }
              placeholderTextColor={colors.textMuted}
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
          </View>
        </View>

        {/* Category Tabs */}
        <View style={styles.tabsContainer}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 20, gap: 10 }}>
            {CATEGORY_TABS.map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <TouchableOpacity
                  key={tab.id}
                  style={[styles.tabButton, isActive && styles.tabButtonActive]}
                  onPress={() => setActiveTab(tab.id)}
                  activeOpacity={0.7}
                >
                  <Ionicons name={tab.icon as any} size={16} color={isActive ? colors.primary : colors.text} />
                  <Text style={[styles.tabText, isActive && styles.tabTextActive]}>{tab.label}</Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>

        {/* Dynamic Content Based on Tab */}
        {activeTab === 'programs' && (
          <>
            {/* Popular Programs Section */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Popular Programs</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.scrollSection}>
                {POPULAR_PROGRAMS.map((item, index) => renderProgramCard(item, index))}
              </ScrollView>
            </View>

            {/* Recommended for You Section */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Recommended for You</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.scrollSection}>
                {RECOMMENDED_PROGRAMS.map((item, index) => renderProgramCard(item, index))}
              </ScrollView>
            </View>
          </>
        )}

        {activeTab === 'exercises' && (
          <View style={styles.muscleGrid}>
            {MUSCLE_GROUPS.map((item, index) => renderMuscleCard(item, index))}
          </View>
        )}

        {activeTab === 'coaches' && (
          <>
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Popular Coaches</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.scrollSection}>
                {POPULAR_COACHES.map((item, index) => renderCoachCard(item, index))}
              </ScrollView>
            </View>
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>New Coaches</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.scrollSection}>
                {NEW_COACHES.map((item, index) => renderCoachCard(item, index))}
              </ScrollView>
            </View>
          </>
        )}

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
    header: {
      paddingHorizontal: 20,
      paddingTop: 10,
      paddingBottom: 15,
    },
    searchContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: colors.inputBg,
      borderRadius: 30,
      paddingHorizontal: 15,
      height: 50,
    },
    searchIcon: {
      marginRight: 10,
    },
    searchInput: {
      flex: 1,
      color: colors.text,
      fontFamily: Fonts.regular,
      fontSize: 16,
    },
    tabsContainer: {
      marginBottom: 25,
    },
    tabButton: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: colors.card,
      paddingHorizontal: 16,
      paddingVertical: 10,
      borderRadius: 20,
      borderWidth: 1,
      borderColor: 'transparent',
      gap: 6,
    },
    tabButtonActive: {
      borderColor: colors.primary,
      backgroundColor: colors.card,
    },
    tabText: {
      color: colors.text,
      fontFamily: Fonts.semiBold,
      fontSize: 14,
    },
    tabTextActive: {
      color: colors.primary,
    },
    section: {
      marginBottom: 30,
    },
    sectionTitle: {
      fontSize: 20,
      fontFamily: Fonts.bold,
      color: colors.text,
      paddingHorizontal: 20,
      marginBottom: 15,
    },
    scrollSection: {
      paddingHorizontal: 20,
      gap: 15,
    },
    card: {
      width: 180,
      height: 220,
      backgroundColor: colors.card,
      borderRadius: 16,
      overflow: 'hidden',
    },
    cardImage: {
      flex: 1,
      position: 'relative',
      justifyContent: 'center',
      alignItems: 'center',
    },
    fullImage: {
      width: '100%',
      height: '100%',
    },
    bookmarkButton: {
      position: 'absolute',
      top: 10,
      right: 10,
      zIndex: 10,
      backgroundColor: 'rgba(0,0,0,0.3)',
      borderRadius: 15,
      width: 30,
      height: 30,
      justifyContent: 'center',
      alignItems: 'center',
    },
    topPickBadge: {
      position: 'absolute',
      top: 10,
      alignSelf: 'center',
      backgroundColor: colors.text,
      paddingHorizontal: 10,
      paddingVertical: 4,
      borderRadius: 12,
      zIndex: 10,
    },
    topPickText: {
      color: colors.background,
      fontSize: 10,
      fontFamily: Fonts.bold,
    },
    badge: {
      position: 'absolute',
      backgroundColor: '#E63946',
      paddingHorizontal: 8,
      paddingVertical: 4,
      borderRadius: 4,
    },
    badgeText: {
      color: '#FFFFFF',
      fontSize: 10,
      fontFamily: Fonts.bold,
    },
    centerOverlay: {
      alignItems: 'flex-start',
    },
    overlayTextLine: {
      fontSize: 24,
      fontFamily: Fonts.bold,
      color: '#FFFFFF',
      textShadowColor: 'rgba(0, 0, 0, 0.75)',
      textShadowOffset: { width: -1, height: 1 },
      textShadowRadius: 10,
    },
    cardFooter: {
      padding: 12,
    },
    cardTitle: {
      color: colors.text,
      fontFamily: Fonts.semiBold,
      fontSize: 14,
      marginBottom: 6,
    },
    statsRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
    },
    statItem: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
    },
    statText: {
      color: colors.textMuted,
      fontSize: 13,
      fontFamily: Fonts.regular,
    },
    muscleGrid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      paddingHorizontal: 15,
      justifyContent: 'space-between',
      paddingBottom: 40,
    },
    muscleCard: {
      width: (width - 60) / 3,
      marginBottom: 20,
      alignItems: 'center',
    },
    muscleContent: {
      alignItems: 'center',
    },
    muscleImage: {
      width: 80,
      height: 80,
      marginBottom: 8,
    },
    muscleName: {
      color: colors.text,
      fontFamily: Fonts.bold,
      fontSize: 13,
      textAlign: 'center',
    },
    coachCard: {
      width: 170,
      height: 280,
      backgroundColor: colors.backgroundSecondary,
      borderRadius: 16,
      borderWidth: 1,
      borderColor: colors.border,
      overflow: 'hidden',
    },
    coachImageContainer: {
      height: '55%',
      width: '100%',
    },
    coachImage: {
      width: '100%',
      height: '100%',
    },
    coachInfo: {
      padding: 12,
      alignItems: 'center',
      flex: 1,
      justifyContent: 'space-between',
    },
    coachName: {
      color: colors.text,
      fontFamily: Fonts.bold,
      fontSize: 16,
    },
    verifiedRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
      marginBottom: 10,
    },
    verifiedText: {
      color: colors.textMuted,
      fontSize: 12,
      fontFamily: Fonts.regular,
    },
    followButton: {
      backgroundColor: colors.primary,
      width: '100%',
      paddingVertical: 10,
      borderRadius: 20,
      alignItems: 'center',
    },
    followButtonText: {
      color: colors.primaryText,
      fontFamily: Fonts.bold,
      fontSize: 14,
    },
  });
}
