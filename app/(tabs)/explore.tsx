import { wgerService } from '@/api-service/exercises/wgerService';
import { Fonts } from '@/constants/theme';
import { useTheme } from '@/context/theme';
import { WgerExerciseInfo } from '@/models/exercise';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import React, { useEffect, useState, useRef } from 'react';
import {
  Dimensions,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  Animated as RNAnimated,
} from 'react-native';
import Animated, { FadeInDown, FadeIn } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';

const { width } = Dimensions.get('window');

const SPOT_COVERS: Record<string, string> = {
  CHEST: 'https://images.unsplash.com/photo-1571019614242-c5c5dee9f50b?q=80&w=600&auto=format&fit=crop',
  BACK: 'https://images.unsplash.com/photo-1594381898411-846e7d193883?q=80&w=600&auto=format&fit=crop',
  SHOULDERS: 'https://images.unsplash.com/photo-1581009146145-b5ef050c2e1e?q=80&w=600&auto=format&fit=crop',
  LEGS: 'https://images.unsplash.com/photo-1526506190301-3ddf28a7e0ad?q=80&w=600&auto=format&fit=crop',
  ARMS: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?q=80&w=600&auto=format&fit=crop',
  ABS: 'https://images.unsplash.com/photo-1540497077202-7c8a39991618?q=80&w=600&auto=format&fit=crop',
  FULL_BODY: 'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?q=80&w=600&auto=format&fit=crop',
};

const GYM_COVERS = Object.values(SPOT_COVERS);

const CATEGORY_KEYWORDS: Record<string, string> = {
  chest: 'CHEST', pectoraux: 'CHEST', pec: 'CHEST',
  back: 'BACK', dos: 'BACK',
  shoulder: 'SHOULDERS', epaule: 'SHOULDERS', épaul: 'SHOULDERS',
  leg: 'LEGS', jambe: 'LEGS', quadriceps: 'LEGS', cuisse: 'LEGS',
  arm: 'ARMS', bras: 'ARMS', biceps: 'ARMS', triceps: 'ARMS',
  ab: 'ABS', abs: 'ABS', abdo: 'ABS',
  fullbody: 'FULL_BODY', corps: 'FULL_BODY', complet: 'FULL_BODY',
};

function getProgramCover(category: string, index: number): string {
  const lower = category.toLowerCase();
  for (const [keyword, spot] of Object.entries(CATEGORY_KEYWORDS)) {
    if (lower.includes(keyword)) return SPOT_COVERS[spot];
  }
  return GYM_COVERS[index % GYM_COVERS.length];
}

const CATEGORY_TABS = [
  { id: 'programs', icon: 'flash' },
  { id: 'exercises', icon: 'dumbbell' },
  { id: 'coaches', icon: 'account-group' },
];



import { programmeSportifClientService } from '@/api-service/client-service/programmeSportifClientService';
import { ProgrammeSportifClientDto, Level, Goal } from '@/models/programmeSportifClient';
import CoachClientService from '@/api-service/coachClientService';
import { CoachSummaryDto } from '@/models/coachClient';
import { referenceDataService } from '@/api-service/shared/referenceDataService';
import { BodyPartDto } from '@/models/exercice';

