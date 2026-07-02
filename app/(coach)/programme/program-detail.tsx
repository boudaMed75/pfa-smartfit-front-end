import React, { useEffect, useState, useRef } from 'react';
import {
  ActivityIndicator,
  Alert,
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
  Dimensions,
  ImageBackground,
  Animated,
  Modal,
  TextInput,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Fonts } from '@/constants/theme';
import { useTheme } from '@/context/theme';
import ReAnimated, { FadeInDown, FadeIn } from 'react-native-reanimated';
import { programmeSportifCoachService } from '@/api-service/coach-service/programmeSportifCoachService';
import { Level, ProgramDetailDto } from '@/models/program';
import { InscriptionCoachResponse, StatutInscription } from '@/models/inscriptions';
import { inscriptionsCoachService } from '@/api-service/coach-service/inscriptions-service/inscriptionsCoachService';
import { seanceEntrainementCoachService } from '@/api-service/coach-service/seanceEntrainementCoachService';
import { SeanceEntrainementDto, SeanceEntrainementRequestDto } from '@/models/seanceEntrainement';

const { width, height } = Dimensions.get('window');

// ─── Mock data ────────────────────────────────────────────────────────────────

const PROGRAM_DATA: Record<string, {
  title: string; subtitle: string; duration: string; level: string;
  daysPerWeek: number; rating: number; reviews: number;
  activeClients: number; completionRate: number; description: string;
  image: string; category: string;
}> = {
  p1: {
    title: '6-Week Fundamentals',
    subtitle: 'Construire une base solide de force',
    duration: '6 semaines',
    level: 'Débutant',
    daysPerWeek: 4,
    rating: 4.5,
    reviews: 93,
    activeClients: 12,
    completionRate: 85,
    description:
      'Un programme complet pour les débutants, axé sur les mouvements fondamentaux. Chaque séance renforce progressivement la force fonctionnelle et les habitudes d\'entraînement.',
    image: 'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?q=80&w=2070&auto=format&fit=crop',
    category: 'Musculation',
  },
  p2: {
    title: 'Advanced Hypertrophy',
    subtitle: 'Maximiser la prise de masse musculaire',
    duration: '8 semaines',
    level: 'Avancé',
    daysPerWeek: 5,
    rating: 4.9,
    reviews: 45,
    activeClients: 8,
    completionRate: 92,
    description:
      'Programme intensif de prise de masse utilisant des techniques avancées : drop sets, supersets, et périodisation ondulatoire pour maximiser l\'hypertrophie.',
    image: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?q=80&w=2070&auto=format&fit=crop',
    category: 'Musculation',
  },
};

const DEFAULT_PROGRAM = {
  title: 'Programme',
  subtitle: 'Détail du programme',
  duration: '6 semaines',
  level: 'Intermédiaire',
  daysPerWeek: 4,
  rating: 4.5,
  reviews: 0,
  activeClients: 0,
  completionRate: 0,
  description: 'Description du programme.',
  image: 'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?q=80&w=2070&auto=format&fit=crop',
  category: 'Musculation',
};

const LEVEL_COLOR: Record<string, { color: string; bg: string }> = {
  'Débutant':     { color: '#00FF88', bg: '#00FF8820' },
  'Intermédiaire':{ color: '#FFD700', bg: '#FFD70020' },
  'Avancé':       { color: '#FF6B6B', bg: '#FF6B6B20' },
};

const LEVEL_LABELS: Record<string, string> = {
  [Level.DEBUTANT]: 'Debutant',
  [Level.INTERMEDIAIRE]: 'Intermediaire',
  [Level.AVANCE]: 'Avance',
};

const DEFAULT_IMAGE = 'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?q=80&w=2070&auto=format&fit=crop';


const TABS = ['Séances', 'Clients', 'Statistiques'];

// ─── Component ────────────────────────────────────────────────────────────────

