import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Dimensions,
  ActivityIndicator,
  TextInput,
} from 'react-native';
import { exerciceService } from '@/api-service/shared/exerciceService';
import { referenceDataService } from '@/api-service/shared/referenceDataService';
import { BodyPartDto } from '@/models/exercice';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Fonts } from '@/constants/theme';
import { useTheme } from '@/context/theme';
import { workoutStore, Exercise } from '@/store/workoutStore';
import Animated, { FadeInDown } from 'react-native-reanimated';

const { width } = Dimensions.get('window');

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



const MUSCLE_MEASURE_MAP: Record<string, { label: string; unit: string } | null> = {
  chest:      { label: 'Chest',        unit: 'cm' },
  biceps:     { label: 'Left bicep',   unit: 'cm' },
  triceps:    null,
  back:       null,
  shoulders:  { label: 'Shoulders',   unit: 'cm' },
  abs:        { label: 'Waist',        unit: 'cm' },
  quadriceps: { label: 'Left thigh',  unit: 'cm' },
  hamstrings: null,
  hips:       { label: 'Hips',         unit: 'cm' },
  calves:     { label: 'Left calf',   unit: 'cm' },
  forearms:   { label: 'Left forearm', unit: 'cm' },
  neck:       { label: 'Neck',         unit: 'cm' },
};