const getMuscleImage = (name: string): string => {
  if (!name) return 'https://my.lyfta.app/icons/muscles/ic_chip_chest_b.svg';
  const n = name.toLowerCase();
  if (n.includes('chest') || n.includes('pect')) return 'https://my.lyfta.app/icons/muscles/ic_chip_chest_b.svg';
  if (n.includes('bicep')) return 'https://my.lyfta.app/icons/muscles/chip_biceps_b.svg';
  if (n.includes('tricep')) return 'https://my.lyfta.app/icons/muscles/chip_triceps_b.svg';
  if (n.includes('back') || n.includes('dos')) return 'https://my.lyfta.app/icons/muscles/ic_chip_back_b.svg';
  if (n.includes('shoulder') || n.includes('épaul') || n.includes('epaul')) return 'https://my.lyfta.app/icons/muscles/ic_chip_shoulders_b.svg';
  if (n.includes('ab')) return 'https://my.lyfta.app/icons/muscles/chip_abs_b.svg';
  if (n.includes('quad') || n.includes('jambe') || n.includes('leg')) return 'https://my.lyfta.app/icons/muscles/chip_quadriceps_b.svg';
  if (n.includes('hamstring') || n.includes('ischio')) return 'https://my.lyfta.app/icons/muscles/chip_hamstrings_b.svg';
  if (n.includes('hip') || n.includes('hanch') || n.includes('glute') || n.includes('fess')) return 'https://my.lyfta.app/icons/muscles/ic_chip_hips_b.svg';
  if (n.includes('calv') || n.includes('mollet')) return 'https://my.lyfta.app/icons/muscles/ic_chip_calves_b.svg';
  if (n.includes('forearm') || n.includes('avant')) return 'https://my.lyfta.app/icons/muscles/ic_chip_forearms_b.svg';
  if (n.includes('neck') || n.includes('cou')) return 'https://my.lyfta.app/icons/muscles/ic_chip_neck_b.svg';
  if (n.includes('arm') || n.includes('bras')) return 'https://my.lyfta.app/icons/muscles/chip_biceps_b.svg';
  return 'https://my.lyfta.app/icons/muscles/ic_chip_chest_b.svg';
};

