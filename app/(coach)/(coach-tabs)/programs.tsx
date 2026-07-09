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

const FITNESS_COVER_BY_TYPE: Record<string, string[]> = {
  [TypeProgramme.PRISE_DE_MASSE]: [
    'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?q=80&w=1000&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1581009146145-b5ef050c2e1e?q=80&w=1000&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1517838277536-f5f99be501cd?q=80&w=1000&auto=format&fit=crop',
  ],
  [TypeProgramme.PERTE_DE_POIDS]: [
    'https://images.unsplash.com/photo-1518611012118-696072aa579a?q=80&w=1000&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1599058917212-d750089bc07e?q=80&w=1000&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?q=80&w=1000&auto=format&fit=crop',
  ],
  [TypeProgramme.FORCE]: [
    'https://images.unsplash.com/photo-1526506118085-60ce8714f8c5?q=80&w=1000&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1584735935682-2f2b69dff9d2?q=80&w=1000&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1540497077202-7c8a3999166f?q=80&w=1000&auto=format&fit=crop',
  ],
  [TypeProgramme.ENDURANCE]: [
    'https://images.unsplash.com/photo-1574680096145-d05b474e2155?q=80&w=1000&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?q=80&w=1000&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1599058917212-d750089bc07e?q=80&w=1000&auto=format&fit=crop',
  ],
  [TypeProgramme.REMISE_EN_FORME]: [
    'https://images.unsplash.com/photo-1571019614242-c5c5dee9f50b?q=80&w=1000&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1518611012118-696072aa579a?q=80&w=1000&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1526506118085-60ce8714f8c5?q=80&w=1000&auto=format&fit=crop',
  ],
};

const DEFAULT_FITNESS_IMAGES = [
  'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?q=80&w=1000&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1517838277536-f5f99be501cd?q=80&w=1000&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1581009146145-b5ef050c2e1e?q=80&w=1000&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1599058917212-d750089bc07e?q=80&w=1000&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?q=80&w=1000&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1526506118085-60ce8714f8c5?q=80&w=1000&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1574680096145-d05b474e2155?q=80&w=1000&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1584735935682-2f2b69dff9d2?q=80&w=1000&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1518611012118-696072aa579a?q=80&w=1000&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1540497077202-7c8a3999166f?q=80&w=1000&auto=format&fit=crop',
];

function getProgramCoverImage(program: ProgramSummaryDto): string {
  if (program.imageUrl && program.imageUrl.trim() !== '') {
    return program.imageUrl;
  }
  const type = program.typeProgramme || program.category;
  const list = (type && FITNESS_COVER_BY_TYPE[type]) ? FITNESS_COVER_BY_TYPE[type] : DEFAULT_FITNESS_IMAGES;
  const idx = (Number(program.id) || 0) % list.length;
  return list[idx];
}

