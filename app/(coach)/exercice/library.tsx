import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  StyleSheet,
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Dimensions,
  TextInput,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { useRouter, useNavigation } from 'expo-router';
import { Fonts } from '@/constants/theme';
import { useTheme } from '@/context/theme';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { DrawerActions } from '@react-navigation/native';

const { width } = Dimensions.get('window');
const CARD_WIDTH = (width - 52) / 2;

const MUSCLES = [
  { id: 'all',       label: 'Tous',      icon: 'dumbbell' },
  { id: 'chest',     label: 'Pectoraux', icon: 'human-male' },
  { id: 'biceps',    label: 'Biceps',    icon: 'arm-flex' },
  { id: 'triceps',   label: 'Triceps',   icon: 'arm-flex-outline' },
  { id: 'back',      label: 'Dos',       icon: 'human-handsdown' },
  { id: 'shoulders', label: 'Épaules',   icon: 'human-greeting-variant' },
  { id: 'legs',      label: 'Jambes',    icon: 'run-fast' },
];

const DIFFICULTY_CONFIG: Record<string, { color: string; label: string }> = {
  easy:     { color: '#00FF88', label: 'Facile' },
  medium:   { color: '#FFD700', label: 'Intermédiaire' },
  hard:     { color: '#FF6B6B', label: 'Difficile' },
};

const STATIC_EXERCISES = [
  { id: 'ex_1', title: 'Bench Press',         muscle: 'chest',     difficulty: 'medium', sets: 4, reps: '8-12', image: require('@/assets/images/exercises/bench_press.png') },
  { id: 'ex_2', title: 'Incline Bench Press', muscle: 'chest',     difficulty: 'hard',   sets: 3, reps: '10',   image: require('@/assets/images/exercises/incline_bench.png') },
  { id: 'ex_3', title: 'Inverted Row',        muscle: 'biceps',    difficulty: 'easy',   sets: 3, reps: '12-15', image: require('@/assets/images/exercises/inverted_row.png') },
  { id: 'ex_4', title: 'Barbell Curl',        muscle: 'biceps',    difficulty: 'easy',   sets: 4, reps: '10',   image: require('@/assets/images/exercises/barbell_curl.png') },
  { id: 'ex_5', title: 'Deadlift',            muscle: 'back',      difficulty: 'hard',   sets: 4, reps: '5',    image: require('@/assets/images/exercises/deadlift.png') },
  { id: 'ex_6', title: 'Overhead Press',      muscle: 'shoulders', difficulty: 'medium', sets: 3, reps: '8',    image: require('@/assets/images/exercises/overhead_press.png') },
];

