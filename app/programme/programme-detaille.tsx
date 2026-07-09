import React, { useEffect, useState } from 'react';
import { 
  StyleSheet, 
  View, 
  Text, 
  ScrollView, 
  TouchableOpacity,
  Dimensions,
  Platform,
  ImageBackground,
  ActivityIndicator,
  Modal
} from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Colors, Fonts } from '@/constants/theme';
import { useTheme } from '@/context/theme';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { programmeSportifClientService } from '@/api-service/client-service/programmeSportifClientService';
import { ProgrammeSportifClientDetailDto } from '@/models/programmeSportifClient';
import { inscriptionsClientService } from '@/api-service/sportif/inscriptions-service/inscriptionsClientService';
import { seanceEntrainementClientService } from '@/api-service/client-service/seanceEntrainementClientService';
import { SeanceEntrainementDto } from '@/models/seanceEntrainement';
import { Alert } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

const { width, height } = Dimensions.get('window');

const MUSCLE_COVERS: Record<string, string> = {
  PECTORAUX: 'https://images.unsplash.com/photo-1571019614242-c5c5dee9f50b?q=80&w=2070&auto=format&fit=crop',
  CHEST: 'https://images.unsplash.com/photo-1571019614242-c5c5dee9f50b?q=80&w=2070&auto=format&fit=crop',
  PECS: 'https://images.unsplash.com/photo-1571019614242-c5c5dee9f50b?q=80&w=2070&auto=format&fit=crop',
  DOS: 'https://images.unsplash.com/photo-1594381898411-846e7d193883?q=80&w=2070&auto=format&fit=crop',
  BACK: 'https://images.unsplash.com/photo-1594381898411-846e7d193883?q=80&w=2070&auto=format&fit=crop',
  EPAULES: 'https://images.unsplash.com/photo-1581009146145-b5ef050c2e1e?q=80&w=2070&auto=format&fit=crop',
  SHOULDERS: 'https://images.unsplash.com/photo-1581009146145-b5ef050c2e1e?q=80&w=2070&auto=format&fit=crop',
  JAMBES: 'https://images.unsplash.com/photo-1526506190301-3ddf28a7e0ad?q=80&w=2070&auto=format&fit=crop',
  LEGS: 'https://images.unsplash.com/photo-1526506190301-3ddf28a7e0ad?q=80&w=2070&auto=format&fit=crop',
  QUADRICEPS: 'https://images.unsplash.com/photo-1526506190301-3ddf28a7e0ad?q=80&w=2070&auto=format&fit=crop',
  BRAS: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?q=80&w=2070&auto=format&fit=crop',
  ARMS: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?q=80&w=2070&auto=format&fit=crop',
  BICEPS: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?q=80&w=2070&auto=format&fit=crop',
  TRICEPS: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?q=80&w=2070&auto=format&fit=crop',
  ABDOS: 'https://images.unsplash.com/photo-1540497077202-7c8a39991618?q=80&w=2070&auto=format&fit=crop',
  ABS: 'https://images.unsplash.com/photo-1540497077202-7c8a39991618?q=80&w=2070&auto=format&fit=crop',
  FESSIERS: 'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?q=80&w=2070&auto=format&fit=crop',
  GLUTES: 'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?q=80&w=2070&auto=format&fit=crop',
};

