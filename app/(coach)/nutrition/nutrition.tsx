import React, { useState, useRef, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Animated,
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  TextInput,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useTheme } from '@/context/theme';
import { Fonts } from '@/constants/theme';
import { useNavigation, useRouter } from 'expo-router';
import { DrawerActions } from '@react-navigation/native';
import { Image } from 'expo-image';

const GOAL_CONFIG: Record<string, { color: string; bg: string; icon: string }> = {
  'Prise de masse':  { color: '#00BFFF', bg: '#00BFFF20', icon: 'trending-up' },
  'Perte de poids':  { color: '#FF6B6B', bg: '#FF6B6B20', icon: 'trending-down' },
  'Maintien':        { color: '#00FF88', bg: '#00FF8820', icon: 'equal' },
  'Endurance':       { color: '#FFD700', bg: '#FFD70020', icon: 'run-fast' },
};

const MACROS_COLORS = { protein: '#00BFFF', carbs: '#FFD700', fat: '#FF6B6B' };

const mockNutritionPlans = [
  {
    id: 'n1',
    title: 'Prise de Masse Pro',
    goal: 'Prise de masse',
    calories: 3200,
    mealsCount: 5,
    imageUrl: 'https://images.unsplash.com/photo-1490645935967-10de6ba17061?q=80&w=2053&auto=format&fit=crop',
    activeClients: 15,
    protein: 200,
    carbs: 380,
    fat: 90,
  },
  {
    id: 'n2',
    title: 'Sèche & Définition',
    goal: 'Perte de poids',
    calories: 1800,
    mealsCount: 4,
    imageUrl: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?q=80&w=2070&auto=format&fit=crop',
    activeClients: 22,
    protein: 160,
    carbs: 180,
    fat: 55,
  },
  {
    id: 'n3',
    title: 'Équilibre & Bien-être',
    goal: 'Maintien',
    calories: 2400,
    mealsCount: 3,
    imageUrl: 'https://images.unsplash.com/photo-1498837167922-ddd27525d352?q=80&w=2070&auto=format&fit=crop',
    activeClients: 9,
    protein: 130,
    carbs: 280,
    fat: 75,
  },
];

const FILTERS = ['Tous', 'Prise de masse', 'Perte de poids', 'Maintien'];

function MacroBar({ label, value, total, color }: { label: string; value: number; total: number; color: string }) {
  const pct = Math.min((value / total) * 100, 100);
  return (
    <View style={{ flex: 1 }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 3 }}>
        <Text style={{ color: '#fff', fontSize: 10, fontFamily: Fonts.medium, opacity: 0.8 }}>{label}</Text>
        <Text style={{ color, fontSize: 10, fontFamily: Fonts.bold }}>{value}g</Text>
      </View>
      <View style={{ height: 4, backgroundColor: 'rgba(255,255,255,0.15)', borderRadius: 2, overflow: 'hidden' }}>
        <View style={{ width: `${pct}%`, height: '100%', backgroundColor: color, borderRadius: 2 }} />
      </View>
    </View>
  );
}

function PlanCard({ plan, colors, router }: { plan: typeof mockNutritionPlans[0]; colors: any; router: any }) {
  const { t } = useTranslation();
  const goalCfg = GOAL_CONFIG[plan.goal] ?? { color: colors.primary, bg: '#00FF8820', icon: 'food' };
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(24)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 400, useNativeDriver: true }),
      Animated.timing(slideAnim, { toValue: 0, duration: 400, useNativeDriver: true }),
    ]).start();
  }, []);

  return (
    <Animated.View style={{ opacity: fadeAnim, transform: [{ translateY: slideAnim }] }}>
      <TouchableOpacity
        style={styles.card}
        activeOpacity={0.82}
        onPress={() => router.push({ pathname: '/(coach)/nutrition/nutrition-detail', params: { id: plan.id } })}
      >
        <Image source={{ uri: plan.imageUrl }} style={styles.cardImage} contentFit="cover" />
        <View style={styles.cardOverlay} />

        {/* Top row */}
        <View style={styles.cardTop}>
          <View style={[styles.goalBadge, { backgroundColor: goalCfg.bg }]}>
            <MaterialCommunityIcons name={goalCfg.icon as any} size={12} color={goalCfg.color} />
            <Text style={[styles.goalBadgeText, { color: goalCfg.color }]}>{plan.goal}</Text>
          </View>
          <View style={styles.caloriesBadge}>
            <MaterialCommunityIcons name="fire" size={13} color="#FF6B6B" />
            <Text style={styles.caloriesText}>{plan.calories} kcal</Text>
          </View>
        </View>

        {/* Bottom */}
        <View style={styles.cardBottom}>
          <Text style={styles.planTitle}>{plan.title}</Text>

          {/* Macro bars */}
          <View style={{ flexDirection: 'row', gap: 10, marginBottom: 12 }}>
            <MacroBar label={t('coach.nutrition.protein', 'Protéines')} value={plan.protein} total={plan.protein + plan.carbs + plan.fat} color={MACROS_COLORS.protein} />
            <MacroBar label={t('coach.nutrition.carbs', 'Glucides')}  value={plan.carbs}   total={plan.protein + plan.carbs + plan.fat} color={MACROS_COLORS.carbs} />
            <MacroBar label={t('coach.nutrition.fat', 'Lipides')}   value={plan.fat}     total={plan.protein + plan.carbs + plan.fat} color={MACROS_COLORS.fat} />
          </View>

          <View style={styles.statsRowCard}>
            <View style={styles.statItemCard}>
              <MaterialCommunityIcons name="silverware-fork-knife" size={13} color="#FFD700" />
              <Text style={styles.statTextCard}>{plan.mealsCount} {t('coach.nutrition.meals', 'repas/j')}</Text>
            </View>
            <View style={styles.statItemCard}>
              <MaterialCommunityIcons name="account-group" size={13} color="#fff" />
              <Text style={styles.statTextCard}>{plan.activeClients} {t('coach.nutrition.clients', 'clients')}</Text>
            </View>
          </View>
        </View>

        {/* Quick actions */}
        <View style={styles.quickActions}>
          <TouchableOpacity style={styles.quickActionBtn}>
            <MaterialCommunityIcons name="pencil-outline" size={15} color="#fff" />
          </TouchableOpacity>
          <TouchableOpacity style={styles.quickActionBtn}>
            <MaterialCommunityIcons name="account-plus-outline" size={15} color="#fff" />
          </TouchableOpacity>
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
}

