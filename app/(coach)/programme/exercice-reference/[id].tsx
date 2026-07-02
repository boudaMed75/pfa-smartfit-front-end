import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ActivityIndicator, ScrollView } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useTheme } from '@/context/theme';
import { Fonts } from '@/constants/theme';
import { Image } from 'expo-image';

import { exerciceReferenceCoachService } from '@/api-service/coach-service/exerciceReferenceCoachService';
import { ExerciceReferenceDto } from '@/models/seanceEntrainement';

export default function ExerciceReferenceDetailScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const { colors } = useTheme();

  const [exerciceRef, setExerciceRef] = useState<ExerciceReferenceDto | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (id) {
      loadExerciceRef();
    }
  }, [id]);

  const loadExerciceRef = async () => {
    try {
      setLoading(true);
      setErrorMsg(null);
      const data = await exerciceReferenceCoachService.getById(String(id));
      setExerciceRef(data);
    } catch (error: any) {
      console.error('Erreur lors du chargement de la référence d\'exercice', error);
      setErrorMsg(error?.response?.data?.message || error.message || "Erreur lors du chargement.");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <View style={[styles.centerState, { backgroundColor: colors.background }]}>
        <ActivityIndicator color={colors.primary} size="large" />
      </View>
    );
  }

  if (!exerciceRef) {
    return (
      <View style={[styles.centerState, { backgroundColor: colors.background }]}>
        <MaterialCommunityIcons name="dumbbell" size={48} color={colors.textMuted} />
        <Text style={[styles.centerStateText, { color: colors.textMuted }]}>{errorMsg || "Exercice introuvable."}</Text>
        <TouchableOpacity style={[styles.backBtn, { backgroundColor: colors.primary }]} onPress={() => router.back()}>
          <Text style={styles.backBtnText}>Retour</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top', 'bottom']}>
      <View style={[styles.header, { borderBottomColor: colors.border }]}>
        <TouchableOpacity onPress={() => router.back()} style={styles.headerIconBtn}>
          <Ionicons name="arrow-back" size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: colors.text }]}>Détails de l'exercice</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {exerciceRef.videoExplicative ? (
          <Image 
            source={{ uri: exerciceRef.videoExplicative }} 
            style={styles.previewImage} 
            contentFit="contain" 
          />
        ) : (
          <View style={[styles.previewPlaceholder, { backgroundColor: colors.backgroundSecondary }]}>
            <Ionicons name="image-outline" size={48} color={colors.textMuted} />
            <Text style={[styles.placeholderText, { color: colors.textMuted }]}>Aucune vidéo disponible</Text>
          </View>
        )}

        <View style={styles.infoSection}>
          <Text style={[styles.exerciceName, { color: colors.text }]}>{exerciceRef.nom}</Text>
          <Text style={[styles.exerciceMuscle, { color: colors.primary }]}>{exerciceRef.muscleCible}</Text>
        </View>

        <View style={[styles.statsGrid, { borderTopColor: colors.border }]}>
          <View style={styles.statBox}>
            <Text style={[styles.statLabel, { color: colors.textMuted }]}>Séries</Text>
            <Text style={[styles.statValue, { color: colors.text }]}>{exerciceRef.sets || '-'}</Text>
          </View>
          
          <View style={[styles.statDivider, { backgroundColor: colors.border }]} />
          
          <View style={styles.statBox}>
            <Text style={[styles.statLabel, { color: colors.textMuted }]}>Répétitions</Text>
            <Text style={[styles.statValue, { color: colors.text }]}>{exerciceRef.repetitions || '-'}</Text>
          </View>
          
          <View style={[styles.statDivider, { backgroundColor: colors.border }]} />
          
          <View style={styles.statBox}>
            <Text style={[styles.statLabel, { color: colors.textMuted }]}>Poids (kg)</Text>
            <Text style={[styles.statValue, { color: colors.text }]}>{exerciceRef.poids || '-'}</Text>
          </View>
        </View>

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  centerState: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  centerStateText: { marginTop: 16, fontSize: 16, fontFamily: Fonts.medium, textAlign: 'center' },
  backBtn: { marginTop: 20, paddingHorizontal: 24, paddingVertical: 12, borderRadius: 12 },
  backBtnText: { color: '#0D1317', fontFamily: Fonts.bold, fontSize: 15 },
  
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 12, borderBottomWidth: 1 },
  headerIconBtn: { width: 40, height: 40, justifyContent: 'center', alignItems: 'flex-start' },
  headerTitle: { fontSize: 18, fontFamily: Fonts.bold },

  scrollContent: { padding: 20 },
  previewImage: { width: '100%', height: 220, borderRadius: 16, marginBottom: 24, backgroundColor: '#fff' },
  previewPlaceholder: { width: '100%', height: 220, borderRadius: 16, marginBottom: 24, justifyContent: 'center', alignItems: 'center' },
  placeholderText: { marginTop: 12, fontFamily: Fonts.medium, fontSize: 14 },

  infoSection: { marginBottom: 24 },
  exerciceName: { fontSize: 24, fontFamily: Fonts.bold, marginBottom: 8 },
  exerciceMuscle: { fontSize: 16, fontFamily: Fonts.semiBold },

  statsGrid: { flexDirection: 'row', alignItems: 'center', paddingTop: 24, borderTopWidth: 1 },
  statBox: { flex: 1, alignItems: 'center' },
  statLabel: { fontSize: 13, fontFamily: Fonts.medium, marginBottom: 4 },
  statValue: { fontSize: 20, fontFamily: Fonts.bold },
  statDivider: { width: 1, height: 40 },
});