const MOCK_SEANCES: SeanceEntrainementDto[] = [
  {
    id: 'mock-1',
    titre: 'Échauffement & Mobilité',
    jourSemaine: 1,
    description: 'Préparation articulaire et activation musculaire',
    dureeEstimeeMinutes: 20,
    exercices: [
      { id: 'mock-e1', nom: 'Jumping Jacks', muscleCible: 'FULL_BODY', exerciceName: 'Jumping Jacks', sets: 3, repetitions: 15 },
      { id: 'mock-e2', nom: 'Rotation des épaules', muscleCible: 'SHOULDERS', exerciceName: 'Shoulder Rolls', sets: 2, repetitions: 10 },
      { id: 'mock-e3', nom: 'Fentes avant', muscleCible: 'LEGS', exerciceName: 'Forward Lunges', sets: 3, repetitions: 12 },
    ],
  },
  {
    id: 'mock-2',
    titre: 'Force & Hypertrophie',
    jourSemaine: 2,
    description: 'Travail de force avec charges progressives',
    dureeEstimeeMinutes: 50,
    exercices: [
      { id: 'mock-e4', nom: 'Développé couché', muscleCible: 'CHEST', exerciceName: 'Bench Press', sets: 4, repetitions: 10 },
      { id: 'mock-e5', nom: 'Tirage horizontal', muscleCible: 'BACK', exerciceName: 'Seated Row', sets: 4, repetitions: 12 },
      { id: 'mock-e6', nom: 'Squat barre', muscleCible: 'LEGS', exerciceName: 'Barbell Squat', sets: 4, repetitions: 8 },
    ],
  },
  {
    id: 'mock-3',
    titre: 'Cardio & Conditionnement',
    jourSemaine: 3,
    description: 'Amélioration de l\'endurance cardio-respiratoire',
    dureeEstimeeMinutes: 35,
    exercices: [
      { id: 'mock-e7', nom: 'Course à pied', muscleCible: 'LEGS', exerciceName: 'Treadmill Run', sets: 1, repetitions: 1 },
      { id: 'mock-e8', nom: 'Cordes à sauter', muscleCible: 'FULL_BODY', exerciceName: 'Jump Rope', sets: 3, repetitions: 60 },
      { id: 'mock-e9', nom: 'Burpees', muscleCible: 'FULL_BODY', exerciceName: 'Burpees', sets: 3, repetitions: 15 },
    ],
  },
  {
    id: 'mock-4',
    titre: 'Haut du Corps',
    jourSemaine: 4,
    description: 'Focus sur les muscles du haut du corps',
    dureeEstimeeMinutes: 45,
    exercices: [
      { id: 'mock-e10', nom: 'Développé militaire', muscleCible: 'SHOULDERS', exerciceName: 'Overhead Press', sets: 4, repetitions: 10 },
      { id: 'mock-e11', nom: 'Curl biceps', muscleCible: 'ARMS', exerciceName: 'Bicep Curl', sets: 3, repetitions: 12 },
      { id: 'mock-e12', nom: 'Extensions triceps', muscleCible: 'ARMS', exerciceName: 'Tricep Pushdown', sets: 3, repetitions: 12 },
    ],
  },
  {
    id: 'mock-5',
    titre: 'Core & Stabilité',
    jourSemaine: 5,
    description: 'Renforcement de la sangle abdominale',
    dureeEstimeeMinutes: 30,
    exercices: [
      { id: 'mock-e13', nom: 'Crunch', muscleCible: 'ABS', exerciceName: 'Crunch', sets: 3, repetitions: 20 },
      { id: 'mock-e14', nom: 'Planche', muscleCible: 'ABS', exerciceName: 'Plank', sets: 3, repetitions: 1 },
      { id: 'mock-e15', nom: 'Russian Twist', muscleCible: 'ABS', exerciceName: 'Russian Twist', sets: 3, repetitions: 15 },
    ],
  },
];

function getCoverFromMuscle(muscleCible?: string): string {
  if (!muscleCible) return 'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?q=80&w=2070&auto=format&fit=crop';
  const key = muscleCible.toUpperCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  for (const [muscle, url] of Object.entries(MUSCLE_COVERS)) {
    if (key.includes(muscle)) return url;
  }
  return 'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?q=80&w=2070&auto=format&fit=crop';
}

