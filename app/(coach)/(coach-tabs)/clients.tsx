import { Fonts } from '@/constants/theme';
import { useTheme } from '@/context/theme';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useNavigation, useRouter } from 'expo-router';
import { DrawerActions } from '@react-navigation/native';
import React, { useState, useRef, useEffect } from 'react';
import {
  Animated,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import { inscriptionsCoachService } from '@/api-service/coach-service/inscriptions-service/inscriptionsCoachService';
import { InscriptionCoachResponse, StatutInscription } from '@/models/inscriptions';

const FILTERS = [
  { key: 'Tous', labelKey: 'coach.clients.filters.all' },
  { key: 'En progression', labelKey: 'coach.clients.filters.inProgress' },
  { key: 'À relancer', labelKey: 'coach.clients.filters.toContact' },
  { key: 'Objectif atteint', labelKey: 'coach.clients.filters.goalReached' },
];

const STATUS_CONFIG: Record<string, { labelKey: string; color: string; bg: string; icon: string }> = {
  'En progression': { labelKey: 'coach.clients.inProgress', color: '#00BFFF', bg: '#00BFFF18', icon: 'trending-up' },
  'À relancer':     { labelKey: 'coach.clients.toContact', color: '#FF6B6B', bg: '#FF6B6B18', icon: 'bell-alert' },
  'Objectif atteint': { labelKey: 'coach.clients.filters.goalReached', color: '#00FF88', bg: '#00FF8818', icon: 'check-decagram' },
};

function getClientStatusCategory(statut: StatutInscription): 'En progression' | 'À relancer' | 'Objectif atteint' {
  if (statut === StatutInscription.ACTIVE) return 'En progression';
  if (statut === StatutInscription.TERMINEE) return 'Objectif atteint';
  return 'À relancer';
}

function ClientCard({ inscription, colors }: { inscription: InscriptionCoachResponse; colors: any }) {
  const { t } = useTranslation();
  const styles = makeStyles(colors);
  const router = useRouter();
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(20)).current;
  
  const statusCategory = getClientStatusCategory(inscription.statut);
  const statusCfg = STATUS_CONFIG[statusCategory] ?? { labelKey: 'coach.clients.inProgress', color: colors.primary, bg: '#00FF8818', icon: 'account' };
  
  const seances = inscription.seancesPlanifiees || [];
  const totalSessions = seances.length;
  const completedSessions = seances.filter(s => s.estValidee).length;
  const progress = totalSessions > 0 ? Math.round((completedSessions / totalSessions) * 100) : 0;
  const barColor = progress === 100 ? '#00FF88' : progress > 50 ? '#00BFFF' : '#FF6B6B';
  const avatarLetter = (inscription.sportifNomComplet || 'S').charAt(0).toUpperCase();
  const lastActive = inscription.dateReponse || inscription.dateDemande 
    ? new Date(inscription.dateReponse || inscription.dateDemande!).toLocaleDateString() 
    : "Récemment";

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 400, useNativeDriver: true }),
      Animated.timing(slideAnim, { toValue: 0, duration: 400, useNativeDriver: true }),
    ]).start();
  }, []);

  return (
    <Animated.View style={{ opacity: fadeAnim, transform: [{ translateY: slideAnim }] }}>
      <TouchableOpacity style={styles.clientCard} activeOpacity={0.75} onPress={() => router.push(`/(coach)/client/${inscription.id}` as any)}>
        {/* Header */}
        <View style={styles.clientHeader}>
          <View style={[styles.avatarContainer, { backgroundColor: statusCfg.bg }]}>
            <Text style={[styles.avatarText, { color: statusCfg.color }]}>{avatarLetter}</Text>
          </View>
          <View style={styles.clientInfo}>
            <Text style={styles.clientName}>{inscription.sportifNomComplet || 'Sportif Inconnu'}</Text>
            <Text style={styles.clientLastActive}>
              <MaterialCommunityIcons name="clock-outline" size={11} color={colors.textMuted} />{' '}
              {lastActive}
            </Text>
          </View>
          {/* Status badge */}
          <View style={[styles.statusBadge, { backgroundColor: statusCfg.bg }]}>
            <MaterialCommunityIcons name={statusCfg.icon as any} size={13} color={statusCfg.color} />
            <Text style={[styles.statusBadgeText, { color: statusCfg.color }]}>{t(statusCfg.labelKey || 'coach.clients.inProgress')}</Text>
          </View>
        </View>

        {/* Progress */}
        <View style={styles.progressContainer}>
          <View style={styles.progressHeader}>
            <Text style={styles.progressLabel}>{t('coach.clients.progressLabel')} ({completedSessions}/{totalSessions} séances)</Text>
            <Text style={[styles.progressValue, { color: barColor }]}>{progress}%</Text>
          </View>
          <View style={styles.progressBarBg}>
            <View style={[styles.progressBarFill, { width: `${progress}%`, backgroundColor: barColor }]} />
          </View>
        </View>

        {/* Actions */}
        <View style={styles.actionsContainer}>
          <TouchableOpacity 
            style={styles.actionButton}
            onPress={() => router.push({ pathname: '/(coach)/programme/program-detail', params: { id: String(inscription.programmeId) } } as any)}
          >
            <MaterialCommunityIcons name="clipboard-text-outline" size={18} color={colors.primary} />
            <Text style={styles.actionText}>{t('coach.clients.actions.program')}</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={styles.actionButton}
            onPress={() => router.push(`/(coach)/client/${inscription.id}` as any)}
          >
            <MaterialCommunityIcons name="chart-line" size={18} color={colors.primary} />
            <Text style={styles.actionText}>{t('coach.clients.actions.progress')}</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={styles.actionButton}
            onPress={() => router.push({ pathname: '/(coach)/chat/[id]', params: { id: inscription.sportifId, clientName: inscription.sportifNomComplet } } as any)}
          >
            <MaterialCommunityIcons name="message-text-outline" size={18} color={colors.primary} />
            <Text style={styles.actionText}>{t('coach.clients.actions.message')}</Text>
          </TouchableOpacity>
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
}