export default function ExploreScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const { colors } = useTheme();
  const styles = makeStyles(colors);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState('programs');

  const [popularPrograms, setPopularPrograms] = useState<ProgrammeSportifClientDto[]>([]);
  const [newPrograms, setNewPrograms] = useState<ProgrammeSportifClientDto[]>([]);
  const [coaches, setCoaches] = useState<CoachSummaryDto[]>([]);
  const [bodyParts, setBodyParts] = useState<BodyPartDto[]>([]);
  const fadeAnim = useRef(new RNAnimated.Value(0)).current;

  const [selectedLevel, setSelectedLevel] = useState<Level | undefined>();
  const [selectedGoal, setSelectedGoal] = useState<Goal | undefined>();

  // Animation effect
  useEffect(() => {
    fadeAnim.setValue(0);
    RNAnimated.timing(fadeAnim, {
      toValue: 1,
      duration: 300,
      useNativeDriver: true,
    }).start();
  }, [activeTab]);

  // Fetching effect for Programs
  useEffect(() => {
    if (activeTab === 'programs') {
      const timeoutId = setTimeout(() => {
        const loadPrograms = async () => {
          try {
            if (!searchQuery && !selectedLevel && !selectedGoal) {
              const random = await programmeSportifClientService.getRandomProgrammes(5);
              setPopularPrograms(Array.isArray(random) ? random : (random as any)?.content || []);
            } else {
              setPopularPrograms([]);
            }
            
            const paged = await programmeSportifClientService.getProgrammes({
              page: 0,
              size: 10,
              recherche: searchQuery || undefined,
              level: selectedLevel,
              goal: selectedGoal
            });
            setNewPrograms(Array.isArray(paged) ? paged : (paged as any)?.content || []);
          } catch (error) {
            console.error("Failed to fetch programs:", error);
          }
        };
        loadPrograms();
      }, 300); // Debounce
      return () => clearTimeout(timeoutId);
    }
  }, [activeTab, searchQuery, selectedLevel, selectedGoal]);

  // Fetching effect for Coaches
  useEffect(() => {
    if (activeTab === 'coaches') {
      const loadCoaches = async () => {
        try {
          const pageData = await CoachClientService.getAllCoaches(0, 10);
          setCoaches(pageData.content);
        } catch (error) {
          console.error("Failed to fetch coaches:", error);
        }
      };
      loadCoaches();
    }
  }, [activeTab]);

  // Fetching effect for Body Parts (Exercises tab)
  useEffect(() => {
    if (activeTab === 'exercises') {
      const timeoutId = setTimeout(() => {
        const loadBodyParts = async () => {
          try {
            const parts = await referenceDataService.getBodyParts(searchQuery || undefined);
            setBodyParts(parts);
          } catch (error) {
            console.error("Failed to fetch body parts:", error);
          }
        };
        loadBodyParts();
      }, 300); // Debounce
      return () => clearTimeout(timeoutId);
    }
  }, [activeTab, searchQuery]);

  const renderProgramCard = (item: ProgrammeSportifClientDto, index: number) => {
    const imageUrl = getProgramCover(item.category, index);
    const duration = item.durationWeeks ? `${item.durationWeeks} ${t('tabs.explore.weeks')}` : '';
    const coachName = item.coachFirstName ? `${item.coachFirstName} ${item.coachLastName}` : null;
    
    return (
      <Animated.View key={item.id} entering={FadeInDown.delay(index * 100).duration(400)} style={styles.programCard}>
        <TouchableOpacity activeOpacity={0.8} onPress={() => router.push({ pathname: '/programme/programme-detaille', params: { id: item.id } })}>
          <View style={styles.programImageContainer}>
            <Image source={{ uri: imageUrl }} style={styles.programImage} contentFit="cover" />
            <View style={styles.programOverlay} />
            <View style={styles.programBadges}>
              <View style={[styles.programBadge, { backgroundColor: 'rgba(0,255,136,0.2)' }]}>
                <Text style={[styles.programBadgeText, { color: '#00FF88' }]}>{item.level}</Text>
              </View>
              {item.prix != null && (
                <View style={[styles.programBadge, { backgroundColor: 'rgba(255,255,255,0.2)', marginTop: 4 }]}>
                  <Text style={[styles.programBadgeText, { color: '#FFF' }]}>{item.prix === 0 ? 'Gratuit' : `${item.prix}€`}</Text>
                </View>
              )}
              {item.modePlanification && (
                <View style={[styles.programBadge, { backgroundColor: 'rgba(50, 150, 255, 0.2)', marginTop: 4 }]}>
                  <Text style={[styles.programBadgeText, { color: '#66B2FF' }]}>
                    {item.modePlanification === 'DATES_FIXES' ? 'Dates Fixes' : 'Flexible'}
                  </Text>
                </View>
              )}
            </View>
          </View>
          <View style={styles.programInfo}>
            <Text style={[styles.programTitle, { color: colors.text }]} numberOfLines={1}>{item.title}</Text>
            {coachName && <Text style={[styles.programDuration, { color: colors.textMuted, fontSize: 12, marginBottom: 2 }]}>{t('tabs.explore.by')} {coachName}</Text>}
            {!!duration && <Text style={[styles.programDuration, { color: colors.textMuted }]}>{duration}</Text>}
            <View style={styles.programStats}>
              <View style={styles.statRow}>
                <MaterialCommunityIcons name="account-group" size={14} color={colors.textMuted} />
                <Text style={styles.statText}>{item.activeClients || '0'}</Text>
              </View>
              <View style={styles.statRow}>
                {[1, 2, 3, 4, 5].map((i) => (
                  <Ionicons
                    key={i}
                    name={i <= Math.round(item.rating || 0) ? 'star' : 'star-outline'}
                    size={12}
                    color="#FFD700"
                  />
                ))}
              </View>
            </View>
          </View>
        </TouchableOpacity>
      </Animated.View>
    );
  };

  const renderMuscleCard = (item: BodyPartDto, index: number) => {
    const imageUrl = getMuscleImage(item.name);
    return (
      <Animated.View key={item.id} entering={FadeInDown.delay(index * 50).duration(400)} style={styles.muscleCard}>
        <TouchableOpacity activeOpacity={0.7} style={[styles.muscleContent, { backgroundColor: colors.backgroundSecondary, borderColor: colors.border }]} onPress={() => router.push({ pathname: '/workout/muscle-exercises', params: { muscleId: item.id } })}>
          <Image source={{ uri: imageUrl }} style={styles.muscleImage} contentFit="contain" />
          <Text style={[styles.muscleName, { color: colors.text }]}>{item.name}</Text>
        </TouchableOpacity>
      </Animated.View>
    );
  };

  const renderCoachCard = (item: CoachSummaryDto, index: number) => {
    const imageUrl = item.image || 'https://images.unsplash.com/photo-1568602471122-7832951cc4c5?q=80&w=400';
    return (
      <Animated.View key={item.id} entering={FadeInDown.delay(index * 100).duration(400)} style={styles.coachCard}>
        <TouchableOpacity activeOpacity={0.8} style={[styles.coachCardInner, { backgroundColor: colors.backgroundSecondary, borderColor: colors.border }]} onPress={() => router.push({ pathname: '/profile/CoachProfileScreen', params: { coachId: item.id, coachName: item.name } })}>
          <Image source={{ uri: imageUrl }} style={styles.coachImageFull} contentFit="cover" />
          <View style={styles.coachOverlay}>
            <Text style={styles.coachName} numberOfLines={1}>
              {item.name} {item.verified && <MaterialCommunityIcons name="check-decagram" size={16} color="#00FF88" />}
            </Text>
            <Text style={styles.coachSpecialty} numberOfLines={1}>{item.specialties}</Text>
          </View>
        </TouchableOpacity>
      </Animated.View>
    );
  };

  return (
    <View style={styles.container}>
      {/* Background blobs */}
      <View style={styles.bgDecor}>
        <View style={styles.circle1} />
        <View style={styles.circle2} />
      </View>

      <SafeAreaView style={styles.safeArea} edges={['top']}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={[styles.headerTitle, { color: colors.text }]}>{t('tabs.explore.title')}</Text>
          <TouchableOpacity style={styles.filterBtn}>
            <Ionicons name="options-outline" size={24} color={colors.text} />
          </TouchableOpacity>
        </View>

        {/* Search Bar */}
        <View style={styles.searchContainer}>
          <View style={[styles.searchBox, { backgroundColor: colors.backgroundSecondary, borderColor: colors.border }]}>
            <Ionicons name="search" size={20} color={colors.textMuted} />
            <TextInput
              style={[styles.searchInput, { color: colors.text }]}
              placeholder={activeTab === 'programs' ? t('tabs.explore.searchProgram') : activeTab === 'exercises' ? t('tabs.explore.searchExercise') : t('tabs.explore.searchCoach')}
              placeholderTextColor={colors.textMuted}
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
          </View>
        </View>

        {/* Tabs */}
        <View style={styles.tabsContainer}>
          {CATEGORY_TABS.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <TouchableOpacity
                key={tab.id}
                style={[
                  styles.tabButton,
                  { backgroundColor: isActive ? '#00FF8815' : 'transparent', borderColor: isActive ? '#00FF88' : 'transparent' }
                ]}
                onPress={() => setActiveTab(tab.id)}
                activeOpacity={0.7}
              >
                <MaterialCommunityIcons name={tab.icon as any} size={18} color={isActive ? '#00FF88' : colors.textMuted} />
                <Text style={[styles.tabText, { color: isActive ? '#00FF88' : colors.textMuted }]}>{t(`tabs.explore.${tab.id}`)}</Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Content */}
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
          <RNAnimated.View style={{ opacity: fadeAnim }}>

            {activeTab === 'programs' && (
              <>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filtersScroll}>
                  <TouchableOpacity 
                    style={[styles.filterChip, selectedLevel === 'DEBUTANT' && styles.filterChipActive]}
                    onPress={() => setSelectedLevel(selectedLevel === 'DEBUTANT' ? undefined : 'DEBUTANT')}
                  >
                    <Text style={[styles.filterChipText, selectedLevel === 'DEBUTANT' && styles.filterChipTextActive]}>Débutant</Text>
                  </TouchableOpacity>
                  <TouchableOpacity 
                    style={[styles.filterChip, selectedLevel === 'INTERMEDIAIRE' && styles.filterChipActive]}
                    onPress={() => setSelectedLevel(selectedLevel === 'INTERMEDIAIRE' ? undefined : 'INTERMEDIAIRE')}
                  >
                    <Text style={[styles.filterChipText, selectedLevel === 'INTERMEDIAIRE' && styles.filterChipTextActive]}>Intermédiaire</Text>
                  </TouchableOpacity>
                  <TouchableOpacity 
                    style={[styles.filterChip, selectedLevel === 'AVANCE' && styles.filterChipActive]}
                    onPress={() => setSelectedLevel(selectedLevel === 'AVANCE' ? undefined : 'AVANCE')}
                  >
                    <Text style={[styles.filterChipText, selectedLevel === 'AVANCE' && styles.filterChipTextActive]}>Avancé</Text>
                  </TouchableOpacity>

                  <View style={styles.filterSeparator} />
                  
                  <TouchableOpacity 
                    style={[styles.filterChip, selectedGoal === 'PRISE_DE_MASSE' && styles.filterChipActive]}
                    onPress={() => setSelectedGoal(selectedGoal === 'PRISE_DE_MASSE' ? undefined : 'PRISE_DE_MASSE')}
                  >
                    <Text style={[styles.filterChipText, selectedGoal === 'PRISE_DE_MASSE' && styles.filterChipTextActive]}>Masse</Text>
                  </TouchableOpacity>
                  <TouchableOpacity 
                    style={[styles.filterChip, selectedGoal === 'PERTE_DE_POIDS' && styles.filterChipActive]}
                    onPress={() => setSelectedGoal(selectedGoal === 'PERTE_DE_POIDS' ? undefined : 'PERTE_DE_POIDS')}
                  >
                    <Text style={[styles.filterChipText, selectedGoal === 'PERTE_DE_POIDS' && styles.filterChipTextActive]}>Perte poids</Text>
                  </TouchableOpacity>
                  <TouchableOpacity 
                    style={[styles.filterChip, selectedGoal === 'FORCE' && styles.filterChipActive]}
                    onPress={() => setSelectedGoal(selectedGoal === 'FORCE' ? undefined : 'FORCE')}
                  >
                    <Text style={[styles.filterChipText, selectedGoal === 'FORCE' && styles.filterChipTextActive]}>Force</Text>
                  </TouchableOpacity>
                </ScrollView>

                {popularPrograms.length > 0 && (
                  <View style={styles.section}>
                    <View style={styles.sectionHeader}>
                      <Text style={[styles.sectionTitle, { color: colors.text }]}>{t('tabs.explore.popular')}</Text>
                      <Text style={styles.seeAllText}>{t('tabs.explore.seeAll')}</Text>
                    </View>
                    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.hScroll}>
                      {popularPrograms.map((item, index) => renderProgramCard(item, index))}
                    </ScrollView>
                  </View>
                )}

                <View style={styles.section}>
                  <View style={styles.sectionHeader}>
                    <Text style={[styles.sectionTitle, { color: colors.text }]}>
                      {searchQuery || selectedLevel || selectedGoal ? "Résultats de recherche" : t('tabs.explore.new')}
                    </Text>
                  </View>
                  <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.hScroll}>
                    {newPrograms.length > 0 ? newPrograms.map((item, index) => renderProgramCard(item, index)) : (
                      <Text style={{color: colors.textMuted}}>Aucun programme trouvé.</Text>
                    )}
                  </ScrollView>
                </View>
              </>
            )}

            {activeTab === 'exercises' && (
              <View style={styles.section}>
                <Text style={[styles.sectionTitle, { color: colors.text, paddingHorizontal: 20, marginBottom: 16 }]}>{t('tabs.explore.muscleGroups')}</Text>
                <View style={styles.muscleGrid}>
                  {bodyParts.map((item, index) => renderMuscleCard(item, index))}
                </View>
              </View>
            )}

            {activeTab === 'coaches' && (
              <View style={styles.section}>
                <Text style={[styles.sectionTitle, { color: colors.text, paddingHorizontal: 20, marginBottom: 16 }]}>{t('tabs.explore.coachesRecommended')}</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.hScroll}>
                  {coaches.length > 0 ? coaches.map((item, index) => renderCoachCard(item, index)) : <Text style={{color: colors.textMuted}}>{t('tabs.explore.loading')}</Text>}
                </ScrollView>
              </View>
            )}

          </RNAnimated.View>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

