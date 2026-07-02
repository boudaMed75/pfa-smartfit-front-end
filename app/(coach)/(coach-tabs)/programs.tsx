import React, { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Animated,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons, Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/context/theme';
import { Fonts } from '@/constants/theme';
import { useNavigation, useRouter } from 'expo-router';
import { DrawerActions } from '@react-navigation/native';
import { Image } from 'expo-image';
import { programmeSportifCoachService } from '@/api-service/coach-service/programmeSportifCoachService';
import { Level, ProgramSummaryDto, TypeProgramme } from '@/models/program';
import { useTranslation } from 'react-i18next';

const LEVEL_CONFIG: Record<string, { color: string; bg: string }> = {
  [Level.DEBUTANT]: { color: '#00FF88', bg: '#00FF8820' },
  [Level.INTERMEDIAIRE]: { color: '#FFD700', bg: '#FFD70020' },
  [Level.AVANCE]: { color: '#FF6B6B', bg: '#FF6B6B20' },
};

const FILTERS = [
  { key: 'Tous', labelKey: 'coach.programs.filters.all' },
  { key: TypeProgramme.PRISE_DE_MASSE, labelKey: 'coach.programs.filters.priseMasse' },
  { key: TypeProgramme.PERTE_DE_POIDS, labelKey: 'coach.programs.filters.pertePoids' },
  { key: TypeProgramme.REMISE_EN_FORME, labelKey: 'coach.programs.filters.remiseForme' },
  { key: TypeProgramme.ENDURANCE, labelKey: 'coach.programs.filters.endurance' },
  { key: TypeProgramme.FORCE, labelKey: 'coach.programs.filters.force' },
];
const FITNESS_IMAGES = [
  'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?q=80&w=2070&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1571019614242-c5c5dee9f50b?q=80&w=2070&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1581009146145-b5ef050c2e1e?q=80&w=2070&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?q=80&w=2070&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1526506114701-1d5d1c210d79?q=80&w=2070&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1541534741688-6078c6bfb5c5?q=80&w=2070&auto=format&fit=crop'
];

function ProgramCard({ program, colors, router }: { program: ProgramSummaryDto; colors: any; router: any }) {
  const { t } = useTranslation();
  const styles = makeStyles(colors);
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(24)).current;
  const levelCfg = LEVEL_CONFIG[program.level] ?? { color: colors.primary, bg: '#00FF8820' };

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 400, useNativeDriver: true }),
      Animated.timing(slideAnim, { toValue: 0, duration: 400, useNativeDriver: true }),
    ]).start();
  }, []);

  return (
    <Animated.View style={{ opacity: fadeAnim, transform: [{ translateY: slideAnim }] }}>
      <TouchableOpacity
        style={[styles.card, { borderColor: colors.border }]}
        activeOpacity={0.8}
        onPress={() => router.push({ pathname: '/(coach)/programme/program-detail', params: { id: String(program.id) } })}
      >
        <Image source={{ uri: program.imageUrl || FITNESS_IMAGES[(program.id || 0) % FITNESS_IMAGES.length] }} style={styles.cardImage} contentFit="cover" />
        <View style={styles.cardOverlay} />

        <View style={styles.cardTop}>
          <View style={[styles.levelBadge, { backgroundColor: levelCfg.bg }]}>
            <Text style={[styles.levelBadgeText, { color: levelCfg.color }]}>
                {program.level === Level.DEBUTANT ? t('coach.programs.level.beginner') : program.level === Level.INTERMEDIAIRE ? t('coach.programs.level.intermediate') : program.level === Level.AVANCE ? t('coach.programs.level.advanced') : program.level}
            </Text>
          </View>
          <View style={styles.durationBadge}>
            <Ionicons name="time-outline" size={12} color="#fff" />
            <Text style={styles.durationText}>{program.durationWeeks} {t('coach.programs.weeks')}</Text>
          </View>
        </View>

        <View style={styles.cardBottom}>
          <Text style={styles.programTitle}>{program.title}</Text>

          <View style={styles.statsRowCard}>
            <View style={styles.statItemCard}>
              <Ionicons name="star" size={13} color="#FFA000" />
              <Text style={styles.statTextCard}>{program.rating ?? 0} ({program.reviewsCount ?? 0})</Text>
            </View>
            <View style={styles.statItemCard}>
              <MaterialCommunityIcons name="account-group" size={13} color="#fff" />
              <Text style={styles.statTextCard}>{program.activeClients ?? 0} {t('coach.programs.activeClients')}</Text>
            </View>
            <View style={styles.statItemCard}>
              <MaterialCommunityIcons name="calendar-check" size={13} color="#fff" />
              <Text style={styles.statTextCard}>{program.sessionsCount ?? 0} {t('coach.programs.sessions')}</Text>
            </View>
          </View>
        </View>

        <View style={styles.quickActions}>
          <TouchableOpacity style={styles.quickActionBtn} onPress={() => router.push({ pathname: '/(coach)/programme/edit-program', params: { id: String(program.id) } })}>
            <MaterialCommunityIcons name="pencil-outline" size={16} color="#fff" />
          </TouchableOpacity>
          <TouchableOpacity style={styles.quickActionBtn}>
            <MaterialCommunityIcons name="account-plus-outline" size={16} color="#fff" />
          </TouchableOpacity>
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
}