export default function ProgrammeDetailleScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const { colors } = useTheme();
  const styles = makeStyles(colors);

  const [program, setProgram] = useState<ProgrammeSportifClientDetailDto | null>(null);
  const [seances, setSeances] = useState<SeanceEntrainementDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [enrolling, setEnrolling] = useState(false);
  const [enrollModalVisible, setEnrollModalVisible] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  
  const DAYS = ['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY', 'SUNDAY'];
  const DAY_LABELS = { MONDAY: 'LUN', TUESDAY: 'MAR', WEDNESDAY: 'MER', THURSDAY: 'JEU', FRIDAY: 'VEN', SATURDAY: 'SAM', SUNDAY: 'DIM' };
  
  const [planning, setPlanning] = useState<Record<string, { jourSemaine: string; heurePrevue: Date }>>({});
  const [showTimePicker, setShowTimePicker] = useState<{ visible: boolean, seanceId: string | null }>({ visible: false, seanceId: null });

  const toggleSave = async () => {
    try {
      if (isSaved) {
        await AsyncStorage.removeItem(`saved_program_${program?.id}`);
        setIsSaved(false);
      } else {
        await AsyncStorage.setItem(`saved_program_${program?.id}`, 'true');
        setIsSaved(true);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleEnroll = async () => {
    if (!program) return;
    if (!seances || seances.length === 0) {
      Alert.alert("Information", "Ce programme ne contient aucune séance d'entraînement pour le moment. Inscription impossible.");
      return;
    }
    if (program.modePlanification === 'DATES_FLEXIBLES') {
      const initialPlanning: Record<string, { jourSemaine: string; heurePrevue: Date }> = {};
      seances.forEach(s => {
        initialPlanning[s.id] = { jourSemaine: 'MONDAY', heurePrevue: new Date(new Date().setHours(9, 0, 0, 0)) };
      });
      setPlanning(initialPlanning);
      setEnrollModalVisible(true);
      return;
    }
    submitEnrollment();
  };

  const submitEnrollment = async () => {
    if (!program) return;
    try {
      setEnrolling(true);
      let payload: any = { messageClient: 'Je souhaite rejoindre ce programme.' };
      
      if (program.modePlanification === 'DATES_FLEXIBLES') {
        const propositions = seances.map(s => {
          const plan = planning[s.id];
          if (!plan) throw new Error("Veuillez remplir toutes les informations de planification.");
          return {
            seanceEntrainementId: s.id,
            jourSemaine: plan.jourSemaine,
            heurePrevue: `${plan.heurePrevue.getHours().toString().padStart(2, '0')}:${plan.heurePrevue.getMinutes().toString().padStart(2, '0')}:00`,
          };
        });
        payload.propositions = propositions;
      }

      await inscriptionsClientService.demanderInscription(String(program.id), payload);
      Alert.alert('Succès', 'Votre demande d\'inscription a été envoyée au coach !');
      setEnrollModalVisible(false);
    } catch (err: any) {
      Alert.alert('Erreur', err.serverMessage || err.message || 'Impossible de s\'inscrire.');
    } finally {
      setEnrolling(false);
    }
  };

  useEffect(() => {
    const loadProgram = async () => {
      if (params.id) {
        try {
          let data: any = null;
          try {
            data = await programmeSportifClientService.getProgrammeById(params.id as string);
          } catch (e) {
            console.warn("Failed to fetch program:", e);
          }
          if (data) setProgram(data);

          let seancesData: any[] = [];
          try {
            seancesData = await seanceEntrainementClientService.getSeancesByProgramme(params.id as string);
          } catch (e) {
            console.warn("Failed to fetch seances:", e);
          }
          
          const finalSeances = (seancesData && seancesData.length > 0)
            ? seancesData
            : (data?.seances && data.seances.length > 0)
            ? data.seances
            : MOCK_SEANCES;
          setSeances(finalSeances);
          
          if (data) {
            const savedStr = await AsyncStorage.getItem(`saved_program_${data.id}`);
            if (savedStr === 'true') {
              setIsSaved(true);
            }
          }
        } catch (error) {
          console.error("Failed to load program details:", error);
        } finally {
          setLoading(false);
        }
      } else {
        setLoading(false);
      }
    };
    loadProgram();
  }, [params.id]);

  if (loading) {
    return (
      <View style={[styles.root, { justifyContent: 'center', alignItems: 'center' }]}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  if (!program) {
    return (
      <View style={[styles.root, { justifyContent: 'center', alignItems: 'center' }]}>
        <Text style={{ color: colors.text }}>Programme introuvable</Text>
        <TouchableOpacity onPress={() => router.back()} style={{ marginTop: 20 }}>
          <Text style={{ color: colors.primary }}>Retour</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const premierMuscle = program.seances?.[0]?.exercices?.[0]?.muscleCible;
  const imageUrl = getCoverFromMuscle(premierMuscle);

  return (
    <View style={styles.root}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        
        {/* Header Image Section */}
        <Animated.View entering={FadeInDown.delay(50).duration(300)}>
          <ImageBackground 
            source={{ uri: imageUrl }} 
            style={styles.headerImage}
            resizeMode="cover"
          >
            <View style={styles.headerOverlay}>
              {/* Top Navigation Row */}
              <SafeAreaView edges={['top']}>
                <View style={styles.navRow}>
                  <TouchableOpacity onPress={() => router.back()} style={styles.iconButton}>
                    <Ionicons name="arrow-back" size={24} color={colors.background} />
                  </TouchableOpacity>
                  <View style={styles.navRight}>
                    <TouchableOpacity style={styles.iconButton}>
                      <Ionicons name="arrow-redo-outline" size={24} color={colors.background} />
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.iconButton} onPress={toggleSave}>
                      <Ionicons name={isSaved ? "bookmark" : "bookmark-outline"} size={24} color={colors.background} />
                    </TouchableOpacity>
                  </View>
                </View>
              </SafeAreaView>

              {/* Cutoff Title */}
              <Text style={styles.cutoffTitle} numberOfLines={1}>{program.title}</Text>

              {/* Red Banner */}
              <View style={styles.redBanner}>
                <Text style={styles.redBannerText}>{program.prix === 0 ? 'Gratuit' : program.prix != null ? `${program.prix}€` : `${program.durationWeeks} Semaines`}</Text>
              </View>
            </View>
          </ImageBackground>
        </Animated.View>

        {/* Content Container (Bottom Sheet Style) */}
        <View style={styles.contentContainer}>
          
          {/* Header Info */}
          <Animated.Text entering={FadeInDown.delay(100).duration(300)} style={styles.title}>{program.title}</Animated.Text>
          <Animated.Text entering={FadeInDown.delay(120).duration(300)} style={styles.subtitle}>
            {program.level} · {program.goal}{'\n'}
            {program.frequencyPerWeek} jours/semaine · {program.durationWeeks} Semaines
            {program.prix != null ? ` · ${program.prix === 0 ? 'Gratuit' : program.prix + '€'}` : ''}
            {program.modePlanification ? `\nPlanification: ${program.modePlanification === 'DATES_FIXES' ? 'Dates Fixes' : 'Flexible'}` : ''}
          </Animated.Text>
          
          <Animated.View entering={FadeInDown.delay(140).duration(300)} style={styles.smallStatsRow}>
            <Ionicons name="star" size={14} color="#FFA000" />
            <Text style={styles.smallStatsText}>{program.rating != null ? program.rating.toFixed(2) : 'N/A'} · {program.reviewsCount || 0} avis</Text>
          </Animated.View>

          {/* Large Stats Block */}
          <Animated.View entering={FadeInDown.delay(160).duration(300)} style={styles.largeStatsBlock}>
            <View style={styles.statsColumn}>
              <Text style={styles.statsValue}>{program.rating != null ? program.rating.toFixed(2) : 'N/A'}</Text>
              <View style={styles.starsRow}>
                <Ionicons name="star" size={12} color="#FFA000" />
                <Ionicons name="star" size={12} color="#FFA000" />
                <Ionicons name="star" size={12} color="#FFA000" />
                <Ionicons name="star" size={12} color="#FFA000" />
                <Ionicons name="star-half" size={12} color="#FFA000" />
              </View>
            </View>

            <View style={styles.statsDivider} />

            <View style={styles.statsColumnCenter}>
              <MaterialCommunityIcons name="crown" size={40} color="#FFD700" style={styles.wreathBg} />
              <Text style={styles.popularText}>Programme{'\n'}Populaire</Text>
            </View>

            <View style={styles.statsDivider} />

            <View style={styles.statsColumn}>
              <Text style={styles.statsValue}>{program.reviewsCount || 0}</Text>
              <Text style={styles.statsLabel}>Avis</Text>
            </View>

            <View style={styles.statsDivider} />

            <View style={styles.statsColumn}>
              <Text style={styles.statsValue}>{program.activeClients || 0}</Text>
              <Text style={styles.statsLabel}>Participants</Text>
            </View>
          </Animated.View>

          {/* Author Block */}
          <Animated.View entering={FadeInDown.delay(180).duration(300)} style={styles.authorBlock}>
            <Image 
              source={{ uri: 'https://ui-avatars.com/api/?name=' + (program.coachFirstName || 'Coach') + '&background=random' }} 
              style={styles.authorAvatar} 
              contentFit="cover"
            />
            <View>
              <Text style={styles.authorBrand}>COACH</Text>
              <Text style={styles.authorName}>{program.coachFirstName ? `${program.coachFirstName} ${program.coachLastName}` : 'Notre Coach'}</Text>
            </View>
          </Animated.View>

          {/* Description */}
          <Animated.Text entering={FadeInDown.delay(200).duration(300)} style={styles.description}>
            {program.descriptionDetaillee || program.description || "Aucune description fournie pour ce programme."}
          </Animated.Text>

          {/* Workouts in program Section */}
          <Animated.Text entering={FadeInDown.delay(220).duration(300)} style={styles.sectionTitle}>Séances d'entraînement ({seances.length || 0})</Animated.Text>
          
          <View style={styles.timelineList}>
            {seances && seances.length > 0 ? seances.map((seance, index) => (
              <Animated.View 
                key={seance.id || String(index)} 
                entering={FadeInDown.delay(250 + index * 50).duration(300)}
              >
                <TouchableOpacity 
                  style={styles.timelineItem}
                  activeOpacity={0.8}
                  onPress={() => router.push({ pathname: '/workout/workout-detaille', params: { id: seance.id, programmeId: program.id } })}
                >
                  
                  {/* Timeline Line */}
                  {index !== seances.length - 1 && (
                    <View style={styles.timelineLine} />
                  )}

                  {/* Workout Image / Node */}
                  <View style={styles.workoutImageContainer}>
                    <Image 
                      source={{ uri: getCoverFromMuscle(seance.exercices?.[0]?.muscleCible) }} 
                      style={styles.workoutImage}
                      contentFit="cover"
                    />
                    {/* Dark overlay for image */}
                    <View style={styles.workoutImageOverlay} />
                    <View style={styles.workoutBadge}>
                      <Text style={styles.workoutBadgeText}>Jour {seance.jourSemaine || index + 1}</Text>
                    </View>
                  </View>

                  {/* Workout Info */}
                  <View style={styles.workoutInfo}>
                    <Text style={styles.workoutTitle}>{seance.titre}</Text>
                    <Text style={styles.workoutSubtitle}>{seance.exercices?.length || 0} Exercices • {seance.dureeEstimeeMinutes || 45} min</Text>

                    {seance.description ? (
                      <Text style={[styles.workoutDesc, { color: colors.textSecondary, marginTop: 4, fontSize: 13 }]} numberOfLines={2}>
                        {seance.description}
                      </Text>
                    ) : null}

                    {/* Exercices list preview */}
                    {seance.exercices && seance.exercices.length > 0 && (
                      <View style={styles.exercicesPreviewList}>
                        {seance.exercices.slice(0, 4).map((ex, idx) => (
                          <View key={ex.id || idx} style={styles.exercicePreviewChip}>
                            <MaterialCommunityIcons name="dumbbell" size={12} color={colors.primary} />
                            <Text style={[styles.exercicePreviewText, { color: colors.text }]} numberOfLines={1}>
                              {ex.nom || ex.exerciceName || 'Exercice'} {ex.sets ? `(${ex.sets}x${ex.repetitions || 10})` : ''}
                            </Text>
                          </View>
                        ))}
                        {seance.exercices.length > 4 && (
                          <Text style={{ color: colors.primary, fontSize: 11, fontFamily: Fonts.medium, marginTop: 4 }}>
                            +{seance.exercices.length - 4} autres exercices...
                          </Text>
                        )}
                      </View>
                    )}
                  </View>
                </TouchableOpacity>
              </Animated.View>
            )) : (
              <Text style={{ color: colors.textMuted, paddingLeft: 10 }}>Aucune séance prévue pour ce programme.</Text>
            )}
          </View>
        </View>
      </ScrollView>

      {/* Bottom Fixed Bar */}
      <Animated.View entering={FadeInDown.delay(300).duration(300)} style={{ position: 'absolute', bottom: 0, left: 0, right: 0 }}>
        <SafeAreaView edges={['bottom']} style={styles.bottomBar}>
          <TouchableOpacity style={styles.downloadButton} onPress={handleEnroll} disabled={enrolling}>
            {enrolling ? (
              <ActivityIndicator color={colors.background} size="small" />
            ) : (
              <>
                <MaterialCommunityIcons name="flag-checkered" size={20} color={colors.background} />
                <Text style={styles.downloadText}>
                  S'inscrire {program.prix != null && `(${program.prix === 0 ? 'Gratuit' : program.prix + '€'})`}
                </Text>
              </>
            )}
          </TouchableOpacity>
          
          <TouchableOpacity style={styles.routinesButton}>
            <MaterialCommunityIcons name="dumbbell" size={20} color={colors.text} />
            <Text style={styles.routinesText}>Routines</Text>
          </TouchableOpacity>
        </SafeAreaView>
      </Animated.View>

      {/* Flexible Enrollment Modal */}
      <Modal
        visible={enrollModalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setEnrollModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: colors.backgroundSecondary }]}>
            <Text style={[styles.modalTitle, { color: colors.text }]}>Planifier vos séances</Text>
            <Text style={[styles.modalSubtitle, { color: colors.textMuted }]}>
              Choisissez un jour de la semaine et une heure pour chaque séance de ce programme flexible.
            </Text>
            
            <ScrollView style={styles.modalScroll} showsVerticalScrollIndicator={false}>
              {seances.map((s, index) => (
                <View key={s.id} style={styles.planningCard}>
                  <Text style={[styles.planningTitle, { color: colors.text }]}>
                    {s.titre} (Jour {s.jourSemaine || index + 1})
                  </Text>
                  
                  <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.daysScroll}>
                    {DAYS.map(day => {
                      const isSelected = planning[s.id]?.jourSemaine === day;
                      return (
                        <TouchableOpacity 
                          key={day}
                          style={[styles.dayButton, isSelected ? { backgroundColor: colors.primary } : { backgroundColor: colors.card, borderColor: colors.border, borderWidth: 1 }]}
                          onPress={() => setPlanning(prev => ({ ...prev, [s.id]: { ...prev[s.id], jourSemaine: day } }))}
                        >
                          <Text style={[styles.dayButtonText, isSelected ? { color: '#000' } : { color: colors.textMuted }]}>
                            {DAY_LABELS[day as keyof typeof DAY_LABELS]}
                          </Text>
                        </TouchableOpacity>
                      )
                    })}
                  </ScrollView>

                  <View style={styles.timeRow}>
                    <Text style={[styles.planningLabel, { color: colors.textMuted }]}>Heure de début :</Text>
                    <TouchableOpacity 
                      style={[styles.timeButton, { borderColor: colors.border }]}
                      onPress={() => setShowTimePicker({ visible: true, seanceId: s.id })}
                    >
                      <Text style={{ color: colors.text, fontFamily: Fonts.bold }}>
                        {planning[s.id]?.heurePrevue 
                          ? planning[s.id].heurePrevue.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) 
                          : '09:00'}
                      </Text>
                    </TouchableOpacity>
                  </View>
                </View>
              ))}
            </ScrollView>

            <View style={styles.modalActions}>
              <TouchableOpacity style={styles.modalCancelBtn} onPress={() => setEnrollModalVisible(false)}>
                <Text style={[styles.modalCancelText, { color: colors.text }]}>Annuler</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.modalConfirmBtn} onPress={submitEnrollment} disabled={enrolling}>
                {enrolling ? <ActivityIndicator color="#000" /> : <Text style={styles.modalConfirmText}>Confirmer</Text>}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {showTimePicker.visible && showTimePicker.seanceId && (
        <DateTimePicker
          value={planning[showTimePicker.seanceId]?.heurePrevue || new Date(new Date().setHours(9, 0, 0, 0))}
          mode="time"
          display="default"
          onChange={(event, date) => {
            setShowTimePicker({ visible: false, seanceId: null });
            if (event.type === 'set' && date && showTimePicker.seanceId) {
              setPlanning(prev => ({ ...prev, [showTimePicker.seanceId!]: { ...prev[showTimePicker.seanceId!], heurePrevue: date } }));
            }
          }}
        />
      )}
    </View>
  );
}