function formatTypeProgramme(type?: string): string {
  if (!type) return 'Entraînement complet';
  switch (type) {
    case TypeProgramme.PRISE_DE_MASSE: return 'Prise de masse';
    case TypeProgramme.PERTE_DE_POIDS: return 'Perte de poids';
    case TypeProgramme.REMISE_EN_FORME: return 'Remise en forme';
    case TypeProgramme.ENDURANCE: return 'Endurance & Cardio';
    case TypeProgramme.FORCE: return 'Force & Puissance';
    case TypeProgramme.FLEXIBILITE: return 'Flexibilité & Mobilité';
    case TypeProgramme.PERSONNALISE: return 'Programme Personnalisé';
    default: return type.replace(/_/g, ' ');
  }
}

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
        activeOpacity={0.85}
        onPress={() => router.push({ pathname: '/(coach)/programme/program-detail', params: { id: String(program.id) } })}
      >
        <Image source={{ uri: getProgramCoverImage(program) }} style={styles.cardImage} contentFit="cover" />
        <View style={styles.cardOverlay} />

        <View style={styles.cardTop}>
          <View style={styles.topBadgesLeft}>
            <View style={[styles.levelBadge, { backgroundColor: levelCfg.bg }]}>
              <Text style={[styles.levelBadgeText, { color: levelCfg.color }]}>
                {program.level === Level.DEBUTANT ? t('coach.programs.level.beginner') : program.level === Level.INTERMEDIAIRE ? t('coach.programs.level.intermediate') : program.level === Level.AVANCE ? t('coach.programs.level.advanced') : program.level}
              </Text>
            </View>
            <View style={styles.durationBadge}>
              <Ionicons name="time-outline" size={13} color="#fff" />
              <Text style={styles.durationText}>{program.durationWeeks} {t('coach.programs.weeks')}</Text>
            </View>
          </View>

          <View style={styles.quickActions}>
            <TouchableOpacity 
              style={styles.quickActionBtn} 
              onPress={(e) => {
                e.stopPropagation();
                router.push({ pathname: '/(coach)/programme/edit-program', params: { id: String(program.id) } });
              }}
            >
              <MaterialCommunityIcons name="pencil" size={17} color="#fff" />
            </TouchableOpacity>
            <TouchableOpacity 
              style={styles.quickActionBtn}
              onPress={(e) => {
                e.stopPropagation();
              }}
            >
              <MaterialCommunityIcons name="account-plus" size={17} color="#fff" />
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.cardBottom}>
          <Text style={styles.programTitle} numberOfLines={2}>{program.title}</Text>

          <View style={styles.statsRowCard}>
            <View style={styles.statItemCard}>
              <MaterialCommunityIcons name="dumbbell" size={16} color="#00FF88" />
              <Text style={styles.statTextCard}>{program.sessionsCount ?? 0} séances / exercices</Text>
            </View>
            <View style={styles.statItemCard}>
              <MaterialCommunityIcons name="account-group" size={16} color="#00BFFF" />
              <Text style={styles.statTextCard}>{program.activeClients ?? 0} sportifs suivis</Text>
            </View>
            <View style={styles.statItemCard}>
              <MaterialCommunityIcons name="target" size={16} color="#FFB800" />
              <Text style={styles.statTextCard}>{formatTypeProgramme(program.typeProgramme || program.category)}</Text>
            </View>
          </View>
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
  const filtered = safePrograms.filter(p => {
    if (search && search.trim() !== '') {
      const q = search.trim().toLowerCase();
      const matchTitle = String(p.title || '').toLowerCase().includes(q);
      const matchCat = String(p.category || '').toLowerCase().includes(q);
      const matchType = String(p.typeProgramme || '').toLowerCase().includes(q);
      const matchGoal = String((p as any).goal || '').toLowerCase().includes(q);
      if (!matchTitle && !matchCat && !matchType && !matchGoal) {
        return false;
      }
    }
    return true;
  });
  const totalClients = safePrograms.reduce((s, p) => s + (p.activeClients ?? 0), 0);
  const totalSessions = safePrograms.reduce((s, p) => s + (p.sessionsCount ?? 0), 0);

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
          <View style={[styles.statCard, { borderColor: '#FFB80040' }]}>
            <Text style={[styles.statValue, { color: '#FFB800' }]}>{totalSessions}</Text>
            <Text style={styles.statLabel}>Séances / Exercices</Text>
          </View>
        </View>

        <View style={styles.searchBar}>
          <MaterialCommunityIcons name="magnify" size={22} color={colors.textSecondary} />
          <TextInput
            style={styles.searchInput}
            placeholder={t('coach.programs.searchPlaceholder')}
            placeholderTextColor={colors.textMuted}
            value={search}
            onChangeText={setSearch}
          />
          {search.length > 0 && (
            <TouchableOpacity onPress={() => setSearch('')} style={{ padding: 4 }}>
              <MaterialCommunityIcons name="close-circle" size={20} color={colors.textSecondary} />
            </TouchableOpacity>
          )}
        </View>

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
              <ActivityIndicator size="large" color={colors.primary} />
              <Text style={styles.emptyText}>{t('coach.programs.loading')}</Text>
            </View>
          ) : error ? (
            <View style={styles.emptyState}>
              <MaterialCommunityIcons name="alert-circle-outline" size={52} color={colors.textMuted} />
              <Text style={styles.emptyText}>{error}</Text>
              <TouchableOpacity style={styles.retryBtn} onPress={() => loadPrograms(search)}>
                <Text style={styles.retryText}>{t('coach.programs.retry')}</Text>
              </TouchableOpacity>
            </View>
          ) : filtered.length === 0 ? (
            <View style={styles.emptyState}>
              <MaterialCommunityIcons name="clipboard-search-outline" size={52} color={colors.textMuted} />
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
          <MaterialCommunityIcons name="plus" size={32} color="#0D1317" />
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
    title: { fontSize: 28, fontFamily: Fonts.bold, marginBottom: 4 },
    subtitle: { fontSize: 13, fontFamily: Fonts.medium },
    statsRow: { flexDirection: 'row', paddingHorizontal: 20, gap: 12, marginBottom: 16 },
    statCard: {
      flex: 1, backgroundColor: colors.backgroundSecondary,
      borderRadius: 14, paddingVertical: 14, paddingHorizontal: 8, alignItems: 'center',
      borderWidth: 1, borderColor: '#00FF8840',
      shadowColor: '#00FF88', shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1, shadowRadius: 6, elevation: 3,
    },
    statValue: { fontSize: 22, fontFamily: Fonts.bold, color: colors.primary },
    statLabel: { fontSize: 12, color: colors.textSecondary, fontFamily: Fonts.medium, marginTop: 4, textAlign: 'center' },
    searchBar: {
      flexDirection: 'row', alignItems: 'center',
      backgroundColor: colors.backgroundSecondary,
      marginHorizontal: 20, borderRadius: 14, paddingHorizontal: 16,
      paddingVertical: 12, borderWidth: 1, borderColor: colors.border, marginBottom: 14,
    },
    searchInput: { flex: 1, marginLeft: 10, color: colors.text, fontFamily: Fonts.regular, fontSize: 15 },
    scrollContent: { paddingHorizontal: 20, paddingBottom: 110, gap: 20 },
    card: {
      height: 240, borderRadius: 20, overflow: 'hidden',
      borderWidth: 1, position: 'relative',
      shadowColor: '#000', shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.3, shadowRadius: 8, elevation: 6,
    },
    cardImage: { ...StyleSheet.absoluteFillObject },
    cardOverlay: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(11,16,20,0.58)' },
    cardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 14, zIndex: 2 },
    topBadgesLeft: { flexDirection: 'row', gap: 8, alignItems: 'center' },
    levelBadge: { paddingHorizontal: 12, paddingVertical: 5, borderRadius: 14 },
    levelBadgeText: { fontSize: 11, fontFamily: Fonts.bold },
    durationBadge: {
      flexDirection: 'row', alignItems: 'center', gap: 5,
      backgroundColor: 'rgba(0,0,0,0.65)', paddingHorizontal: 12, paddingVertical: 5, borderRadius: 14,
      borderWidth: 1, borderColor: 'rgba(255,255,255,0.15)'
    },
    durationText: { color: '#fff', fontSize: 11, fontFamily: Fonts.bold },
    cardBottom: { position: 'absolute', bottom: 0, left: 0, right: 0, padding: 16, zIndex: 2 },
    programTitle: { 
      color: '#FFFFFF', fontSize: 21, fontFamily: Fonts.bold, marginBottom: 10,
      textShadowColor: 'rgba(0,0,0,0.8)', textShadowOffset: { width: 0, height: 1 }, textShadowRadius: 4 
    },
    statsRowCard: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 4 },
    statItemCard: {
      flexDirection: 'row', alignItems: 'center', gap: 6,
      backgroundColor: 'rgba(0, 0, 0, 0.7)',
      paddingHorizontal: 11, paddingVertical: 6, borderRadius: 12,
      borderWidth: 1, borderColor: 'rgba(255,255,255,0.15)'
    },
    statTextCard: { color: '#FFFFFF', fontSize: 13, fontFamily: Fonts.medium },
    quickActions: {
      flexDirection: 'row', gap: 8,
    },
    quickActionBtn: {
      width: 36, height: 36, borderRadius: 18,
      backgroundColor: 'rgba(0,0,0,0.65)',
      borderWidth: 1, borderColor: 'rgba(255,255,255,0.2)',
      justifyContent: 'center', alignItems: 'center',
    },
    emptyState: { alignItems: 'center', paddingTop: 60, gap: 14 },
    emptyText: { color: colors.textSecondary, fontFamily: Fonts.medium, fontSize: 16, textAlign: 'center' },
    retryBtn: { paddingHorizontal: 20, paddingVertical: 12, borderRadius: 14, backgroundColor: colors.primary },
    retryText: { color: '#0D1317', fontFamily: Fonts.bold, fontSize: 14 },
    fab: {
      position: 'absolute', bottom: 24, right: 20,
      width: 62, height: 62, borderRadius: 31,
      backgroundColor: '#00FF88', justifyContent: 'center', alignItems: 'center',
      shadowColor: '#00FF88', shadowOffset: { width: 0, height: 6 },
      shadowOpacity: 0.45, shadowRadius: 14, elevation: 12,
    },
  });