export default function CoachProgramsScreen() {
  const { colors } = useTheme();
  const styles = makeStyles(colors);
  const navigation = useNavigation();
  const router = useRouter();
  const [search, setSearch] = useState('');
  const { t } = useTranslation();
  const [activeFilter, setActiveFilter] = useState('Tous');
  const [programs, setPrograms] = useState<ProgramSummaryDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadPrograms = async (recherche = search, refresh = false) => {
    try {
      if (refresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }
      setError(null);
      const data = await programmeSportifCoachService.getMesProgrammes(recherche);
      const items = Array.isArray(data) ? data : (data as any)?.content || [];
      setPrograms(items);
    } catch (err: any) {
      setError(err.serverMessage || err.message || t('coach.programs.error'));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => loadPrograms(search), 350);
    return () => clearTimeout(timer);
  }, [search]);

  const safePrograms = Array.isArray(programs) ? programs : [];
  const filtered = safePrograms.filter(p => activeFilter === 'Tous' || p.typeProgramme === activeFilter);
  const totalClients = safePrograms.reduce((s, p) => s + (p.activeClients ?? 0), 0);
  const averageRating = programs.length
    ? (programs.reduce((s, p) => s + (p.rating ?? 0), 0) / programs.length).toFixed(1)
    : '0.0';

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.backgroundContainer}>
        <View style={[styles.circle, styles.circle1]} />
        <View style={[styles.glow, styles.glowRight]} />
      </View>

      <SafeAreaView style={{ flex: 1, zIndex: 1 }} edges={['top']}>
        <View style={styles.header}>
          <TouchableOpacity style={{ marginRight: 16 }} onPress={() => navigation.dispatch(DrawerActions.openDrawer())}>
            <MaterialCommunityIcons name="menu" size={32} color={colors.text} />
          </TouchableOpacity>
          <View style={{ flex: 1 }}>
            <Text style={[styles.title, { color: colors.text }]}>{t('coach.programs.title')}</Text>
            <Text style={[styles.subtitle, { color: colors.textSecondary }]}>{t('coach.programs.subtitle')}</Text>
          </View>
        </View>

        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{programs.length}</Text>
            <Text style={styles.statLabel}>{t('coach.programs.statPrograms')}</Text>
          </View>
          <View style={[styles.statCard, { borderColor: '#00BFFF40' }]}>
            <Text style={[styles.statValue, { color: '#00BFFF' }]}>{totalClients}</Text>
            <Text style={styles.statLabel}>{t('coach.programs.statActiveClients')}</Text>
          </View>
          <View style={[styles.statCard, { borderColor: '#FFD70040' }]}>
            <Text style={[styles.statValue, { color: '#FFD700' }]}>{averageRating}</Text>
            <Text style={styles.statLabel}>{t('coach.programs.statAvgRating')}</Text>
          </View>
        </View>

        <View style={styles.searchBar}>
          <MaterialCommunityIcons name="magnify" size={20} color={colors.textMuted} />
          <TextInput
            style={styles.searchInput}
            placeholder={t('coach.programs.searchPlaceholder')}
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

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.filtersRow}
          contentContainerStyle={{ paddingHorizontal: 20, gap: 8 }}
        >
          {FILTERS.map(f => (
            <TouchableOpacity
              key={f.key}
              style={[styles.filterChip, activeFilter === f.key && styles.filterChipActive]}
              onPress={() => setActiveFilter(f.key)}
            >
              <Text style={[styles.filterChipText, activeFilter === f.key && styles.filterChipTextActive]}>{t(f.labelKey)}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => loadPrograms(search, true)}
              tintColor={colors.primary}
            />
          }
        >
          {loading ? (
            <View style={styles.emptyState}>
              <ActivityIndicator color={colors.primary} />
              <Text style={styles.emptyText}>{t('coach.programs.loading')}</Text>
            </View>
          ) : error ? (
            <View style={styles.emptyState}>
              <MaterialCommunityIcons name="alert-circle-outline" size={48} color={colors.textMuted} />
              <Text style={styles.emptyText}>{error}</Text>
              <TouchableOpacity style={styles.retryBtn} onPress={() => loadPrograms(search)}>
                <Text style={styles.retryText}>{t('coach.programs.retry')}</Text>
              </TouchableOpacity>
            </View>
          ) : filtered.length === 0 ? (
            <View style={styles.emptyState}>
              <MaterialCommunityIcons name="clipboard-search-outline" size={48} color={colors.textMuted} />
              <Text style={styles.emptyText}>{t('coach.programs.empty')}</Text>
            </View>
          ) : (
            filtered.map(p => <ProgramCard key={String(p.id)} program={p} colors={colors} router={router} />)
          )}
        </ScrollView>

        <TouchableOpacity
          style={styles.fab}
          activeOpacity={0.9}
          onPress={() => router.push('/(coach)/programme/create-program')}
        >
          <MaterialCommunityIcons name="plus" size={30} color="#0D1317" />
        </TouchableOpacity>
      </SafeAreaView>
    </View>
  );
}