function makeStyles(colors: ReturnType<typeof useTheme>['colors']) {
  return StyleSheet.create({
    root: {
      flex: 1,
      backgroundColor: colors.background,
    },
    scrollContent: {
      paddingBottom: 100, // Space for bottom bar
    },
    headerImage: {
      width: width,
      height: height * 0.45,
    },
    headerOverlay: {
      flex: 1,
      backgroundColor: 'rgba(0,0,0,0.3)',
    },
    navRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      paddingHorizontal: 20,
      paddingTop: 10,
    },
    navRight: {
      flexDirection: 'row',
      gap: 15,
    },
    iconButton: {
      width: 40,
      height: 40,
      borderRadius: 20,
      backgroundColor: colors.text,
      justifyContent: 'center',
      alignItems: 'center',
    },
    cutoffTitle: {
      position: 'absolute',
      top: height * 0.15,
      left: -10,
      fontSize: 70,
      fontFamily: Fonts.bold,
      color: '#FFFFFF', // keep white on image
      opacity: 0.9,
      letterSpacing: -2,
    },
    redBanner: {
      position: 'absolute',
      top: height * 0.28,
      alignSelf: 'center',
      backgroundColor: colors.primary,
      paddingVertical: 12,
      paddingHorizontal: 35,
      borderRadius: 12,
      shadowColor: colors.primary,
      shadowOffset: { width: 0, height: 6 },
      shadowOpacity: 0.4,
      shadowRadius: 10,
      elevation: 6,
    },
    redBannerText: {
      color: colors.background,
      fontFamily: Fonts.bold,
      fontSize: 24,
      textTransform: 'uppercase',
      letterSpacing: 2,
    },
    contentContainer: {
      backgroundColor: colors.background,
      marginTop: -30,
      borderTopLeftRadius: 30,
      borderTopRightRadius: 30,
      paddingHorizontal: 20,
      paddingTop: 30,
    },
    title: {
      fontSize: 24,
      fontFamily: Fonts.bold,
      color: colors.text,
      textAlign: 'center',
      marginBottom: 10,
    },
    subtitle: {
      fontSize: 14,
      fontFamily: Fonts.regular,
      color: colors.textMuted,
      textAlign: 'center',
      lineHeight: 20,
      marginBottom: 15,
    },
    smallStatsRow: {
      flexDirection: 'row',
      justifyContent: 'center',
      alignItems: 'center',
      gap: 5,
      marginBottom: 30,
    },
    smallStatsText: {
      color: colors.text,
      fontFamily: Fonts.regular,
      fontSize: 14,
    },
    largeStatsBlock: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingVertical: 20,
      borderTopWidth: 1,
      borderBottomWidth: 1,
      borderColor: colors.border,
      marginBottom: 25,
    },
    statsColumn: {
      alignItems: 'center',
      flex: 1,
    },
    statsColumnCenter: {
      alignItems: 'center',
      flex: 1.5,
      position: 'relative',
      justifyContent: 'center',
    },
    statsValue: {
      color: colors.text,
      fontSize: 22,
      fontFamily: Fonts.bold,
      marginBottom: 5,
    },
    starsRow: {
      flexDirection: 'row',
      gap: 2,
    },
    statsLabel: {
      color: colors.textMuted,
      fontSize: 12,
      fontFamily: Fonts.regular,
    },
    popularText: {
      color: colors.text,
      fontSize: 14,
      fontFamily: Fonts.bold,
      textAlign: 'center',
      position: 'absolute',
    },
    wreathBg: {
      opacity: 0.3,
    },
    statsDivider: {
      width: 1,
      height: 40,
      backgroundColor: colors.border,
    },
    authorBlock: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 15,
      paddingVertical: 15,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
      marginBottom: 20,
    },
    authorAvatar: {
      width: 44,
      height: 44,
      borderRadius: 22,
      backgroundColor: colors.card,
    },
    authorBrand: {
      color: colors.primary,
      fontFamily: Fonts.bold,
      fontSize: 12,
      letterSpacing: 1.5,
    },
    authorName: {
      color: colors.text,
      fontFamily: Fonts.bold,
      fontSize: 16,
    },
    description: {
      color: colors.textMuted,
      fontFamily: Fonts.regular,
      fontSize: 15,
      lineHeight: 24,
    },
    descriptionEllipsis: {
      color: colors.textMuted,
      fontSize: 15,
      marginTop: -5,
      marginBottom: 15,
    },
    viewMoreButton: {
      backgroundColor: colors.card,
      paddingVertical: 15,
      borderRadius: 25,
      alignItems: 'center',
      marginBottom: 40,
    },
    viewMoreText: {
      color: colors.primary,
      fontFamily: Fonts.semiBold,
      fontSize: 14,
    },
    sectionTitle: {
      color: colors.text,
      fontFamily: Fonts.bold,
      fontSize: 22,
      marginBottom: 25,
    },
    timelineList: {
      paddingLeft: 10,
    },
    timelineItem: {
      flexDirection: 'row',
      marginBottom: 30,
      position: 'relative',
    },
    timelineLine: {
      position: 'absolute',
      left: 39,
      top: 80,
      bottom: -30,
      width: 2,
      backgroundColor: colors.border,
    },
    workoutImageContainer: {
      width: 80,
      height: 80,
      borderRadius: 16,
      overflow: 'hidden',
      position: 'relative',
      justifyContent: 'center',
      alignItems: 'center',
    },
    workoutImage: {
      width: '100%',
      height: '100%',
    },
    workoutImageOverlay: {
      ...StyleSheet.absoluteFillObject,
      backgroundColor: 'rgba(0,0,0,0.5)',
    },
    workoutBadge: {
      backgroundColor: colors.primary,
      paddingHorizontal: 8,
      paddingVertical: 2,
      position: 'absolute',
    },
    workoutBadgeText: {
      color: colors.primaryText,
      fontSize: 10,
      fontFamily: Fonts.bold,
    },
    workoutInfo: {
      flex: 1,
      marginLeft: 20,
      justifyContent: 'center',
    },
    workoutTitle: {
      color: colors.text,
      fontFamily: Fonts.bold,
      fontSize: 18,
      marginBottom: 5,
    },
    workoutSubtitle: {
      color: colors.textMuted,
      fontFamily: Fonts.regular,
      fontSize: 14,
    },
    workoutDesc: {
      fontFamily: Fonts.regular,
      lineHeight: 18,
    },
    exercicesPreviewList: {
      marginTop: 8,
      gap: 5,
    },
    exercicePreviewChip: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      backgroundColor: colors.backgroundSecondary,
      paddingHorizontal: 8,
      paddingVertical: 4,
      borderRadius: 8,
      borderWidth: 1,
      borderColor: colors.border,
      alignSelf: 'flex-start',
    },
    exercicePreviewText: {
      fontSize: 12,
      fontFamily: Fonts.medium,
    },
    bottomBar: {
      backgroundColor: colors.background,
      flexDirection: 'row',
      paddingHorizontal: 20,
      paddingTop: 15,
      paddingBottom: Platform.OS === 'ios' ? 30 : 20,
      gap: 15,
      borderTopWidth: 1,
      borderTopColor: colors.border,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: -5 },
      shadowOpacity: 0.1,
      shadowRadius: 10,
      elevation: 10,
    },
    downloadButton: {
      flex: 1.5,
      backgroundColor: colors.primary,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: 16,
      borderRadius: 16,
      gap: 8,
      shadowColor: colors.primary,
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.3,
      shadowRadius: 8,
      elevation: 4,
    },
    downloadText: {
      color: colors.background,
      fontFamily: Fonts.bold,
      fontSize: 16,
    },
    routinesButton: {
      flex: 1,
      backgroundColor: colors.backgroundSecondary,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: 16,
      borderRadius: 16,
      gap: 8,
      borderWidth: 1,
      borderColor: colors.border,
    },
    routinesText: {
      color: colors.text,
      fontFamily: Fonts.bold,
      fontSize: 16,
    },
    modalOverlay: {
      flex: 1,
      backgroundColor: 'rgba(0,0,0,0.5)',
      justifyContent: 'flex-end',
    },
    modalContent: {
      borderTopLeftRadius: 30,
      borderTopRightRadius: 30,
      padding: 25,
      maxHeight: height * 0.8,
    },
    modalTitle: {
      fontSize: 22,
      fontFamily: Fonts.bold,
      marginBottom: 10,
    },
    modalSubtitle: {
      fontSize: 14,
      fontFamily: Fonts.regular,
      marginBottom: 20,
    },
    modalScroll: {
      marginBottom: 20,
    },
    planningCard: {
      backgroundColor: 'rgba(0,0,0,0.15)',
      borderRadius: 16,
      padding: 15,
      marginBottom: 15,
    },
    planningTitle: {
      fontFamily: Fonts.bold,
      fontSize: 16,
      marginBottom: 15,
    },
    planningLabel: {
      fontFamily: Fonts.regular,
      fontSize: 14,
    },
    daysScroll: {
      flexDirection: 'row',
      marginBottom: 15,
    },
    dayButton: {
      paddingHorizontal: 12,
      paddingVertical: 8,
      borderRadius: 20,
      marginRight: 8,
    },
    dayButtonText: {
      fontFamily: Fonts.bold,
      fontSize: 12,
    },
    timeRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
    },
    timeButton: {
      paddingHorizontal: 15,
      paddingVertical: 8,
      borderWidth: 1,
      borderRadius: 10,
      minWidth: 90,
      alignItems: 'center',
    },
    modalActions: {
      flexDirection: 'row',
      gap: 15,
    },
    modalCancelBtn: {
      flex: 1,
      paddingVertical: 15,
      borderRadius: 30,
      borderWidth: 1,
      borderColor: colors.border,
      alignItems: 'center',
    },
    modalConfirmBtn: {
      flex: 1,
      paddingVertical: 15,
      borderRadius: 30,
      backgroundColor: '#00FF88',
      alignItems: 'center',
    },
    modalCancelText: {
      fontFamily: Fonts.bold,
      fontSize: 16,
    },
    modalConfirmText: {
      fontFamily: Fonts.bold,
      fontSize: 16,
      color: '#000',
    },
  });
}