export default function ClientsScreen() {
  const { colors } = useTheme();
  const styles = makeStyles(colors);
  const navigation = useNavigation();
  const { t } = useTranslation();
  const [search, setSearch] = useState('');
  const [activeFilter, setActiveFilter] = useState('Tous');
  
  const [inscriptions, setInscriptions] = useState<InscriptionCoachResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadClients = async (refresh = false) => {
    try {
      if (refresh) setRefreshing(true);
      else setLoading(true);
      setError(null);
      const data = await inscriptionsCoachService.getInscriptionsRecues();
      setInscriptions(Array.isArray(data) ? data : []);
    } catch (err: any) {
      setError(err.serverMessage || err.message || t('coach.clients.error') || "Erreur de chargement des clients");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadClients();
  }, []);

  const filteredClients = inscriptions.filter(c => {
    const name = c.sportifNomComplet || '';
    const matchesSearch = name.toLowerCase().includes(search.toLowerCase());
    const category = getClientStatusCategory(c.statut);
    const matchesFilter = activeFilter === 'Tous' || category === activeFilter;
    return matchesSearch && matchesFilter;
  });

  // Stats
  const total = inscriptions.length;
  const inProgress = inscriptions.filter(c => getClientStatusCategory(c.statut) === 'En progression').length;
  const toContact = inscriptions.filter(c => getClientStatusCategory(c.statut) === 'À relancer').length;

  return (
    <View style={styles.container}>
      {/* Background decorations */}
      <View style={styles.backgroundContainer}>
        <View style={[styles.circle, styles.circle1]} />
        <View style={[styles.glow, styles.glowRight]} />
      </View>

      <SafeAreaView style={styles.safeArea}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity style={{ marginRight: 16 }} onPress={() => navigation.dispatch(DrawerActions.openDrawer())}>
            <MaterialCommunityIcons name="menu" size={32} color={colors.text} />
          </TouchableOpacity>
          <View style={{ flex: 1 }}>
            <Text style={styles.title}>{t('coach.clients.title')}</Text>
            <Text style={styles.subtitle}>{t('coach.clients.subtitle')}</Text>
          </View>
        </View>

        {/* Quick stats */}
        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{total}</Text>
            <Text style={styles.statLabel}>{t('coach.clients.total')}</Text>
          </View>
          <View style={[styles.statCard, { borderColor: '#00BFFF40' }]}>
            <Text style={[styles.statValue, { color: '#00BFFF' }]}>{inProgress}</Text>
            <Text style={styles.statLabel}>{t('coach.clients.inProgress')}</Text>
          </View>
          <View style={[styles.statCard, { borderColor: '#FF6B6B40' }]}>
            <Text style={[styles.statValue, { color: '#FF6B6B' }]}>{toContact}</Text>
            <Text style={styles.statLabel}>{t('coach.clients.toContact')}</Text>
          </View>
        </View>

        {/* Search bar */}
        <View style={styles.searchBar}>
          <MaterialCommunityIcons name="magnify" size={20} color={colors.textMuted} />
          <TextInput
            style={styles.searchInput}
            placeholder={t('coach.clients.searchPlaceholder')}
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

        {/* Filter chips */}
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
              <Text style={[styles.filterChipText, activeFilter === f.key && styles.filterChipTextActive]}>
                {t(f.labelKey)}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* Client list */}
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => loadClients(true)}
              tintColor={colors.primary}
            />
          }
        >
          {loading ? (
            <View style={styles.emptyState}>
              <ActivityIndicator color={colors.primary} size="large" />
              <Text style={styles.emptyText}>{t('coach.programs.loading') || "Chargement..."}</Text>
            </View>
          ) : error ? (
            <View style={styles.emptyState}>
              <MaterialCommunityIcons name="alert-circle-outline" size={48} color={colors.textMuted} />
              <Text style={styles.emptyText}>{error}</Text>
              <TouchableOpacity style={styles.retryBtn} onPress={() => loadClients()}>
                <Text style={styles.retryText}>Réessayer</Text>
              </TouchableOpacity>
            </View>
          ) : filteredClients.length === 0 ? (
            <View style={styles.emptyState}>
              <MaterialCommunityIcons name="account-search-outline" size={48} color={colors.textMuted} />
              <Text style={styles.emptyText}>{t('coach.clients.empty')}</Text>
            </View>
          ) : (
            filteredClients.map(inscription => (
              <ClientCard key={inscription.id} inscription={inscription} colors={colors} />
            ))
          )}
        </ScrollView>
      </SafeAreaView>

      {/* Floating action button */}
      <TouchableOpacity style={styles.fab}>
        <MaterialCommunityIcons name="account-plus" size={26} color="#0D1317" />
      </TouchableOpacity>
    </View>
  );
}