export default function CoachProgramDetailScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const [activeTab, setActiveTab] = useState(0);
  const [program, setProgram] = useState<ProgramDetailDto | null>(null);
  const [inscrits, setInscrits] = useState<InscriptionCoachResponse[]>([]);
  const [demandes, setDemandes] = useState<InscriptionCoachResponse[]>([]);
  const [seances, setSeances] = useState<SeanceEntrainementDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const scrollY = useRef(new Animated.Value(0)).current;

  // Modal State
  const [modalVisible, setModalVisible] = useState(false);
  const [editingSeance, setEditingSeance] = useState<SeanceEntrainementDto | null>(null);
  const [seanceForm, setSeanceForm] = useState<Partial<SeanceEntrainementRequestDto>>({});

  // Dates Validation Modal State
  const [validateModalVisible, setValidateModalVisible] = useState(false);
  const [validatingInscription, setValidatingInscription] = useState<InscriptionCoachResponse | null>(null);
  const [dateValidations, setDateValidations] = useState<Record<string, { estValidee: boolean, remarqueCoach: string }>>({});

  const id = Array.isArray(params.id) ? params.id[0] : params.id ?? 'p1';
  const loadProgram = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await programmeSportifCoachService.getMonProgramme(String(id));
      setProgram(data);
      
      const [sportifs, requests, fetchedSeances] = await Promise.all([
        programmeSportifCoachService.getSportifsInscrits(String(id)),
        programmeSportifCoachService.getDemandesInscription(String(id)),
        seanceEntrainementCoachService.getSeancesByProgramme(String(id))
      ]);
      setInscrits(sportifs || []);
      setDemandes(requests || []);
      setSeances(fetchedSeances || []);
    } catch (err: any) {
      setError(err.serverMessage || err.message || 'Impossible de charger le programme.');
    } finally {
      setLoading(false);
    }
  };

  // Seance Methods
  const handleOpenCreateSeance = () => {
    setEditingSeance(null);
    setSeanceForm({ titre: '', description: '', dureeEstimeeMinutes: 60, jourSemaine: 1, programmeId: String(id) });
    setModalVisible(true);
  };

  const handleOpenEditSeance = (seance: SeanceEntrainementDto) => {
    setEditingSeance(seance);
    setSeanceForm({ 
      titre: seance.titre, 
      description: seance.description, 
      dureeEstimeeMinutes: seance.dureeEstimeeMinutes, 
      jourSemaine: seance.jourSemaine, 
      programmeId: String(id) 
    });
    setModalVisible(true);
  };

  const handleSaveSeance = async () => {
    try {
      if (!seanceForm.titre) {
        Alert.alert('Erreur', 'Le titre est obligatoire');
        return;
      }
      
      const payload: SeanceEntrainementRequestDto = {
        titre: seanceForm.titre,
        description: seanceForm.description || '',
        dureeEstimeeMinutes: seanceForm.dureeEstimeeMinutes,
        jourSemaine: seanceForm.jourSemaine,
        programmeId: String(id)
      };

      if (editingSeance) {
        await seanceEntrainementCoachService.modifierSeance(editingSeance.id, payload);
      } else {
        await seanceEntrainementCoachService.creerSeance(payload);
      }
      
      setModalVisible(false);
      loadProgram();
    } catch (err: any) {
      Alert.alert('Erreur', err.serverMessage || 'Impossible de sauvegarder la séance');
    }
  };

  const handleDeleteSeance = (seanceId: string) => {
    Alert.alert('Supprimer', 'Voulez-vous vraiment supprimer cette séance ?', [
      { text: 'Annuler', style: 'cancel' },
      { text: 'Supprimer', style: 'destructive', onPress: async () => {
        try {
          await seanceEntrainementCoachService.supprimerSeance(seanceId);
          loadProgram();
        } catch (err: any) {
          Alert.alert('Erreur', err.serverMessage || 'Impossible de supprimer la séance');
        }
      }}
    ]);
  };

  const handleTraitementDemande = async (inscriptionId: string, statut: StatutInscription) => {
    try {
      await inscriptionsCoachService.traiterInscription(inscriptionId, { statut });
      loadProgram();
    } catch (err: any) {
      Alert.alert("Erreur", err.serverMessage || "Erreur lors du traitement de la demande");
    }
  };

  const handleOpenValidateDates = (inscription: InscriptionCoachResponse) => {
    setValidatingInscription(inscription);
    const initialValidations: Record<string, { estValidee: boolean, remarqueCoach: string }> = {};
    if (inscription.seancesPlanifiees) {
      inscription.seancesPlanifiees.forEach(sp => {
        initialValidations[sp.id] = { estValidee: true, remarqueCoach: '' };
      });
    }
    setDateValidations(initialValidations);
    setValidateModalVisible(true);
  };

  const handleSubmitValidations = async () => {
    if (!validatingInscription) return;
    try {
      const payload = {
        validations: Object.keys(dateValidations).map(spId => ({
          seancePlanifieeId: spId,
          estValidee: dateValidations[spId].estValidee,
          remarqueCoach: dateValidations[spId].remarqueCoach
        }))
      };
      await inscriptionsCoachService.validerDates(validatingInscription.id, payload);
      Alert.alert('Succès', 'Les dates ont été validées.');
      setValidateModalVisible(false);
      loadProgram();
    } catch (err: any) {
      Alert.alert('Erreur', err.serverMessage || 'Impossible de valider les dates.');
    }
  };

  useEffect(() => {
    loadProgram();
  }, [id]);

  const deleteProgram = () => {
    Alert.alert(
      'Supprimer le programme',
      'Cette action est irreversible.',
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Supprimer',
          style: 'destructive',
          onPress: async () => {
            try {
              await programmeSportifCoachService.supprimerProgramme(String(id));
              router.back();
            } catch (err: any) {
              Alert.alert('Erreur', err.serverMessage || err.message || 'Impossible de supprimer le programme.');
            }
          },
        },
      ]
    );
  };

  const handleDuplicate = async () => {
    try {
      setLoading(true);
      const newProg = await programmeSportifCoachService.dupliquerProgramme(String(id));
      router.replace({ pathname: '/(coach)/programme/program-detail', params: { id: String(newProg.id) } });
    } catch (err: any) {
      Alert.alert('Erreur', err.serverMessage || err.message || 'Impossible de dupliquer le programme.');
      setLoading(false);
    }
  };

  const prog = program
    ? {
        title: program.title,
        subtitle: program.goal,
        duration: `${program.durationWeeks} semaines`,
        level: program.level,
        daysPerWeek: program.frequencyPerWeek,
        rating: program.rating ?? 0,
        reviews: program.reviewsCount ?? 0,
        activeClients: program.activeClients ?? 0,
        completionRate: 0,
        description: program.description || 'Description du programme.',
        image: program.imageUrl || DEFAULT_IMAGE,
        category: program.category || 'Programme',
        sessionsCount: program.sessionsCount ?? 0,
        prix: program.prix,
        typeProgramme: program.typeProgramme,
        modePlanification: program.modePlanification,
        descriptionDetaillee: program.descriptionDetaillee,
        hashtags: program.hashtags,
      }
    : { ...DEFAULT_PROGRAM, prix: 0, typeProgramme: 'AUTRE', modePlanification: 'DATES_FLEXIBLES', descriptionDetaillee: undefined, hashtags: [] };
  const levelCfg = LEVEL_COLOR[prog.level] ?? { color: colors.primary, bg: '#00FF8820' };

  // Header parallax
  const headerScale = scrollY.interpolate({ inputRange: [-100, 0], outputRange: [1.3, 1], extrapolate: 'clamp' });
  const headerOpacity = scrollY.interpolate({ inputRange: [0, height * 0.3], outputRange: [1, 0], extrapolate: 'clamp' });

  if (loading) {
    return (
      <View style={[styles.centerState, { backgroundColor: colors.background }]}>
        <ActivityIndicator color={colors.primary} />
        <Text style={[styles.centerStateText, { color: colors.textMuted }]}>Chargement du programme...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={[styles.centerState, { backgroundColor: colors.background }]}>
        <MaterialCommunityIcons name="alert-circle-outline" size={48} color={colors.textMuted} />
        <Text style={[styles.centerStateText, { color: colors.textMuted }]}>{error}</Text>
        <TouchableOpacity style={[styles.retryBtn, { backgroundColor: colors.primary }]} onPress={loadProgram}>
          <Text style={styles.retryText}>Reessayer</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>

      {/* ── Parallax hero ─────────────────────────────── */}
      <Animated.View style={[styles.heroContainer, { transform: [{ scale: headerScale }] }]}>
        <ImageBackground source={{ uri: prog.image }} style={styles.heroImage} resizeMode="cover">
          <View style={styles.heroOverlay} />

          {/* Nav */}
          <SafeAreaView edges={['top']} style={styles.navBar}>
            <TouchableOpacity onPress={() => router.back()} style={styles.iconBtn}>
              <Ionicons name="arrow-back" size={22} color="#fff" />
            </TouchableOpacity>
            <Animated.View style={{ opacity: headerOpacity, flex: 1 }} />
            <View style={styles.navRight}>
              <TouchableOpacity style={styles.iconBtn} onPress={handleDuplicate}>
                <MaterialCommunityIcons name="content-copy" size={22} color="#fff" />
              </TouchableOpacity>
              <TouchableOpacity style={styles.iconBtn} onPress={() => router.push({ pathname: '/(coach)/programme/edit-program', params: { id } })}>
                <MaterialCommunityIcons name="pencil-outline" size={22} color="#fff" />
              </TouchableOpacity>
              <TouchableOpacity style={[styles.iconBtn, { backgroundColor: '#FF6B6B40' }]} onPress={deleteProgram}>
                <MaterialCommunityIcons name="delete-outline" size={22} color="#FF6B6B" />
              </TouchableOpacity>
            </View>
          </SafeAreaView>

          {/* Hero content */}
          <Animated.View style={[styles.heroContent, { opacity: headerOpacity }]}>
            <View style={styles.heroBadgesRow}>
              <View style={[styles.heroBadge, { backgroundColor: levelCfg.bg }]}>
                <Text style={[styles.heroBadgeText, { color: levelCfg.color }]}>{LEVEL_LABELS[prog.level] ?? prog.level}</Text>
              </View>
              <View style={[styles.heroBadge, { backgroundColor: 'rgba(0,0,0,0.4)' }]}>
                <MaterialCommunityIcons name="tag-outline" size={11} color="#fff" />
                <Text style={[styles.heroBadgeText, { color: '#fff' }]}>{prog.category}</Text>
              </View>
            </View>
            <Text style={styles.heroTitle}>{prog.title}</Text>
            <Text style={styles.heroSubtitle}>{prog.subtitle}</Text>

            {/* Rating */}
            <View style={styles.ratingRow}>
              {[1,2,3,4,5].map(s => (
                <Ionicons
                  key={s}
                  name={s <= Math.round(prog.rating) ? 'star' : 'star-outline'}
                  size={14} color="#FFA000"
                />
              ))}
              <Text style={styles.ratingText}>{prog.rating} · {prog.reviews} avis</Text>
            </View>
          </Animated.View>
        </ImageBackground>
      </Animated.View>

      {/* ── Scrollable content ────────────────────────── */}
      <Animated.ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        onScroll={Animated.event([{ nativeEvent: { contentOffset: { y: scrollY } } }], { useNativeDriver: false })}
        scrollEventThrottle={16}
      >
        {/* Spacer for hero */}
        <View style={{ height: height * 0.42 }} />

        {/* ── Card sheet ──────────────────────────────── */}
        <View style={[styles.sheet, { backgroundColor: colors.background }]}>

          {/* Quick info pills */}
          <ReAnimated.View entering={FadeInDown.delay(100).duration(400)} style={styles.pillsRow}>
            <View style={[styles.pill, { backgroundColor: colors.backgroundSecondary, borderColor: colors.border }]}>
              <MaterialCommunityIcons name="clock-outline" size={15} color={colors.primary} />
              <Text style={[styles.pillText, { color: colors.text }]}>{prog.duration}</Text>
            </View>
            <View style={[styles.pill, { backgroundColor: colors.backgroundSecondary, borderColor: colors.border }]}>
              <MaterialCommunityIcons name="calendar-week" size={15} color={colors.primary} />
              <Text style={[styles.pillText, { color: colors.text }]}>{prog.daysPerWeek}j / semaine</Text>
            </View>
            <View style={[styles.pill, { backgroundColor: colors.backgroundSecondary, borderColor: colors.border }]}>
              <MaterialCommunityIcons name="dumbbell" size={15} color={colors.primary} />
              <Text style={[styles.pillText, { color: colors.text }]}>{seances.length} séances</Text>
            </View>
          </ReAnimated.View>

          <ReAnimated.View entering={FadeInDown.delay(140).duration(400)} style={[styles.pillsRow, { flexWrap: 'wrap' }]}>
            <View style={[styles.pill, { backgroundColor: colors.backgroundSecondary, borderColor: colors.border }]}>
              <MaterialCommunityIcons name="currency-usd" size={15} color={colors.primary} />
              <Text style={[styles.pillText, { color: colors.text }]}>{prog.prix ? `${prog.prix} MAD` : 'Gratuit'}</Text>
            </View>
            {prog.typeProgramme && (
              <View style={[styles.pill, { backgroundColor: colors.backgroundSecondary, borderColor: colors.border }]}>
                <MaterialCommunityIcons name="format-list-bulleted-type" size={15} color={colors.primary} />
                <Text style={[styles.pillText, { color: colors.text }]}>{String(prog.typeProgramme).replace(/_/g, ' ')}</Text>
              </View>
            )}
            {prog.modePlanification && (
              <View style={[styles.pill, { backgroundColor: colors.backgroundSecondary, borderColor: colors.border }]}>
                <MaterialCommunityIcons name="calendar-clock" size={15} color={colors.primary} />
                <Text style={[styles.pillText, { color: colors.text }]}>{String(prog.modePlanification).replace(/_/g, ' ')}</Text>
              </View>
            )}
          </ReAnimated.View>

          {/* Stats row */}
          <ReAnimated.View entering={FadeInDown.delay(180).duration(400)} style={[styles.statsCard, { backgroundColor: colors.backgroundSecondary, borderColor: colors.border }]}>
            <View style={styles.statBox}>
              <Text style={[styles.statValue, { color: colors.text }]}>{prog.activeClients}</Text>
              <Text style={[styles.statLabel, { color: colors.textMuted }]}>Clients actifs</Text>
            </View>
            <View style={[styles.statDivider, { backgroundColor: colors.border }]} />
            <View style={styles.statBox}>
              <Text style={[styles.statValue, { color: colors.primary }]}>{prog.completionRate}%</Text>
              <Text style={[styles.statLabel, { color: colors.textMuted }]}>Taux réussite</Text>
            </View>
            <View style={[styles.statDivider, { backgroundColor: colors.border }]} />
            <View style={styles.statBox}>
              <Text style={[styles.statValue, { color: '#FFD700' }]}>{prog.rating}</Text>
              <Text style={[styles.statLabel, { color: colors.textMuted }]}>Note moy.</Text>
            </View>
          </ReAnimated.View>

          {/* Completion progress bar */}
          <ReAnimated.View entering={FadeInDown.delay(220).duration(400)} style={[styles.progressCard, { backgroundColor: colors.backgroundSecondary, borderColor: colors.border }]}>
            <View style={styles.progressHeader}>
              <Text style={[styles.progressTitle, { color: colors.text }]}>Taux de complétion global</Text>
              <Text style={[styles.progressPct, { color: colors.primary }]}>{prog.completionRate}%</Text>
            </View>
            <View style={[styles.progressBg, { backgroundColor: colors.card }]}>
              <View style={[styles.progressFill, { width: `${prog.completionRate}%` }]} />
            </View>
          </ReAnimated.View>

          {/* Description */}
          <ReAnimated.View entering={FadeInDown.delay(260).duration(400)} style={styles.section}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>À propos</Text>
            <Text style={[styles.description, { color: colors.textSecondary }]}>{prog.description}</Text>
            
            {prog.descriptionDetaillee ? (
              <>
                <Text style={[styles.sectionTitle, { color: colors.text, fontSize: 16, marginTop: -5 }]}>Détails supplémentaires</Text>
                <Text style={[styles.description, { color: colors.textSecondary }]}>{prog.descriptionDetaillee}</Text>
              </>
            ) : null}

            {prog.hashtags && prog.hashtags.length > 0 ? (
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: -10, marginBottom: 20 }}>
                {prog.hashtags.map((tag: string, i: number) => (
                  <View key={i} style={{ backgroundColor: colors.primary + '20', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12 }}>
                    <Text style={{ color: colors.primary, fontSize: 12, fontFamily: Fonts.semiBold }}>#{tag}</Text>
                  </View>
                ))}
              </View>
            ) : null}
          </ReAnimated.View>

          {/* Tabs */}
          <ReAnimated.View entering={FadeInDown.delay(300).duration(400)} style={[styles.tabsBar, { borderColor: colors.border }]}>
            {TABS.map((t, i) => (
              <TouchableOpacity
                key={t}
                style={[styles.tabItem, activeTab === i && styles.tabItemActive]}
                onPress={() => setActiveTab(i)}
              >
                <Text style={[styles.tabText, { color: activeTab === i ? colors.primary : colors.textMuted }]}>{t}</Text>
                {activeTab === i && <View style={[styles.tabIndicator, { backgroundColor: colors.primary }]} />}
              </TouchableOpacity>
            ))}
          </ReAnimated.View>

          {/* Tab content */}
          {activeTab === 0 && (
            <View style={styles.section}>
              {/* Section header */}
              <View style={styles.sectionHeader}>
                <Text style={[styles.sectionTitle, { color: colors.text }]}>{seances.length} séances</Text>
                <TouchableOpacity style={[styles.addBtn, { backgroundColor: colors.primary }]} onPress={handleOpenCreateSeance}>
                  <MaterialCommunityIcons name="plus" size={18} color="#0D1317" />
                  <Text style={styles.addBtnText}>Ajouter</Text>
                </TouchableOpacity>
              </View>

              {/* Workout cards */}
              {seances.map((w, index) => (
                <ReAnimated.View key={w.id} entering={FadeInDown.delay(360 + index * 80).duration(350)}>
                  <TouchableOpacity
                    style={[styles.workoutCard, { backgroundColor: colors.backgroundSecondary, borderColor: colors.border }]}
                    activeOpacity={0.78}
                    onPress={() => router.push({ pathname: '/(coach)/programme/seance-detail', params: { id: w.id, seanceData: JSON.stringify(w) } })}
                  >
                    {/* Day indicator */}
                    <View style={[styles.dayBadge, { backgroundColor: colors.primary + '22' }]}>
                      <Text style={{ fontSize: 11, color: colors.primary, fontWeight: 'bold' }}></Text>
                    </View>

                    {/* Image thumbnail */}
                    <View style={styles.workoutThumb}>
                      <View style={[styles.workoutThumbImg, { backgroundColor: colors.card, justifyContent: 'center', alignItems: 'center' }]}>
                        <MaterialCommunityIcons name="dumbbell" size={24} color={colors.textMuted} />
                      </View>
                    </View>

                    {/* Info */}
                    <View style={styles.workoutInfo}>
                      <Text style={[styles.workoutDay, { color: colors.textMuted }]}>Jour {w.jourSemaine || '-'}</Text>
                      <Text style={[styles.workoutTitle, { color: colors.text }]} numberOfLines={1}>{w.titre}</Text>
                      <View style={styles.workoutMeta}>
                        <View style={styles.workoutMetaItem}>
                          <MaterialCommunityIcons name="dumbbell" size={12} color={colors.textMuted} />
                          <Text style={[styles.workoutMetaText, { color: colors.textMuted }]}>{w.exercices?.length || 0} exercices</Text>
                        </View>
                        <View style={styles.workoutMetaItem}>
                          <MaterialCommunityIcons name="clock-outline" size={12} color={colors.textMuted} />
                          <Text style={[styles.workoutMetaText, { color: colors.textMuted }]}>{w.dureeEstimeeMinutes || '-'} min</Text>
                        </View>
                      </View>
                    </View>

                    {/* Actions */}
                    <View style={styles.workoutActions}>
                      <TouchableOpacity style={[styles.workoutActionBtn, { backgroundColor: colors.card }]} onPress={() => handleOpenEditSeance(w)}>
                        <MaterialCommunityIcons name="pencil-outline" size={16} color={colors.primary} />
                      </TouchableOpacity>
                      <TouchableOpacity style={[styles.workoutActionBtn, { backgroundColor: colors.card }]} onPress={() => handleDeleteSeance(w.id)}>
                        <MaterialCommunityIcons name="delete-outline" size={16} color="#FF6B6B" />
                      </TouchableOpacity>
                    </View>
                  </TouchableOpacity>
                </ReAnimated.View>
              ))}
            </View>
          )}

          {activeTab === 1 && (
            <ReAnimated.View entering={FadeIn.duration(300)} style={styles.section}>
              {demandes.length > 0 && (
                <>
                  <Text style={[styles.sectionTitle, { color: colors.text, marginBottom: 12 }]}>{demandes.length} Demande(s) en attente</Text>
                  {demandes.map((d, i) => (
                    <ReAnimated.View key={d.id} entering={FadeInDown.delay(i * 80).duration(350)}>
                      <View style={[styles.clientRow, { backgroundColor: colors.backgroundSecondary, borderColor: colors.border, flexDirection: 'column', alignItems: 'stretch' }]}>
                        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                          <View style={[styles.clientAvatar, { backgroundColor: '#FFD70020' }]}>
                            <Text style={[styles.clientAvatarText, { color: '#FFD700' }]}>{d.sportifNomComplet?.charAt(0).toUpperCase() || '?'}</Text>
                          </View>
                          <View style={{ flex: 1, marginLeft: 12 }}>
                            <Text style={[styles.clientName, { color: colors.text }]}>{d.sportifNomComplet}</Text>
                            <Text style={{ color: colors.textMuted, fontSize: 12, marginTop: 2 }}>
                              Reçue le {d.dateDemande ? new Date(d.dateDemande).toLocaleDateString() : 'N/A'}
                            </Text>
                          </View>
                          <TouchableOpacity 
                            style={{ padding: 8, backgroundColor: colors.primary + '20', borderRadius: 20 }}
                            onPress={() => router.push({ pathname: '/(coach)/chat/[id]', params: { id: d.sportifId } })}
                          >
                            <MaterialCommunityIcons name="message-text-outline" size={20} color={colors.primary} />
                          </TouchableOpacity>
                        </View>
                        {d.messageClient ? (
                          <View style={{ marginTop: 12, padding: 10, backgroundColor: colors.card, borderRadius: 8 }}>
                            <Text style={{ color: colors.textSecondary, fontSize: 13, fontStyle: 'italic' }}>"{d.messageClient}"</Text>
                          </View>
                        ) : null}

                        {prog.modePlanification === 'DATES_FLEXIBLES' && d.seancesPlanifiees && d.seancesPlanifiees.length > 0 && (
                          <View style={{ marginTop: 12, padding: 10, backgroundColor: colors.background, borderRadius: 8 }}>
                            <Text style={{ color: colors.text, fontFamily: Fonts.bold, marginBottom: 8, fontSize: 13 }}>Dates proposées :</Text>
                            {d.seancesPlanifiees.map(sp => (
                              <View key={sp.id} style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 4, borderBottomWidth: 1, borderBottomColor: colors.border }}>
                                <Text style={{ color: colors.textSecondary, fontSize: 12, flex: 1 }} numberOfLines={1}>{sp.titreSeance || 'Séance'}</Text>
                                <Text style={{ color: colors.primary, fontSize: 12, fontFamily: Fonts.semiBold }}>
                                  {sp.jourSemaine} à {sp.heurePrevue.substring(0, 5)}
                                </Text>
                              </View>
                            ))}
                          </View>
                        )}

                        <View style={{ flexDirection: 'row', gap: 8, marginTop: 16 }}>
                          <TouchableOpacity 
                            style={{ flex: 1, backgroundColor: colors.card, paddingVertical: 10, borderRadius: 10, alignItems: 'center', borderWidth: 1, borderColor: colors.border }}
                            onPress={() => router.push({ pathname: '/(coach)/programme/inscription-detail', params: { id: d.id, programmeId: id } })}
                          >
                            <Text style={{ color: '#FF6B6B', fontFamily: Fonts.semiBold, fontSize: 13 }}>Refuser</Text>
                          </TouchableOpacity>
                          
                          {prog.modePlanification === 'DATES_FLEXIBLES' ? (
                            <TouchableOpacity 
                              style={{ flex: 1, backgroundColor: colors.primary, paddingVertical: 10, borderRadius: 10, alignItems: 'center' }}
                              onPress={() => router.push({ pathname: '/(coach)/programme/inscription-detail', params: { id: d.id, programmeId: id } })}
                            >
                              <Text style={{ color: '#000', fontFamily: Fonts.semiBold, fontSize: 13 }}>Gérer les dates</Text>
                            </TouchableOpacity>
                          ) : (
                            <TouchableOpacity 
                              style={{ flex: 1, backgroundColor: colors.primary, paddingVertical: 10, borderRadius: 10, alignItems: 'center' }}
                              onPress={() => handleTraitementDemande(d.id, StatutInscription.NEGOCIATION_SPORTIF)}
                            >
                              <Text style={{ color: '#000', fontFamily: Fonts.semiBold, fontSize: 13 }}>Accepter</Text>
                            </TouchableOpacity>
                          )}
                        </View>
                      </View>
                    </ReAnimated.View>
                  ))}
                  <View style={{ height: 20 }} />
                </>
              )}

              <Text style={[styles.sectionTitle, { color: colors.text }]}>{inscrits.length} Clients inscrits</Text>
              {inscrits.length === 0 && (
                <View style={{ padding: 20, alignItems: 'center', backgroundColor: colors.backgroundSecondary, borderRadius: 12, borderWidth: 1, borderColor: colors.border }}>
                  <Text style={{ color: colors.textMuted, fontFamily: Fonts.medium }}>Aucun client pour le moment</Text>
                </View>
              )}
              {inscrits.map((c, i) => (
                <ReAnimated.View key={c.id} entering={FadeInDown.delay((demandes.length + i) * 80).duration(350)}>
                  <View style={[styles.clientRow, { backgroundColor: colors.backgroundSecondary, borderColor: colors.border }]}>
                    <View style={[styles.clientAvatar, { backgroundColor: '#00BFFF20' }]}>
                      <Text style={[styles.clientAvatarText, { color: '#00BFFF' }]}>{c.sportifNomComplet?.charAt(0).toUpperCase() || '?'}</Text>
                    </View>
                    <View style={{ flex: 1, marginLeft: 12 }}>
                      <Text style={[styles.clientName, { color: colors.text }]}>{c.sportifNomComplet}</Text>
                      <Text style={{ color: colors.textSecondary, fontSize: 12, marginTop: 2 }}>Inscrit le {c.dateDemande ? new Date(c.dateDemande).toLocaleDateString() : 'N/A'}</Text>
                    </View>
                    <TouchableOpacity 
                      style={{ padding: 8, backgroundColor: colors.primary + '20', borderRadius: 20 }}
                      onPress={() => router.push({ pathname: '/(coach)/chat/[id]', params: { id: c.sportifId } })}
                    >
                      <MaterialCommunityIcons name="message-text-outline" size={20} color={colors.primary} />
                    </TouchableOpacity>
                  </View>
                </ReAnimated.View>
              ))}
            </ReAnimated.View>
          )}

          {activeTab === 2 && (
            <ReAnimated.View entering={FadeIn.duration(300)} style={styles.section}>
              <Text style={[styles.sectionTitle, { color: colors.text }]}>Statistiques</Text>
              {[
                { label: 'Assiduité moyenne',  value: '87%',  icon: 'calendar-check', color: '#00FF88' },
                { label: 'Séances complétées', value: '142',  icon: 'dumbbell',        color: '#00BFFF' },
                { label: 'Durée moy. séance',  value: '52min',icon: 'clock-outline',   color: '#FFD700' },
                { label: 'Clients terminés',   value: '31',   icon: 'check-decagram',  color: '#FF6B6B' },
              ].map((stat, i) => (
                <ReAnimated.View key={stat.label} entering={FadeInDown.delay(i * 70).duration(350)}>
                  <View style={[styles.statRowItem, { backgroundColor: colors.backgroundSecondary, borderColor: colors.border }]}>
                    <View style={[styles.statRowIcon, { backgroundColor: stat.color + '18' }]}>
                      <MaterialCommunityIcons name={stat.icon as any} size={22} color={stat.color} />
                    </View>
                    <Text style={[styles.statRowLabel, { color: colors.textSecondary }]}>{stat.label}</Text>
                    <Text style={[styles.statRowValue, { color: stat.color }]}>{stat.value}</Text>
                  </View>
                </ReAnimated.View>
              ))}
            </ReAnimated.View>
          )}

          <View style={{ height: 40 }} />
        </View>
      </Animated.ScrollView>

      {/* ── Bottom CTA ─────────────────────────────────── */}
      <View style={[styles.bottomBar, { backgroundColor: colors.background, borderTopColor: colors.border, paddingBottom: insets.bottom > 0 ? insets.bottom + 14 : 24 }]}>
        <TouchableOpacity style={[styles.assignBtn, { borderColor: colors.border }]}>
          <MaterialCommunityIcons name="account-plus-outline" size={20} color={colors.text} />
          <Text style={[styles.assignBtnText, { color: colors.text }]}>Assigner</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.editBtn} onPress={() => router.push({ pathname: '/(coach)/programme/edit-program', params: { id } })}>
          <MaterialCommunityIcons name="pencil" size={20} color="#0D1317" />
          <Text style={styles.editBtnText}>Modifier le programme</Text>
        </TouchableOpacity>
      </View>

      {/* ── Modal Seance ─────────────────────────────────── */}
      <Modal visible={modalVisible} transparent animationType="slide" onRequestClose={() => setModalVisible(false)}>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: colors.background }]}>
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: colors.text }]}>{editingSeance ? 'Modifier la séance' : 'Nouvelle séance'}</Text>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <MaterialCommunityIcons name="close" size={24} color={colors.text} />
              </TouchableOpacity>
            </View>
            
            <ScrollView style={styles.modalForm}>
              <Text style={[styles.inputLabel, { color: colors.text }]}>Titre</Text>
              <TextInput
                style={[styles.textInput, { backgroundColor: colors.backgroundSecondary, color: colors.text, borderColor: colors.border }]}
                placeholder="Ex: Push – Poitrine & Épaules"
                placeholderTextColor={colors.textMuted}
                value={seanceForm.titre}
                onChangeText={(t) => setSeanceForm(prev => ({ ...prev, titre: t }))}
              />
              
              <Text style={[styles.inputLabel, { color: colors.text }]}>Jour de la semaine</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingBottom: 8 }}>
                {['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi', 'Dimanche'].map((jour, index) => {
                  const dayValue = index + 1;
                  const isSelected = seanceForm.jourSemaine === dayValue;
                  return (
                    <TouchableOpacity
                      key={dayValue}
                      onPress={() => setSeanceForm(prev => ({ ...prev, jourSemaine: dayValue }))}
                      style={{
                        paddingHorizontal: 16,
                        paddingVertical: 10,
                        borderRadius: 12,
                        borderWidth: 1,
                        borderColor: isSelected ? colors.primary : colors.border,
                        backgroundColor: isSelected ? colors.primary + '20' : colors.backgroundSecondary,
                      }}
                    >
                      <Text style={{ 
                        color: isSelected ? colors.primary : colors.text, 
                        fontFamily: isSelected ? Fonts.bold : Fonts.medium 
                      }}>
                        {jour}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>
              
              <Text style={[styles.inputLabel, { color: colors.text }]}>Durée estimée (minutes)</Text>
              <TextInput
                style={[styles.textInput, { backgroundColor: colors.backgroundSecondary, color: colors.text, borderColor: colors.border }]}
                keyboardType="numeric"
                value={seanceForm.dureeEstimeeMinutes?.toString() || ''}
                onChangeText={(t) => setSeanceForm(prev => ({ ...prev, dureeEstimeeMinutes: parseInt(t) || 60 }))}
              />
              
              <Text style={[styles.inputLabel, { color: colors.text }]}>Description</Text>
              <TextInput
                style={[styles.textInput, { backgroundColor: colors.backgroundSecondary, color: colors.text, borderColor: colors.border }, { height: 80, textAlignVertical: 'top' }]}
                multiline
                placeholder="Description de la séance..."
                placeholderTextColor={colors.textMuted}
                value={seanceForm.description}
                onChangeText={(t) => setSeanceForm(prev => ({ ...prev, description: t }))}
              />
              
              <TouchableOpacity style={[styles.saveBtn, { backgroundColor: colors.primary }]} onPress={handleSaveSeance}>
                <Text style={styles.saveBtnText}>Enregistrer</Text>
              </TouchableOpacity>
              <View style={{ height: 40 }} />
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      {/* ── Modal Validate Dates ─────────────────────────────────── */}
      <Modal visible={validateModalVisible} transparent animationType="slide" onRequestClose={() => setValidateModalVisible(false)}>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: colors.background, maxHeight: height * 0.9 }]}>
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: colors.text }]}>Valider les dates</Text>
              <TouchableOpacity onPress={() => setValidateModalVisible(false)}>
                <MaterialCommunityIcons name="close" size={24} color={colors.text} />
              </TouchableOpacity>
            </View>
            
            <ScrollView style={styles.modalForm}>
              <Text style={{ color: colors.textMuted, marginBottom: 15, fontSize: 14 }}>
                Le sportif {validatingInscription?.sportifNomComplet} a proposé les dates suivantes :
              </Text>

              {validatingInscription?.seancesPlanifiees?.map(sp => {
                const val = dateValidations[sp.id];
                if (!val) return null;
                return (
                  <View key={sp.id} style={{ backgroundColor: colors.backgroundSecondary, padding: 15, borderRadius: 12, marginBottom: 15, borderWidth: 1, borderColor: colors.border }}>
                    <Text style={{ color: colors.text, fontFamily: Fonts.bold, fontSize: 15, marginBottom: 5 }}>{sp.titreSeance}</Text>
                    <Text style={{ color: colors.primary, fontFamily: Fonts.semiBold, marginBottom: 15 }}>
                      Proposé: {sp.jourSemaine} à {sp.heurePrevue.substring(0, 5)}
                    </Text>

                    <View style={{ flexDirection: 'row', gap: 10, marginBottom: 15 }}>
                      <TouchableOpacity 
                        style={{ flex: 1, paddingVertical: 8, borderRadius: 8, alignItems: 'center', backgroundColor: val.estValidee ? colors.primary + '20' : colors.card, borderWidth: 1, borderColor: val.estValidee ? colors.primary : colors.border }}
                        onPress={() => setDateValidations(prev => ({ ...prev, [sp.id]: { ...prev[sp.id], estValidee: true } }))}
                      >
                        <Text style={{ color: val.estValidee ? colors.primary : colors.textMuted, fontFamily: Fonts.semiBold }}>Accepter</Text>
                      </TouchableOpacity>
                      <TouchableOpacity 
                        style={{ flex: 1, paddingVertical: 8, borderRadius: 8, alignItems: 'center', backgroundColor: !val.estValidee ? '#FF6B6B20' : colors.card, borderWidth: 1, borderColor: !val.estValidee ? '#FF6B6B' : colors.border }}
                        onPress={() => setDateValidations(prev => ({ ...prev, [sp.id]: { ...prev[sp.id], estValidee: false } }))}
                      >
                        <Text style={{ color: !val.estValidee ? '#FF6B6B' : colors.textMuted, fontFamily: Fonts.semiBold }}>Refuser</Text>
                      </TouchableOpacity>
                    </View>

                    {!val.estValidee && (
                      <TextInput
                        style={[styles.textInput, { backgroundColor: colors.card, color: colors.text, borderColor: colors.border }]}
                        placeholder="Remarque ou proposition de date (ex: LUNDI 19:00)"
                        placeholderTextColor={colors.textMuted}
                        value={val.remarqueCoach}
                        onChangeText={(t) => setDateValidations(prev => ({ ...prev, [sp.id]: { ...prev[sp.id], remarqueCoach: t } }))}
                      />
                    )}
                  </View>
                );
              })}

              <TouchableOpacity style={[styles.saveBtn, { backgroundColor: colors.primary }]} onPress={handleSubmitValidations}>
                <Text style={styles.saveBtnText}>Confirmer la validation</Text>
              </TouchableOpacity>
              <View style={{ height: 40 }} />
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  root: { flex: 1 },
  centerState: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24, gap: 12 },
  centerStateText: { fontSize: 15, fontFamily: Fonts.medium, textAlign: 'center' },
  retryBtn: { paddingHorizontal: 16, paddingVertical: 10, borderRadius: 12 },
  retryText: { color: '#0D1317', fontFamily: Fonts.bold, fontSize: 13 },

  // Hero
  heroContainer: { position: 'absolute', top: 0, left: 0, right: 0, zIndex: 0 },
  heroImage: { width, height: height * 0.47 },
  heroOverlay: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.45)' },
  navBar: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingTop: 8 },
  navRight: { flexDirection: 'row', gap: 8 },
  iconBtn: {
    width: 38, height: 38, borderRadius: 19,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'center', alignItems: 'center',
  },
  heroContent: { position: 'absolute', bottom: 28, left: 20, right: 20 },
  heroBadgesRow: { flexDirection: 'row', gap: 8, marginBottom: 10 },
  heroBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12,
  },
  heroBadgeText: { fontSize: 11, fontFamily: Fonts.bold },
  heroTitle: { fontSize: 30, fontFamily: Fonts.bold, color: '#fff', marginBottom: 4, letterSpacing: -0.5 },
  heroSubtitle: { fontSize: 14, fontFamily: Fonts.medium, color: 'rgba(255,255,255,0.75)', marginBottom: 10 },
  ratingRow: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  ratingText: { color: 'rgba(255,255,255,0.8)', fontSize: 13, fontFamily: Fonts.medium, marginLeft: 4 },

  // Scroll + sheet
  scrollContent: { paddingBottom: 100 },
  sheet: { borderTopLeftRadius: 28, borderTopRightRadius: 28, paddingTop: 24, marginTop: -28 },

  // Pills
  pillsRow: { flexDirection: 'row', paddingHorizontal: 20, gap: 8, marginBottom: 16, justifyContent: 'center' },
  pill: {
    flexDirection: 'row', alignItems: 'center', gap: 5,
    paddingHorizontal: 12, paddingVertical: 8, borderRadius: 14, borderWidth: 1,
  },
  pillText: { fontSize: 13, fontFamily: Fonts.semiBold },

  // Stats card
  statsCard: {
    marginHorizontal: 20, borderRadius: 16, padding: 16,
    flexDirection: 'row', alignItems: 'center',
    borderWidth: 1, marginBottom: 12,
  },
  statBox: { flex: 1, alignItems: 'center' },
  statValue: { fontSize: 22, fontFamily: Fonts.bold, marginBottom: 2 },
  statLabel: { fontSize: 11, fontFamily: Fonts.medium },
  statDivider: { width: 1, height: 36 },

  // Progress card
  progressCard: {
    marginHorizontal: 20, borderRadius: 16, padding: 16,
    borderWidth: 1, marginBottom: 20,
  },
  progressHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 10 },
  progressTitle: { fontSize: 13, fontFamily: Fonts.semiBold },
  progressPct: { fontSize: 14, fontFamily: Fonts.bold },
  progressBg: { height: 8, borderRadius: 4, overflow: 'hidden' },
  progressFill: { height: '100%', backgroundColor: '#00FF88', borderRadius: 4 },

  // Sections
  section: { paddingHorizontal: 20, marginBottom: 8 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  sectionTitle: { fontSize: 20, fontFamily: Fonts.bold, marginBottom: 10 },
  description: { fontSize: 14, fontFamily: Fonts.regular, lineHeight: 22, marginBottom: 20 },

  // Add button
  addBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    paddingHorizontal: 14, paddingVertical: 7, borderRadius: 20,
  },
  addBtnText: { color: '#0D1317', fontSize: 13, fontFamily: Fonts.bold },

  // Tabs
  tabsBar: {
    flexDirection: 'row', marginHorizontal: 20, marginBottom: 20,
    borderBottomWidth: 1,
  },
  tabItem: { flex: 1, alignItems: 'center', paddingVertical: 12, position: 'relative' },
  tabItemActive: {},
  tabText: { fontSize: 14, fontFamily: Fonts.semiBold },
  tabIndicator: { position: 'absolute', bottom: -1, left: '15%', right: '15%', height: 2, borderRadius: 1 },

  // Workout cards
  workoutCard: {
    flexDirection: 'row', alignItems: 'center',
    borderRadius: 14, borderWidth: 1, marginBottom: 12,
    padding: 12, gap: 12, overflow: 'hidden',
  },
  dayBadge: {
    position: 'absolute', top: 0, left: 0, bottom: 0, width: 4, borderRadius: 2,
  },
  workoutThumb: { width: 72, height: 72, borderRadius: 12, overflow: 'hidden' },
  workoutThumbImg: { width: '100%', height: '100%' },
  workoutInfo: { flex: 1 },
  workoutDay: { fontSize: 11, fontFamily: Fonts.medium, marginBottom: 2 },
  workoutTitle: { fontSize: 15, fontFamily: Fonts.bold, marginBottom: 6 },
  workoutMeta: { flexDirection: 'row', gap: 10 },
  workoutMetaItem: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  workoutMetaText: { fontSize: 11, fontFamily: Fonts.regular },
  workoutActions: { gap: 6 },
  workoutActionBtn: { width: 32, height: 32, borderRadius: 10, justifyContent: 'center', alignItems: 'center' },

  // Clients tab
  clientRow: {
    flexDirection: 'row', alignItems: 'center',
    borderRadius: 12, borderWidth: 1, padding: 12, marginBottom: 10,
  },
  clientAvatar: { width: 42, height: 42, borderRadius: 21, justifyContent: 'center', alignItems: 'center' },
  clientAvatarText: { fontSize: 18, fontFamily: Fonts.bold },
  clientName: { fontSize: 15, fontFamily: Fonts.semiBold },
  clientPct: { fontSize: 14, fontFamily: Fonts.bold, marginLeft: 12, minWidth: 38, textAlign: 'right' },

  // Stats tab
  statRowItem: {
    flexDirection: 'row', alignItems: 'center',
    borderRadius: 12, borderWidth: 1, padding: 14, marginBottom: 10, gap: 12,
  },
  statRowIcon: { width: 44, height: 44, borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
  statRowLabel: { flex: 1, fontSize: 14, fontFamily: Fonts.medium },
  statRowValue: { fontSize: 17, fontFamily: Fonts.bold },

  // Bottom bar
  bottomBar: {
    position: 'absolute', bottom: 0, left: 0, right: 0,
    flexDirection: 'row', gap: 12, paddingHorizontal: 20,
    paddingVertical: 14, borderTopWidth: 1,
  },
  assignBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    paddingHorizontal: 16, paddingVertical: 13, borderRadius: 14, borderWidth: 1,
  },
  assignBtnText: { fontSize: 14, fontFamily: Fonts.semiBold },
  editBtn: {
    flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6,
    backgroundColor: '#00FF88', paddingVertical: 14, borderRadius: 14,
  },
  editBtnText: { color: '#0D1317', fontSize: 15, fontFamily: Fonts.bold },

  // Modal
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  modalContent: { borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 20, maxHeight: height * 0.8 },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  modalTitle: { fontSize: 20, fontFamily: Fonts.bold },
  modalForm: {},
  inputLabel: { fontSize: 14, fontFamily: Fonts.semiBold, marginBottom: 8, marginTop: 12 },
  textInput: { borderWidth: 1, borderRadius: 12, paddingHorizontal: 16, paddingVertical: 12, fontSize: 15, fontFamily: Fonts.regular },
  saveBtn: { marginTop: 24, paddingVertical: 16, borderRadius: 16, alignItems: 'center' },
  saveBtnText: { color: '#0D1317', fontSize: 16, fontFamily: Fonts.bold },
});