export default function CoachLibraryScreen() {
  const router = useRouter();
  const navigation = useNavigation();
  const { colors } = useTheme();
  const { t } = useTranslation();

  const [activeMuscle, setActiveMuscle] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearchActive, setIsSearchActive] = useState(false);

  const filteredExercises = STATIC_EXERCISES.filter(ex =>
    ex.title.toLowerCase().includes(searchQuery.toLowerCase()) &&
    (activeMuscle === 'all' || ex.muscle === activeMuscle)
  );

  return (
    <SafeAreaView style={[styles.root, { backgroundColor: colors.background }]} edges={['top', 'bottom']}>

      {/* Background decoration */}
      <View style={StyleSheet.absoluteFill}>
        <View style={styles.bgCircle} />
      </View>

      {/* Header */}
      <Animated.View entering={FadeInDown.delay(50).duration(400)} style={styles.header}>
        {isSearchActive ? (
          <>
            <TouchableOpacity onPress={() => { setIsSearchActive(false); setSearchQuery(''); }} style={styles.headerIcon}>
              <Ionicons name="arrow-back" size={24} color={colors.text} />
            </TouchableOpacity>
            <TextInput
              style={[styles.searchInput, { color: colors.text }]}
              placeholder={t('coach.library.search', 'Chercher un exercice...')}
              placeholderTextColor={colors.textMuted}
              value={searchQuery}
              onChangeText={setSearchQuery}
              autoFocus
            />
          </>
        ) : (
          <>
            <TouchableOpacity onPress={() => router.push('/(coach)/(coach-tabs)')} style={styles.headerIcon}>
              <MaterialCommunityIcons name="arrow-left" size={28} color={colors.text} />
            </TouchableOpacity>
            <View style={{ flex: 1 }}>
              <Text style={[styles.headerTitle, { color: colors.text }]}>{t('coach.library.title', 'Bibliothèque')}</Text>
              <Text style={[styles.headerSub, { color: colors.textSecondary }]}>
                {filteredExercises.length} {t('coach.library.exercises', 'exercice(s)')}
              </Text>
            </View>
            <TouchableOpacity style={styles.headerIcon} onPress={() => setIsSearchActive(true)}>
              <Ionicons name="search" size={24} color={colors.text} />
            </TouchableOpacity>
          </>
        )}
      </Animated.View>

      {/* Muscle selector */}
      <Animated.View entering={FadeInDown.delay(150).duration(400)}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.muscleSelector}
        >
          {MUSCLES.map(m => {
            const isActive = activeMuscle === m.id;
            return (
              <TouchableOpacity
                key={m.id}
                onPress={() => setActiveMuscle(m.id)}
                style={[
                  styles.muscleChip,
                  {
                    backgroundColor: isActive ? '#00FF8820' : colors.backgroundSecondary,
                    borderColor: isActive ? '#00FF88' : colors.border,
                  },
                ]}
              >
                <MaterialCommunityIcons
                  name={m.icon as any}
                  size={16}
                  color={isActive ? '#00FF88' : colors.textMuted}
                />
                <Text style={[styles.muscleChipText, { color: isActive ? '#00FF88' : colors.textMuted }]}>
                  {m.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </Animated.View>

      {/* Exercises grid */}
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        {filteredExercises.length === 0 ? (
          <Animated.View entering={FadeInDown.duration(300)} style={styles.emptyState}>
            <MaterialCommunityIcons name="dumbbell" size={48} color={colors.textMuted} />
            <Text style={[styles.emptyText, { color: colors.textMuted }]}>Aucun exercice trouvé</Text>
          </Animated.View>
        ) : (
          <View style={styles.gridContainer}>
            {filteredExercises.map((item, index) => {
              const diff = DIFFICULTY_CONFIG[item.difficulty] ?? { color: colors.primary, label: item.difficulty };
              return (
                <Animated.View key={item.id} entering={FadeInDown.delay(index * 80).duration(350)}>
                  <TouchableOpacity
                    style={[styles.card, { backgroundColor: colors.backgroundSecondary, borderColor: colors.border }]}
                    activeOpacity={0.78}
                    onPress={() => router.push({ pathname: '/(coach)/exercice/exercise-detail', params: { exerciseId: item.id, title: item.title } })}
                  >
                    {/* Image */}
                    <View style={[styles.cardImageContainer, { backgroundColor: colors.card }]}>
                      <Image source={item.image} style={styles.cardImage} contentFit="cover" />
                      {/* Difficulty badge */}
                      <View style={[styles.diffBadge, { backgroundColor: diff.color + '22' }]}>
                        <Text style={[styles.diffBadgeText, { color: diff.color }]}>{diff.label}</Text>
                      </View>
                    </View>

                    {/* Footer */}
                    <View style={styles.cardFooter}>
                      <Text style={[styles.cardTitle, { color: colors.text }]} numberOfLines={1}>{item.title}</Text>
                      <View style={styles.cardMeta}>
                        <View style={styles.cardMetaItem}>
                          <MaterialCommunityIcons name="repeat" size={12} color={colors.textMuted} />
                          <Text style={[styles.cardMetaText, { color: colors.textMuted }]}>{item.sets} séries</Text>
                        </View>
                        <View style={styles.cardMetaItem}>
                          <MaterialCommunityIcons name="counter" size={12} color={colors.textMuted} />
                          <Text style={[styles.cardMetaText, { color: colors.textMuted }]}>{item.reps} reps</Text>
                        </View>
                      </View>
                    </View>
                  </TouchableOpacity>
                </Animated.View>
              );
            })}
          </View>
        )}
      </ScrollView>

      {/* FAB */}
      <TouchableOpacity
        style={[styles.fab, { backgroundColor: colors.primary }]}
        activeOpacity={0.9}
        onPress={() => router.push('/(coach)/exercice/create-exercise')}
      >
        <MaterialCommunityIcons name="plus" size={30} color={colors.background} />
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },

  bgCircle: {
    position: 'absolute', width: 280, height: 280,
    borderRadius: 140, top: -80, right: -80,
    borderWidth: 2, borderColor: '#00ff8812', opacity: 0.3,
  },

  header: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: 16, paddingVertical: 14,
  },
  headerIcon: { padding: 6, marginRight: 8 },
  headerTitle: { fontSize: 26, fontFamily: Fonts.bold },
  headerSub: { fontSize: 12, fontFamily: Fonts.medium, marginTop: 1 },
  searchInput: { flex: 1, fontSize: 16, fontFamily: Fonts.regular, paddingVertical: 6 },

  // Muscle chips
  muscleSelector: { paddingHorizontal: 16, paddingBottom: 14, gap: 8, alignItems: 'center' },
  muscleChip: {
    flexDirection: 'row', alignItems: 'center', gap: 5,
    paddingHorizontal: 12, paddingVertical: 7, borderRadius: 20,
    borderWidth: 1,
  },
  muscleChipText: { fontSize: 12, fontFamily: Fonts.semiBold },

  // Grid
  scrollContent: { paddingBottom: 110, paddingTop: 4 },
  gridContainer: {
    flexDirection: 'row', flexWrap: 'wrap',
    paddingHorizontal: 16, gap: 12,
    justifyContent: 'space-between',
  },
  card: {
    width: CARD_WIDTH, borderRadius: 14,
    overflow: 'hidden', borderWidth: 1,
  },
  cardImageContainer: {
    width: '100%', height: 150,
    justifyContent: 'center', alignItems: 'center',
    position: 'relative',
  },
  cardImage: { width: '80%', height: '80%' },
  diffBadge: {
    position: 'absolute', top: 8, left: 8,
    paddingHorizontal: 7, paddingVertical: 3, borderRadius: 8,
  },
  diffBadgeText: { fontSize: 9, fontFamily: Fonts.bold },
  cardFooter: { padding: 10 },
  cardTitle: { fontSize: 14, fontFamily: Fonts.semiBold, marginBottom: 6 },
  cardMeta: { flexDirection: 'row', gap: 10 },
  cardMetaItem: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  cardMetaText: { fontSize: 11, fontFamily: Fonts.regular },

  // Empty
  emptyState: { alignItems: 'center', paddingTop: 70, gap: 12 },
  emptyText: { fontSize: 15, fontFamily: Fonts.medium },

  // FAB
  fab: {
    position: 'absolute', bottom: 24, right: 20,
    width: 60, height: 60, borderRadius: 30,
    justifyContent: 'center', alignItems: 'center',
    shadowColor: '#00ff88', shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35, shadowRadius: 10, elevation: 8,
  },
});