const makeStyles = (colors: ReturnType<typeof useTheme>['colors']) => StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  bgDecor: { ...StyleSheet.absoluteFillObject, zIndex: 0, overflow: 'hidden' },
  circle1: { position: 'absolute', width: 300, height: 300, borderRadius: 150, top: -100, right: -100, borderWidth: 1, borderColor: '#00ff8820', opacity: 0.3 },
  circle2: { position: 'absolute', width: 200, height: 200, borderRadius: 100, bottom: 100, left: -50, borderWidth: 1, borderColor: '#00ff8810', opacity: 0.2 },
  safeArea: { flex: 1, zIndex: 1 },

  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingTop: 10, paddingBottom: 16 },
  headerTitle: { fontSize: 28, fontFamily: Fonts.bold, letterSpacing: -0.5 },
  filterBtn: { width: 44, height: 44, borderRadius: 22, backgroundColor: 'rgba(255,255,255,0.05)', justifyContent: 'center', alignItems: 'center' },

  searchContainer: { paddingHorizontal: 20, marginBottom: 20 },
  searchBox: { flexDirection: 'row', alignItems: 'center', height: 50, borderRadius: 14, borderWidth: 1, paddingHorizontal: 16, gap: 10 },
  searchInput: { flex: 1, fontFamily: Fonts.regular, fontSize: 15 },

  tabsContainer: { flexDirection: 'row', paddingHorizontal: 20, gap: 8, marginBottom: 24 },
  tabButton: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 12, borderRadius: 14, borderWidth: 1, gap: 6 },
  tabText: { fontFamily: Fonts.semiBold, fontSize: 13 },

  scrollContent: { paddingBottom: 120 },

  section: { marginBottom: 32 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', paddingHorizontal: 20, marginBottom: 16 },
  sectionTitle: { fontSize: 20, fontFamily: Fonts.bold },
  seeAllText: { fontSize: 14, fontFamily: Fonts.semiBold, color: '#00FF88' },
  hScroll: { paddingHorizontal: 20, gap: 16 },

  // Filters
  filtersScroll: { paddingHorizontal: 20, gap: 8, marginBottom: 20, alignItems: 'center' },
  filterChip: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20, borderWidth: 1, borderColor: colors.border, backgroundColor: 'transparent' },
  filterChipActive: { backgroundColor: '#00FF88', borderColor: '#00FF88' },
  filterChipText: { fontSize: 13, fontFamily: Fonts.medium, color: colors.text },
  filterChipTextActive: { color: '#000' },
  filterSeparator: { width: 1, height: 20, backgroundColor: colors.border, marginHorizontal: 4 },

  // Program Card
  programCard: { width: width * 0.65, borderRadius: 20, overflow: 'hidden' },
  programImageContainer: { height: 160, position: 'relative', borderRadius: 20, overflow: 'hidden' },
  programImage: { width: '100%', height: '100%' },
  programOverlay: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.2)' },
  programBadges: { position: 'absolute', top: 12, left: 12 },
  programBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 10 },
  programBadgeText: { fontSize: 11, fontFamily: Fonts.bold },
  programInfo: { paddingVertical: 12 },
  programTitle: { fontSize: 16, fontFamily: Fonts.bold, marginBottom: 4 },
  programDuration: { fontSize: 13, fontFamily: Fonts.medium, marginBottom: 8 },
  programStats: { flexDirection: 'row', gap: 16 },
  statRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  statText: { fontSize: 12, fontFamily: Fonts.medium, color: colors.textMuted },

  // Muscle Grid
  muscleGrid: { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: 15, justifyContent: 'space-between', gap: 10 },
  muscleCard: { width: (width - 50) / 2, marginBottom: 4 },
  muscleContent: { alignItems: 'center', padding: 16, borderRadius: 16, borderWidth: 1 },
  muscleImage: { width: 60, height: 60, marginBottom: 10, opacity: 0.9 },
  muscleName: { fontFamily: Fonts.semiBold, fontSize: 14, textAlign: 'center' },

  // Coach Card
  coachCard: { width: width * 0.45, height: 220 },
  coachCardInner: { flex: 1, borderRadius: 20, overflow: 'hidden', borderWidth: 1 },
  coachImageFull: { width: '100%', height: '100%' },
  coachOverlay: { position: 'absolute', bottom: 0, left: 0, right: 0, padding: 12, paddingTop: 30, backgroundColor: 'rgba(0,0,0,0.6)' },
  coachName: { color: '#FFF', fontSize: 15, fontFamily: Fonts.bold, marginBottom: 2 },
  coachSpecialty: { color: 'rgba(255,255,255,0.7)', fontSize: 12, fontFamily: Fonts.medium },
});