const makeStyles = (colors: ReturnType<typeof useTheme>['colors']) =>
  StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },
    backgroundContainer: { ...StyleSheet.absoluteFillObject, zIndex: 0 },
    circle: { position: 'absolute', borderRadius: 999 },
    circle1: { width: 250, height: 250, top: -50, left: -50, borderWidth: 2, borderColor: '#00ff8815', opacity: 0.3 },
    glow: { position: 'absolute', borderRadius: 999 },
    glowRight: {
      width: 200, height: 200, bottom: 50, right: -50,
      backgroundColor: '#00ff8808',
      shadowColor: '#00ff88', shadowOffset: { width: 0, height: 0 },
      shadowOpacity: 0.2, shadowRadius: 40, elevation: 10,
    },
    safeArea: { flex: 1, zIndex: 1 },
    header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, paddingTop: 40, paddingBottom: 16 },
    title: { fontSize: 28, fontFamily: Fonts.bold, color: colors.text, marginBottom: 2 },
    subtitle: { fontSize: 13, color: colors.textSecondary, fontFamily: Fonts.medium },

    // Stats
    statsRow: { flexDirection: 'row', paddingHorizontal: 20, gap: 10, marginBottom: 16 },
    statCard: {
      flex: 1, backgroundColor: colors.backgroundSecondary,
      borderRadius: 12, padding: 12, alignItems: 'center',
      borderWidth: 1, borderColor: '#00FF8830',
    },
    statValue: { fontSize: 22, fontFamily: Fonts.bold, color: colors.primary },
    statLabel: { fontSize: 11, color: colors.textMuted, fontFamily: Fonts.medium, marginTop: 2 },

    // Search
    searchBar: {
      flexDirection: 'row', alignItems: 'center',
      backgroundColor: colors.backgroundSecondary,
      marginHorizontal: 20, borderRadius: 12, paddingHorizontal: 14,
      paddingVertical: 10, borderWidth: 1, borderColor: colors.border, marginBottom: 12,
    },
    searchInput: { flex: 1, marginLeft: 8, color: colors.text, fontFamily: Fonts.regular, fontSize: 14 },

    // Filters
    filtersRow: { flexGrow: 0, marginBottom: 12 },
    filterChip: {
      paddingHorizontal: 14, paddingVertical: 7, borderRadius: 20,
      backgroundColor: colors.backgroundSecondary, borderWidth: 1, borderColor: colors.border,
    },
    filterChipActive: { backgroundColor: '#00FF8820', borderColor: '#00FF88' },
    filterChipText: { fontSize: 13, color: colors.textMuted, fontFamily: Fonts.medium },
    filterChipTextActive: { color: '#00FF88' },

    // Cards
    scrollView: { flex: 1 },
    scrollContent: { paddingHorizontal: 20, paddingBottom: 110, gap: 14 },
    clientCard: {
      backgroundColor: colors.backgroundSecondary,
      borderRadius: 16, padding: 16,
      borderWidth: 1, borderColor: colors.border,
    },
    clientHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 14 },
    avatarContainer: { width: 46, height: 46, borderRadius: 23, justifyContent: 'center', alignItems: 'center', marginRight: 12 },
    avatarText: { fontSize: 20, fontFamily: Fonts.bold },
    clientInfo: { flex: 1 },
    clientName: { fontSize: 16, fontFamily: Fonts.bold, color: colors.text, marginBottom: 2 },
    clientLastActive: { fontSize: 12, color: colors.textMuted, fontFamily: Fonts.regular },
    statusBadge: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 20, gap: 4 },
    statusBadgeText: { fontSize: 11, fontFamily: Fonts.semiBold },

    // Progress
    progressContainer: { marginBottom: 14 },
    progressHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
    progressLabel: { fontSize: 12, color: colors.textSecondary, fontFamily: Fonts.medium },
    progressValue: { fontSize: 13, fontFamily: Fonts.bold },
    progressBarBg: { height: 8, backgroundColor: colors.card, borderRadius: 4, overflow: 'hidden' },
    progressBarFill: { height: '100%', borderRadius: 4 },

    // Actions
    actionsContainer: { flexDirection: 'row', borderTopWidth: 1, borderTopColor: colors.border, paddingTop: 14, gap: 8 },
    actionButton: {
      flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
      backgroundColor: colors.card, paddingVertical: 9, borderRadius: 10, gap: 5,
    },
    actionText: { color: colors.text, fontSize: 12, fontFamily: Fonts.semiBold },

    // Empty & Retry
    emptyState: { alignItems: 'center', paddingTop: 60, gap: 12 },
    emptyText: { color: colors.textMuted, fontFamily: Fonts.medium, fontSize: 16, textAlign: 'center' },
    retryBtn: { paddingHorizontal: 16, paddingVertical: 10, borderRadius: 12, backgroundColor: colors.primary },
    retryText: { color: '#0D1317', fontFamily: Fonts.bold, fontSize: 13 },

    // FAB
    fab: {
      position: 'absolute', bottom: 90, right: 20,
      width: 58, height: 58, borderRadius: 29,
      backgroundColor: '#00FF88', justifyContent: 'center', alignItems: 'center',
      shadowColor: '#00FF88', shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.5, shadowRadius: 12, elevation: 10,
    },
  });