const makeStyles = (colors: ReturnType<typeof useTheme>['colors']) =>
  StyleSheet.create({
    container: { flex: 1 },
    backgroundContainer: { ...StyleSheet.absoluteFillObject, zIndex: 0 },
    circle: { position: 'absolute', borderRadius: 999 },
    circle1: { width: 250, height: 250, top: -60, left: -60, borderWidth: 2, borderColor: '#00ff8815', opacity: 0.25 },
    glow: { position: 'absolute', borderRadius: 999 },
    glowRight: {
      width: 200, height: 200, bottom: 60, right: -50,
      backgroundColor: '#00ff8808',
      shadowColor: '#00ff88', shadowOffset: { width: 0, height: 0 },
      shadowOpacity: 0.15, shadowRadius: 40, elevation: 10,
    },
    header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, paddingTop: 40, paddingBottom: 16 },
    title: { fontSize: 28, fontFamily: Fonts.bold, marginBottom: 2 },
    subtitle: { fontSize: 13, fontFamily: Fonts.medium },
    statsRow: { flexDirection: 'row', paddingHorizontal: 20, gap: 10, marginBottom: 16 },
    statCard: {
      flex: 1, backgroundColor: colors.backgroundSecondary,
      borderRadius: 12, padding: 12, alignItems: 'center',
      borderWidth: 1, borderColor: '#00FF8830',
    },
    statValue: { fontSize: 20, fontFamily: Fonts.bold, color: colors.primary },
    statLabel: { fontSize: 11, color: colors.textMuted, fontFamily: Fonts.medium, marginTop: 2 },
    searchBar: {
      flexDirection: 'row', alignItems: 'center',
      backgroundColor: colors.backgroundSecondary,
      marginHorizontal: 20, borderRadius: 12, paddingHorizontal: 14,
      paddingVertical: 10, borderWidth: 1, borderColor: colors.border, marginBottom: 12,
    },
    searchInput: { flex: 1, marginLeft: 8, color: colors.text, fontFamily: Fonts.regular, fontSize: 14 },
    filtersRow: { flexGrow: 0, marginBottom: 12 },
    filterChip: {
      paddingHorizontal: 14, paddingVertical: 7, borderRadius: 20,
      backgroundColor: colors.backgroundSecondary, borderWidth: 1, borderColor: colors.border,
    },
    filterChipActive: { backgroundColor: '#00FF8820', borderColor: '#00FF88' },
    filterChipText: { fontSize: 13, color: colors.textMuted, fontFamily: Fonts.medium },
    filterChipTextActive: { color: '#00FF88' },
    scrollContent: { paddingHorizontal: 20, paddingBottom: 110, gap: 20 },
    card: {
      height: 210, borderRadius: 20, overflow: 'hidden',
      borderWidth: 1, position: 'relative',
    },
    cardImage: { ...StyleSheet.absoluteFillObject },
    cardOverlay: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.48)' },
    cardTop: { flexDirection: 'row', gap: 8, padding: 14 },
    levelBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12 },
    levelBadgeText: { fontSize: 11, fontFamily: Fonts.bold },
    durationBadge: {
      flexDirection: 'row', alignItems: 'center', gap: 4,
      backgroundColor: 'rgba(0,0,0,0.45)', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12,
    },
    durationText: { color: '#fff', fontSize: 11, fontFamily: Fonts.bold },
    cardBottom: { position: 'absolute', bottom: 0, left: 0, right: 0, padding: 14 },
    programTitle: { color: '#fff', fontSize: 20, fontFamily: Fonts.bold, marginBottom: 8 },
    statsRowCard: { flexDirection: 'row', gap: 14 },
    statItemCard: { flexDirection: 'row', alignItems: 'center', gap: 4 },
    statTextCard: { color: '#fff', fontSize: 12, fontFamily: Fonts.medium },
    quickActions: {
      position: 'absolute', top: 14, right: 14, flexDirection: 'row', gap: 6,
    },
    quickActionBtn: {
      width: 32, height: 32, borderRadius: 16,
      backgroundColor: 'rgba(0,0,0,0.45)',
      justifyContent: 'center', alignItems: 'center',
    },
    emptyState: { alignItems: 'center', paddingTop: 60, gap: 12 },
    emptyText: { color: colors.textMuted, fontFamily: Fonts.medium, fontSize: 16, textAlign: 'center' },
    retryBtn: { paddingHorizontal: 16, paddingVertical: 10, borderRadius: 12, backgroundColor: colors.primary },
    retryText: { color: '#0D1317', fontFamily: Fonts.bold, fontSize: 13 },
    fab: {
      position: 'absolute', bottom: 20, right: 20,
      width: 60, height: 60, borderRadius: 30,
      backgroundColor: '#00FF88', justifyContent: 'center', alignItems: 'center',
      shadowColor: '#00FF88', shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.45, shadowRadius: 12, elevation: 10,
    },
  });
