import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ActivityIndicator, ScrollView, ImageBackground, Modal, TextInput, FlatList } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useTheme } from '@/context/theme';
import { Fonts } from '@/constants/theme';
import { seanceEntrainementCoachService } from '@/api-service/coach-service/seanceEntrainementCoachService';
import { exerciceReferenceCoachService } from '@/api-service/coach-service/exerciceReferenceCoachService';
import { SeanceEntrainementDto } from '@/models/seanceEntrainement';
import ReAnimated, { FadeInDown } from 'react-native-reanimated';

export default function SeanceDetailScreen() {
  const { id, seanceData, isClientSession } = useLocalSearchParams();
  const router = useRouter();
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  
  const [seance, setSeance] = useState<SeanceEntrainementDto | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const goToAddExercice = () => {
    if (seance) {
      router.push({
        pathname: '/programme/add-exercice',
        params: { seanceId: seance.id, seanceData: JSON.stringify(seance), isClientSession: String(isClientSession || '') }
      });
    }
  };

  useEffect(() => {
    console.log("SeanceDetailScreen params: ", { id, seanceData: seanceData ? 'present' : 'missing', isClientSession });
    if (id) {
      loadSeance();
    } else if (seanceData) {
      try {
        const parsed = JSON.parse(String(seanceData));
        if (isClientSession === 'true') {
          setSeance({
            id: parsed.id,
            titre: parsed.seanceTitre || 'Séance client',
            description: parsed.remarqueCoach || parsed.seanceDescription || '',
            dureeEstimeeMinutes: parsed.seanceDureeMinutes || 0,
            exercices: parsed.exercices || [],
            jourSemaine: parsed.jourSemaine ? (['MONDAY','TUESDAY','WEDNESDAY','THURSDAY','FRIDAY','SATURDAY','SUNDAY'].indexOf(parsed.jourSemaine) + 1) : 1
          });
        } else {
          setSeance(parsed);
        }
        setLoading(false);
      } catch (e) {
        setLoading(false);
        setErrorMsg("Erreur lors de la lecture des données.");
      }
    } else {
      setLoading(false);
      setErrorMsg("Aucun ID de séance fourni.");
    }
  }, [id, seanceData, isClientSession]);

  const loadSeance = async () => {
    try {
      setLoading(true);
      setErrorMsg(null);
      let data: any;
      if (isClientSession === 'true') {
        const clientSeance = await seanceEntrainementCoachService.getSeancePlanifieeById(String(id));
        data = {
          id: clientSeance.id,
          titre: clientSeance.seanceTitre || 'Séance client',
          description: clientSeance.remarqueCoach || clientSeance.seanceDescription || '',
          dureeEstimeeMinutes: clientSeance.seanceDureeMinutes || 0,
          exercices: clientSeance.exercices || [],
          jourSemaine: clientSeance.jourSemaine ? (['MONDAY','TUESDAY','WEDNESDAY','THURSDAY','FRIDAY','SATURDAY','SUNDAY'].indexOf(clientSeance.jourSemaine) + 1) : 1
        };
      } else {
        data = await seanceEntrainementCoachService.getSeance(String(id));
      }
      console.log("Seance loaded successfully: ", data);
      setSeance(data);
    } catch (error: any) {
      console.error('Erreur lors du chargement de la séance', error);
      setErrorMsg(error?.response?.data?.message || error.message || "Erreur lors du chargement.");
      // Fallback in case of backend failure and data was passed
      if (seanceData) {
        try {
          const parsed = JSON.parse(String(seanceData));
          if (isClientSession === 'true') {
            setSeance({
              id: parsed.id,
              titre: parsed.seanceTitre || 'Séance client',
              description: parsed.remarqueCoach || parsed.seanceDescription || '',
              dureeEstimeeMinutes: parsed.seanceDureeMinutes || 0,
              exercices: parsed.exercices || [],
              jourSemaine: parsed.jourSemaine ? (['MONDAY','TUESDAY','WEDNESDAY','THURSDAY','FRIDAY','SATURDAY','SUNDAY'].indexOf(parsed.jourSemaine) + 1) : 1
            });
          } else {
            setSeance(parsed);
          }
        } catch(e) {}
      }
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteExercice = async (exId: string, e: any) => {
    e.stopPropagation();
    try {
      setLoading(true);
      await exerciceReferenceCoachService.delete(exId);
      await loadSeance();
    } catch (error) {
      console.error("Erreur suppression exercice", error);
      alert("Impossible de supprimer cet exercice.");
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <View style={[styles.centerState, { backgroundColor: colors.background }]}>
        <ActivityIndicator color={colors.primary} size="large" />
        <Text style={[styles.centerStateText, { color: colors.textMuted, marginTop: 12 }]}>Chargement des détails...</Text>
      </View>
    );
  }

  if (!seance) {
    return (
      <View style={[styles.centerState, { backgroundColor: colors.background }]}>
        <MaterialCommunityIcons name="clipboard-alert-outline" size={48} color={colors.textMuted} />
        <Text style={[styles.centerStateText, { color: colors.textMuted, marginTop: 12, textAlign: 'center' }]}>
          {errorMsg || 'Séance introuvable.'}
        </Text>
        <TouchableOpacity style={[styles.retryBtn, { backgroundColor: colors.primary }]} onPress={() => router.back()}>
          <Text style={styles.retryText}>Retour</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const days = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi', 'Dimanche'];
  const dayName = seance.jourSemaine ? days[seance.jourSemaine - 1] : 'Non défini';

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 100 }}>
        
        {/* Header Section */}
        <View style={styles.headerContainer}>
          <ImageBackground 
            source={{ uri: 'https://images.unsplash.com/photo-1581009146145-b5ef050c2e1e?q=80&w=1000&auto=format&fit=crop' }} 
            style={styles.headerImage}
          >
            <View style={styles.overlay} />
            <SafeAreaView edges={['top']} style={styles.navBar}>
              <TouchableOpacity onPress={() => router.back()} style={styles.iconBtn}>
                <Ionicons name="arrow-back" size={24} color="#fff" />
              </TouchableOpacity>
              <TouchableOpacity style={styles.iconBtn}>
                <MaterialCommunityIcons name="dots-vertical" size={24} color="#fff" />
              </TouchableOpacity>
            </SafeAreaView>

            <View style={styles.headerContent}>
              <View style={[styles.badge, { backgroundColor: colors.primary + '30' }]}>
                <Text style={[styles.badgeText, { color: colors.primary }]}>{dayName}</Text>
              </View>
              <Text style={styles.headerTitle}>{seance.titre}</Text>
              
              <View style={styles.metaRow}>
                <View style={styles.metaItem}>
                  <MaterialCommunityIcons name="clock-outline" size={16} color="#E0E0E0" />
                  <Text style={styles.metaText}>{seance.dureeEstimeeMinutes || '-'} min</Text>
                </View>
                <View style={styles.metaItem}>
                  <MaterialCommunityIcons name="dumbbell" size={16} color="#E0E0E0" />
                  <Text style={styles.metaText}>{seance.exercices?.length || 0} exercices</Text>
                </View>
              </View>
            </View>
          </ImageBackground>
        </View>

        {/* Content Section */}
        <View style={styles.bodyContent}>
          {seance.description ? (
            <ReAnimated.View entering={FadeInDown.delay(100).duration(400)} style={styles.section}>
              <Text style={[styles.sectionTitle, { color: colors.text }]}>Objectif & Description</Text>
              <View style={[styles.descCard, { backgroundColor: colors.backgroundSecondary, borderColor: colors.border }]}>
                <Text style={[styles.description, { color: colors.textSecondary }]}>{seance.description}</Text>
              </View>
            </ReAnimated.View>
          ) : null}

          <ReAnimated.View entering={FadeInDown.delay(150).duration(400)} style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={[styles.sectionTitle, { color: colors.text, marginBottom: 0 }]}>Exercices</Text>
              <TouchableOpacity style={[styles.addBtn, { backgroundColor: colors.primary }]} onPress={goToAddExercice}>
                <MaterialCommunityIcons name="plus" size={16} color="#0D1317" />
                <Text style={styles.addBtnText}>Ajouter</Text>
              </TouchableOpacity>
            </View>

            {(!seance.exercices || seance.exercices.length === 0) ? (
              <View style={[styles.emptyCard, { backgroundColor: colors.backgroundSecondary, borderColor: colors.border }]}>
                <MaterialCommunityIcons name="weight-lifter" size={40} color={colors.textMuted} style={{ opacity: 0.5 }} />
                <Text style={[styles.emptyTitle, { color: colors.text }]}>Aucun exercice</Text>
                <Text style={[styles.emptyText, { color: colors.textMuted }]}>Commencez à ajouter des exercices pour construire cette séance.</Text>
                <TouchableOpacity style={[styles.addExerciceBtn, { borderColor: colors.primary }]} onPress={goToAddExercice}>
                  <Text style={[styles.addExerciceBtnText, { color: colors.primary }]}>Ajouter le premier exercice</Text>
                </TouchableOpacity>
              </View>
            ) : (
              seance.exercices.map((ex, index) => (
                <TouchableOpacity 
                  key={ex.id || index} 
                  style={[styles.exerciseCard, { backgroundColor: colors.backgroundSecondary, borderColor: colors.border }]}
                  onPress={() => router.push({ pathname: '/programme/exercice-reference/[id]', params: { id: ex.id } })}
                >
                  <View style={styles.exerciseNumber}>
                    <Text style={{ color: colors.text, fontFamily: Fonts.bold }}>{index + 1}</Text>
                  </View>
                  <View style={styles.exerciseInfo}>
                    <Text style={[styles.exerciseName, { color: colors.text }]}>{ex.nom}</Text>
                    <Text style={[styles.exerciseMuscle, { color: colors.textMuted }]}>{ex.muscleCible}</Text>
                  </View>
                  <View style={[styles.exerciseAction, { flexDirection: 'row', alignItems: 'center', gap: 4 }]}>
                    <TouchableOpacity onPress={(e) => handleDeleteExercice(ex.id, e)} style={{ padding: 6 }}>
                      <MaterialCommunityIcons name="trash-can-outline" size={20} color="#FF5252" />
                    </TouchableOpacity>
                    <MaterialCommunityIcons name="chevron-right" size={24} color={colors.textMuted} />
                  </View>
                </TouchableOpacity>
              ))
            )}
          </ReAnimated.View>
        </View>
      </ScrollView>

      {/* Start Session Action */}
      <View style={[styles.bottomBar, { backgroundColor: colors.background, borderTopColor: colors.border, paddingBottom: insets.bottom > 0 ? insets.bottom + 10 : 20 }]}>
        <TouchableOpacity style={[styles.startBtn, { backgroundColor: colors.primary }]}>
          <MaterialCommunityIcons name="play-circle-outline" size={24} color="#0D1317" />
          <Text style={styles.startBtnText}>Démarrer la séance</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  centerState: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  centerStateText: { fontSize: 16, fontFamily: Fonts.medium },
  retryBtn: { marginTop: 20, paddingHorizontal: 24, paddingVertical: 12, borderRadius: 12 },
  retryText: { color: '#0D1317', fontFamily: Fonts.bold, fontSize: 15 },
  
  // Header
  headerContainer: { width: '100%', height: 280 },
  headerImage: { width: '100%', height: '100%', justifyContent: 'space-between' },
  overlay: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.5)' },
  navBar: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 16, paddingTop: 10 },
  iconBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'center', alignItems: 'center' },
  headerContent: { padding: 20, paddingBottom: 30 },
  badge: { alignSelf: 'flex-start', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 12, marginBottom: 12 },
  badgeText: { fontSize: 12, fontFamily: Fonts.bold, textTransform: 'uppercase' },
  headerTitle: { fontSize: 28, fontFamily: Fonts.bold, color: '#FFFFFF', marginBottom: 12 },
  metaRow: { flexDirection: 'row', gap: 16 },
  metaItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  metaText: { color: '#E0E0E0', fontSize: 14, fontFamily: Fonts.medium },
  
  // Content
  bodyContent: { padding: 20, marginTop: -20, borderTopLeftRadius: 24, borderTopRightRadius: 24 },
  section: { marginBottom: 28 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  sectionTitle: { fontSize: 18, fontFamily: Fonts.bold, marginBottom: 12 },
  
  descCard: { padding: 16, borderRadius: 16, borderWidth: 1 },
  description: { fontSize: 15, fontFamily: Fonts.regular, lineHeight: 24 },
  
  addBtn: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 16 },
  addBtnText: { color: '#0D1317', fontSize: 13, fontFamily: Fonts.bold },
  
  // Exercises
  emptyCard: { alignItems: 'center', padding: 30, borderRadius: 16, borderWidth: 1, borderStyle: 'dashed' },
  emptyTitle: { fontSize: 16, fontFamily: Fonts.semiBold, marginTop: 12, marginBottom: 6 },
  emptyText: { fontSize: 14, fontFamily: Fonts.regular, textAlign: 'center', marginBottom: 20, lineHeight: 20 },
  addExerciceBtn: { borderWidth: 1, paddingHorizontal: 16, paddingVertical: 10, borderRadius: 12 },
  addExerciceBtnText: { fontSize: 14, fontFamily: Fonts.bold },
  
  exerciseCard: { flexDirection: 'row', alignItems: 'center', padding: 16, borderRadius: 16, borderWidth: 1, marginBottom: 10 },
  exerciseNumber: { width: 32, height: 32, borderRadius: 16, backgroundColor: 'rgba(128,128,128,0.1)', justifyContent: 'center', alignItems: 'center', marginRight: 12 },
  exerciseInfo: { flex: 1 },
  exerciseName: { fontSize: 16, fontFamily: Fonts.semiBold, marginBottom: 4 },
  exerciseMuscle: { fontSize: 13, fontFamily: Fonts.regular },
  exerciseAction: { padding: 8 },
  
  // Bottom Bar
  bottomBar: { position: 'absolute', bottom: 0, left: 0, right: 0, paddingHorizontal: 20, paddingTop: 16, borderTopWidth: 1 },
  startBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingVertical: 16, borderRadius: 16 },
  startBtnText: { color: '#0D1317', fontSize: 16, fontFamily: Fonts.bold },
});