export default function CoachNutritionScreen() {
  const { colors } = useTheme();
  const navigation = useNavigation();
  const router = useRouter();
  const { t } = useTranslation();
  const [search, setSearch] = useState('');
  const [activeFilter, setActiveFilter] = useState('Tous');

  const filtered = mockNutritionPlans.filter(p => {
    const matchesSearch = p.title.toLowerCase().includes(search.toLowerCase());
    const matchesFilter = activeFilter === 'Tous' || p.goal === activeFilter;
    return matchesSearch && matchesFilter;
  });

  const totalClients = mockNutritionPlans.reduce((s, p) => s + p.activeClients, 0);
  const avgCal = Math.round(mockNutritionPlans.reduce((s, p) => s + p.calories, 0) / mockNutritionPlans.length);

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Background */}
      <View style={styles.backgroundContainer}>
        <View style={[styles.circle, styles.circle1]} />
        <View style={[styles.glow, styles.glowRight]} />
      </View>

      <SafeAreaView style={{ flex: 1, zIndex: 1 }} edges={['top']}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity style={{ marginRight: 16 }} onPress={() => router.push('/(coach)/(coach-tabs)')}>
            <MaterialCommunityIcons name="arrow-left" size={32} color={colors.text} />
          </TouchableOpacity>
          <View style={{ flex: 1 }}>
            <Text style={[styles.title, { color: colors.text }]}>{t('coach.nutrition.title', 'Plans Nutrition')}</Text>
            <Text style={[styles.subtitle, { color: colors.textSecondary }]}>{t('coach.nutrition.subtitle', 'Gérez vos régimes alimentaires')}</Text>
          </View>
        </View>

        {/* Stats */}
        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{mockNutritionPlans.length}</Text>
            <Text style={styles.statLabel}>{t('coach.nutrition.plans', 'Plans')}</Text>
          </View>
          <View style={[styles.statCard, { borderColor: '#00BFFF40' }]}>
            <Text style={[styles.statValue, { color: '#00BFFF' }]}>{totalClients}</Text>
            <Text style={styles.statLabel}>{t('coach.nutrition.clientsLabel', 'Clients')}</Text>
          </View>
          <View style={[styles.statCard, { borderColor: '#FF6B6B40' }]}>
            <Text style={[styles.statValue, { color: '#FF6B6B' }]}>{avgCal}</Text>
            <Text style={styles.statLabel}>{t('coach.nutrition.avgKcal', 'Moy. kcal')}</Text>
          </View>
        </View>

        {/* Search */}
        <View style={styles.searchBar}>
          <MaterialCommunityIcons name="magnify" size={20} color={colors.textMuted} />
          <TextInput
            style={styles.searchInput}
            placeholder={t('coach.nutrition.search', 'Rechercher un plan...')}
            placeholderTextColor={colors.textMuted}
            value={search}
            onChangeText={setSearch}
          />
          {search.length > 0 && (
            <TouchableOpacity onPress={() => setSearch('')}>
              <MaterialCommunityIcons name="close-circle" size={18} color={colors.textMuted} />
            </TouchableOpacity>
          )}
        </View>

        {/* Filters */}
        <ScrollView
          horizontal showsHorizontalScrollIndicator={false}
          style={styles.filtersRow}
          contentContainerStyle={{ paddingHorizontal: 20, gap: 8 }}
        >
          {FILTERS.map(f => (
            <TouchableOpacity
              key={f}
              style={[styles.filterChip, activeFilter === f && styles.filterChipActive]}
              onPress={() => setActiveFilter(f)}
            >
              <Text style={[styles.filterChipText, activeFilter === f && styles.filterChipTextActive]}>{f}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* Plans */}
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
          {filtered.length === 0 ? (
            <View style={styles.emptyState}>
              <MaterialCommunityIcons name="food-off-outline" size={48} color={colors.textMuted} />
              <Text style={styles.emptyText}>{t('coach.nutrition.empty', 'Aucun plan trouvé')}</Text>
            </View>
          ) : (
            filtered.map(plan => <PlanCard key={plan.id} plan={plan} colors={colors} router={router} />)
          )}
        </ScrollView>

        {/* FAB */}
        <TouchableOpacity
          style={styles.fab}
          activeOpacity={0.9}
          onPress={() => router.push('/(coach)/nutrition/create-nutrition')}
        >
          <MaterialCommunityIcons name="plus" size={30} color="#0D1317" />
        </TouchableOpacity>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  backgroundContainer: { ...StyleSheet.absoluteFillObject, zIndex: 0 },
  circle: { position: 'absolute', borderRadius: 999 },
  circle1: { width: 240, height: 240, top: -60, right: -60, borderWidth: 2, borderColor: '#00ff8815', opacity: 0.25 },
  glow: { position: 'absolute', borderRadius: 999 },
  glowRight: {
    width: 180, height: 180, bottom: 60, left: -40,
    backgroundColor: '#00ff8806',
    shadowColor: '#00ff88', shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.12, shadowRadius: 40, elevation: 8,
  },

  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, paddingTop: 16, paddingBottom: 16 },
  title: { fontSize: 28, fontFamily: Fonts.bold, marginBottom: 2 },
  subtitle: { fontSize: 13, fontFamily: Fonts.medium },

  statsRow: { flexDirection: 'row', paddingHorizontal: 20, gap: 10, marginBottom: 16 },
  statCard: {
    flex: 1, backgroundColor: '#152026',
    borderRadius: 12, padding: 12, alignItems: 'center',
    borderWidth: 1, borderColor: '#00FF8830',
  },
  statValue: { fontSize: 20, fontFamily: Fonts.bold, color: '#00FF88' },
  statLabel: { fontSize: 11, color: '#A0AAB2', fontFamily: Fonts.medium, marginTop: 2 },

  searchBar: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#152026',
    marginHorizontal: 20, borderRadius: 12, paddingHorizontal: 14,
    paddingVertical: 10, borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)', marginBottom: 12,
  },
  searchInput: { flex: 1, marginLeft: 8, color: '#FFFFFF', fontFamily: Fonts.regular, fontSize: 14 },

  filtersRow: { flexGrow: 0, marginBottom: 12 },
  filterChip: {
    paddingHorizontal: 14, paddingVertical: 7, borderRadius: 20,
    backgroundColor: '#152026', borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)',
  },
  filterChipActive: { backgroundColor: '#00FF8820', borderColor: '#00FF88' },
  filterChipText: { fontSize: 13, color: '#A0AAB2', fontFamily: Fonts.medium },
  filterChipTextActive: { color: '#00FF88' },

  scrollContent: { paddingHorizontal: 20, paddingBottom: 110, gap: 20 },

  card: { height: 240, borderRadius: 20, overflow: 'hidden', position: 'relative' },
  cardImage: { ...StyleSheet.absoluteFillObject },
  cardOverlay: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.55)' },
  cardTop: { flexDirection: 'row', gap: 8, padding: 14, alignItems: 'center' },
  goalBadge: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12 },
  goalBadgeText: { fontSize: 11, fontFamily: Fonts.bold },
  caloriesBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    backgroundColor: 'rgba(0,0,0,0.4)', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12,
  },
  caloriesText: { color: '#fff', fontSize: 11, fontFamily: Fonts.bold },
  cardBottom: { position: 'absolute', bottom: 0, left: 0, right: 0, padding: 14 },
  planTitle: { color: '#fff', fontSize: 20, fontFamily: Fonts.bold, marginBottom: 10 },
  statsRowCard: { flexDirection: 'row', gap: 14 },
  statItemCard: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  statTextCard: { color: '#fff', fontSize: 12, fontFamily: Fonts.medium },
  quickActions: { position: 'absolute', top: 14, right: 14, flexDirection: 'row', gap: 6 },
  quickActionBtn: {
    width: 30, height: 30, borderRadius: 15,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'center', alignItems: 'center',
  },

  emptyState: { alignItems: 'center', paddingTop: 60, gap: 12 },
  emptyText: { color: '#A0AAB2', fontFamily: Fonts.medium, fontSize: 16 },

  fab: {
    position: 'absolute', bottom: 20, right: 20,
    width: 60, height: 60, borderRadius: 30,
    backgroundColor: '#00FF88', justifyContent: 'center', alignItems: 'center',
    shadowColor: '#00FF88', shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.45, shadowRadius: 12, elevation: 10,
  },
});