export default function MuscleExercisesScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();

  const initialMuscleId = typeof params.muscleId === 'string' ? params.muscleId : 'chest';
  const mode = typeof params.mode === 'string' ? params.mode : 'browse'; 

  const [activeMuscle, setActiveMuscle] = useState(initialMuscleId);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [bodyParts, setBodyParts] = useState<BodyPartDto[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isSearchActive, setIsSearchActive] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  
  const { colors } = useTheme();

  useEffect(() => {
    const loadData = async () => {
      try {
        const parts = await referenceDataService.getBodyParts();
        setBodyParts(parts);
      } catch (err) {
        console.error("Failed to fetch body parts:", err);
      }
    };
    loadData();
  }, []);

  useEffect(() => {
    const loadExercises = async () => {
      // Attendons que la liste des bodyParts soit chargée pour pouvoir résoudre le nom
      if (bodyParts.length === 0) return;

      setIsLoading(true);
      try {
        const activePart = bodyParts.find(p => p.id === activeMuscle);
        // Si on trouve le groupe musculaire, on passe son nom (ex: "Pectoraux"), sinon on fallback sur l'ID
        const bodyPartName = activePart ? activePart.name : activeMuscle;

        const pageData = await exerciceService.getAllExercices({ bodyPart: bodyPartName, size: 50 });
        
        if (pageData && pageData.content.length > 0) {
          const mapped: Exercise[] = pageData.content.map((item) => ({
            id: item.id,
            title: item.name.charAt(0).toUpperCase() + item.name.slice(1),
            muscle: (item.bodyPart || '').charAt(0).toUpperCase() + (item.bodyPart || '').slice(1),
            image: item.gifUrl,
          }));
          setExercises(mapped);
        } else {
          setExercises([]);
        }
      } catch (err) {
        console.error("Failed to fetch exercises:", err);
        setExercises([]);
      }
      setIsLoading(false);
    };

    loadExercises();
  }, [activeMuscle, bodyParts]);
  const styles = makeStyles(colors);

  const measureInfo = MUSCLE_MEASURE_MAP[activeMuscle] ?? null;

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleAddExercises = () => {
    const selected = exercises.filter((ex) => selectedIds.has(ex.id));
    workoutStore.addExercises(selected);
    router.back();
  };

  const filteredExercises = exercises.filter(ex => 
    ex.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const renderExerciseCard = (item: Exercise, index: number) => {
    const isSelected = selectedIds.has(item.id);

    return (
      <Animated.View key={item.id} entering={FadeInDown.delay(index * 100).duration(400)}>
        <TouchableOpacity
          style={[styles.card, isSelected && styles.cardSelected]}
          activeOpacity={0.75}
          onPress={() => {
            if (mode === 'select') {
              toggleSelect(item.id);
            } else {
              router.push({
                pathname: '/workout/exercise-details',
                params: { exerciseId: item.id, title: item.title },
              });
            }
          }}
        >
          <View style={styles.cardImageContainer}>
            <Image 
              source={{ uri: 'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?q=80&w=400&auto=format&fit=crop' }} 
              style={styles.cardImage} 
              contentFit="cover" 
            />

            {/* Selection overlay */}
            {mode === 'select' && (
              <View style={[styles.checkBadge, isSelected && styles.checkBadgeSelected]}>
                {isSelected && <Ionicons name="checkmark" size={14} color={colors.background} />}
              </View>
            )}

            {/* Browse mode buttons */}
            {mode !== 'select' && (
              <>
                <TouchableOpacity style={styles.cardBookmarkButton}>
                  <Ionicons name="bookmark-outline" size={18} color={colors.text} />
                </TouchableOpacity>
                <TouchableOpacity style={styles.cardHelpButton}>
                  <Text style={styles.helpText}>?</Text>
                </TouchableOpacity>
              </>
            )}
          </View>
          <View style={styles.cardFooter}>
            <Text style={styles.cardTitle} numberOfLines={1}>{item.title}</Text>
            <Text style={styles.cardSubtitle}>{item.muscle}</Text>
          </View>
        </TouchableOpacity>
      </Animated.View>
    );
  };

  return (
    <SafeAreaView style={styles.root}>
      {/* Header */}
      <Animated.View entering={FadeInDown.delay(100).duration(400)} style={styles.header}>
        {isSearchActive ? (
          <>
            <TouchableOpacity onPress={() => { setIsSearchActive(false); setSearchQuery(''); }} style={styles.headerIcon}>
              <Ionicons name="arrow-back" size={24} color={colors.text} />
            </TouchableOpacity>
            <TextInput
              style={[styles.searchInput, { color: colors.text }]}
              placeholder="Search exercises..."
              placeholderTextColor={colors.textMuted}
              value={searchQuery}
              onChangeText={setSearchQuery}
              autoFocus
            />
            {searchQuery.length > 0 && (
              <TouchableOpacity onPress={() => setSearchQuery('')} style={styles.headerIcon}>
                <Ionicons name="close-circle" size={20} color={colors.textMuted} />
              </TouchableOpacity>
            )}
          </>
        ) : (
          <>
            <TouchableOpacity onPress={() => router.back()} style={styles.headerIcon}>
              <Ionicons name="close" size={28} color={colors.text} />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>
              {mode === 'select' ? 'Select Exercises' : 'Exercises'}
            </Text>
            <View style={styles.headerRight}>
              <TouchableOpacity style={styles.headerIcon} onPress={() => setIsSearchActive(true)}>
                <Ionicons name="search" size={24} color={colors.text} />
              </TouchableOpacity>
              <TouchableOpacity style={styles.headerIcon}>
                <Ionicons name="options-outline" size={24} color={colors.text} />
              </TouchableOpacity>
              {mode !== 'select' && (
                <TouchableOpacity style={styles.headerIcon}>
                  <Ionicons name="add" size={28} color={colors.text} />
                </TouchableOpacity>
              )}
            </View>
          </>
        )}
      </Animated.View>

      {/* Horizontal Muscle Selector */}
      <Animated.View entering={FadeInDown.delay(200).duration(400)} style={styles.muscleSelectorContainer}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.muscleSelector}>
          <TouchableOpacity style={styles.muscleSelectorBookmark}>
            <Ionicons name="bookmark-outline" size={24} color={colors.text} />
          </TouchableOpacity>
          {bodyParts.map((muscle) => {
            const isActive = activeMuscle === muscle.id;
            const imageUrl = getMuscleImage(muscle.name);
            return (
              <TouchableOpacity
                key={muscle.id}
                onPress={() => setActiveMuscle(muscle.id)}
                style={[styles.muscleItem, isActive && styles.muscleItemActive]}
              >
                <Image source={{ uri: imageUrl }} style={styles.muscleIcon} contentFit="contain" />
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </Animated.View>

      {/* Measure Banner */}
      {measureInfo && mode !== 'select' && (
        <Animated.View entering={FadeInDown.delay(300).duration(400)}>
          <TouchableOpacity
            style={[styles.measureBanner, { backgroundColor: colors.card, borderColor: colors.border }]}
            onPress={() =>
              router.push({ pathname: '/tracking/measure-detail', params: { label: measureInfo.label, unit: measureInfo.unit } })
            }
            activeOpacity={0.8}
          >
            <Ionicons name="body-outline" size={20} color={colors.primary} style={{ marginRight: 10 }} />
            <View style={{ flex: 1 }}>
              <Text style={[styles.measureBannerTitle, { color: colors.text }]}>
                Measure: {measureInfo.label}
              </Text>
              <Text style={[styles.measureBannerSub, { color: colors.textMuted }]}>
                Track your {measureInfo.label.toLowerCase()} progress
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color={colors.textMuted} />
          </TouchableOpacity>
        </Animated.View>
      )}

      {/* List header */}
      <Animated.View entering={FadeInDown.delay(350).duration(400)} style={styles.listHeader}>
        <Text style={styles.listTitle}>All Exercises</Text>
        <TouchableOpacity>
          <Ionicons name="list" size={24} color={colors.text} />
        </TouchableOpacity>
      </Animated.View>

      {/* Exercises Grid */}
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scrollContent,
          mode === 'select' && selectedIds.size > 0 && { paddingBottom: 110 },
        ]}
      >
        <View style={styles.gridContainer}>
          {isLoading ? (
            <View style={{ flex: 1, alignItems: 'center', marginTop: 40 }}>
              <ActivityIndicator size="large" color={colors.primary} />
            </View>
          ) : (
            filteredExercises.length > 0 ? (
              filteredExercises.map((item, index) => renderExerciseCard(item, index))
            ) : (
              <View style={{ flex: 1, alignItems: 'center', marginTop: 40 }}>
                <Text style={{ color: colors.textMuted, fontFamily: Fonts.regular }}>No exercises found</Text>
              </View>
            )
          )}
        </View>
      </ScrollView>

      {/* Floating Add Button — selection mode only */}
      {mode === 'select' && selectedIds.size > 0 && (
        <Animated.View entering={FadeInDown.delay(200).springify()} style={styles.addButtonWrap}>
          <TouchableOpacity style={styles.addButton} onPress={handleAddExercises} activeOpacity={0.9}>
            <Ionicons name="add-circle" size={22} color={colors.background} style={{ marginRight: 8 }} />
            <Text style={styles.addButtonText}>
              Add {selectedIds.size} exercise{selectedIds.size > 1 ? 's' : ''}
            </Text>
          </TouchableOpacity>
        </Animated.View>
      )}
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
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: 15,
      paddingVertical: 15,
    },
    headerIcon: { padding: 5 },
    headerTitle: {
      fontSize: 20,
      fontFamily: Fonts.bold,
      color: colors.text,
      flex: 1,
      marginLeft: 15,
    },
    headerRight: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 15,
    },
    searchInput: {
      flex: 1,
      fontSize: 16,
      fontFamily: Fonts.regular,
      marginLeft: 10,
      paddingVertical: 8,
    },
    muscleSelectorContainer: {
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
      paddingBottom: 15,
    },
    muscleSelector: {
      paddingHorizontal: 15,
      alignItems: 'center',
      gap: 15,
    },
    muscleSelectorBookmark: { marginRight: 10 },
    muscleItem: {
      width: 60,
      height: 60,
      borderRadius: 8,
      borderWidth: 1,
      borderColor: 'transparent',
      overflow: 'hidden',
      justifyContent: 'center',
      alignItems: 'center',
    },
    muscleItemActive: { borderColor: colors.primary },
    muscleIcon: { width: '100%', height: '100%' },
    measureBanner: {
      flexDirection: 'row',
      alignItems: 'center',
      marginHorizontal: 15,
      marginVertical: 10,
      padding: 14,
      borderRadius: 12,
      borderWidth: 1,
    },
    measureBannerTitle: { fontSize: 14, fontFamily: Fonts.bold },
    measureBannerSub:   { fontSize: 12, fontFamily: Fonts.regular, marginTop: 2 },
    listHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingHorizontal: 20,
      paddingVertical: 20,
    },
    listTitle: { fontSize: 16, fontFamily: Fonts.bold, color: colors.text },
    scrollContent: { paddingBottom: 40 },
    gridContainer: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      paddingHorizontal: 10,
      justifyContent: 'space-between',
    },

    /* Card */
    card: {
      width: (width - 30) / 2,
      backgroundColor: colors.card,
      borderRadius: 12,
      marginBottom: 15,
      overflow: 'hidden',
      borderWidth: 2,
      borderColor: 'transparent',
    },
    cardSelected: {
      borderColor: colors.primary,
    },
    cardImageContainer: {
      width: '100%',
      height: 160,
      backgroundColor: colors.backgroundSecondary,
      position: 'relative',
      justifyContent: 'center',
      alignItems: 'center',
    },
    cardImage:          { width: '80%', height: '80%' },
    cardBookmarkButton: { position: 'absolute', top: 10, left: 10, padding: 5 },
    cardHelpButton:     { position: 'absolute', top: 10, right: 10, padding: 5 },
    helpText:           { color: colors.textMuted, fontSize: 16, fontFamily: Fonts.regular },
    cardFooter:         { padding: 12 },
    cardTitle:          { fontSize: 15, fontFamily: Fonts.semiBold, color: colors.text, marginBottom: 4 },
    cardSubtitle:       { fontSize: 13, fontFamily: Fonts.regular, color: colors.textMuted },

    /* Check badge (top-right of image in select mode) */
    checkBadge: {
      position: 'absolute',
      top: 10,
      right: 10,
      width: 26,
      height: 26,
      borderRadius: 13,
      borderWidth: 2,
      borderColor: colors.text,
      backgroundColor: 'transparent',
      justifyContent: 'center',
      alignItems: 'center',
    },
    checkBadgeSelected: {
      backgroundColor: colors.primary,
      borderColor: colors.primary,
    },

    /* Floating add button */
    addButtonWrap: {
      position: 'absolute',
      bottom: 24,
      left: 20,
      right: 20,
    },
    addButton: {
      backgroundColor: colors.text,
      borderRadius: 50,
      paddingVertical: 18,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.3,
      shadowRadius: 10,
      elevation: 8,
    },
    addButtonText: {
      color: colors.background,
      fontSize: 16,
      fontFamily: Fonts.bold,
    },
  });
}
