import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, TextInput, ActivityIndicator, ScrollView } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/context/theme';
import { Fonts } from '@/constants/theme';
import { Image } from 'expo-image';

import { exerciceReferenceCoachService } from '@/api-service/coach-service/exerciceReferenceCoachService';
import { seanceEntrainementCoachService } from '@/api-service/coach-service/seanceEntrainementCoachService';
import { SeanceEntrainementDto } from '@/models/seanceEntrainement';
import { ExerciceDto } from '@/models/exercice';

export default function CreateExerciceReferenceScreen() {
  const { seanceId, seanceData, exerciceData, isClientSession } = useLocalSearchParams();
  const router = useRouter();
  const { colors } = useTheme();

  const exercice = exerciceData ? (JSON.parse(String(exerciceData)) as ExerciceDto) : null;

  const [nom, setNom] = useState(exercice?.name || '');
  const [muscleCible, setMuscleCible] = useState(exercice?.target || exercice?.bodyPart || '');
  const [videoExplicative, setVideoExplicative] = useState(exercice?.gifUrl || '');
  const [sets, setSets] = useState('3');
  const [repetitions, setRepetitions] = useState('12');
  const [poids, setPoids] = useState('0');
  const [loading, setLoading] = useState(false);

  const handleSave = async () => {
    if (!nom || !muscleCible) {
      alert("Le nom et le muscle cible sont obligatoires.");
      return;
    }

    try {
      setLoading(true);
      
      // 1. Create the ExerciceReference
      const createdRef = await exerciceReferenceCoachService.create({
        nom,
        muscleCible,
        videoExplicative,
        exerciceId: exercice?.id || '',
        seanceId: String(seanceId),
        sets: parseInt(sets, 10) || undefined,
        repetitions: parseInt(repetitions, 10) || undefined,
        poids: parseFloat(poids) || undefined
      });

      // 2. We can go back to seance-detail directly. The seance-detail screen should reload the seance.
      router.navigate({
        pathname: '/programme/seance-detail',
        params: { id: seanceId, isClientSession: String(isClientSession || '') }
      });
    } catch (error) {
      console.error("Erreur lors de la création de la référence d'exercice", error);
      alert("Erreur lors de la sauvegarde.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top', 'bottom']}>
      <View style={[styles.header, { borderBottomColor: colors.border }]}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: colors.text }]}>Configurer l'exercice</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {videoExplicative ? (
          <Image 
            source={{ uri: videoExplicative }} 
            style={styles.previewImage} 
            contentFit="contain" 
          />
        ) : (
          <View style={[styles.previewPlaceholder, { backgroundColor: colors.backgroundSecondary }]}>
            <Ionicons name="image-outline" size={48} color={colors.textMuted} />
            <Text style={[styles.placeholderText, { color: colors.textMuted }]}>Aucun aperçu disponible</Text>
          </View>
        )}

        <View style={styles.formGroup}>
          <Text style={[styles.label, { color: colors.text }]}>Nom de l'exercice *</Text>
          <TextInput
            style={[styles.input, { color: colors.text, backgroundColor: colors.backgroundSecondary, borderColor: colors.border }]}
            value={nom}
            onChangeText={setNom}
            placeholder="Ex: Développé couché"
            placeholderTextColor={colors.textMuted}
          />
        </View>

        <View style={styles.formGroup}>
          <Text style={[styles.label, { color: colors.text }]}>Muscle cible *</Text>
          <TextInput
            style={[styles.input, { color: colors.text, backgroundColor: colors.backgroundSecondary, borderColor: colors.border }]}
            value={muscleCible}
            onChangeText={setMuscleCible}
            placeholder="Ex: Pectoraux"
            placeholderTextColor={colors.textMuted}
          />
        </View>

        <View style={styles.formGroup}>
          <Text style={[styles.label, { color: colors.text }]}>URL de la vidéo / GIF</Text>
          <TextInput
            style={[styles.input, { color: colors.text, backgroundColor: colors.backgroundSecondary, borderColor: colors.border }]}
            value={videoExplicative}
            onChangeText={setVideoExplicative}
            placeholder="https://..."
            placeholderTextColor={colors.textMuted}
          />
        </View>

        <View style={styles.row}>
          <View style={[styles.formGroup, { flex: 1, marginRight: 8 }]}>
            <Text style={[styles.label, { color: colors.text }]}>Séries</Text>
            <TextInput
              style={[styles.input, { color: colors.text, backgroundColor: colors.backgroundSecondary, borderColor: colors.border }]}
              value={sets}
              onChangeText={setSets}
              keyboardType="numeric"
              placeholderTextColor={colors.textMuted}
            />
          </View>

          <View style={[styles.formGroup, { flex: 1, marginLeft: 8 }]}>
            <Text style={[styles.label, { color: colors.text }]}>Répétitions</Text>
            <TextInput
              style={[styles.input, { color: colors.text, backgroundColor: colors.backgroundSecondary, borderColor: colors.border }]}
              value={repetitions}
              onChangeText={setRepetitions}
              keyboardType="numeric"
              placeholderTextColor={colors.textMuted}
            />
          </View>
        </View>

        <View style={styles.formGroup}>
          <Text style={[styles.label, { color: colors.text }]}>Poids (kg)</Text>
          <TextInput
            style={[styles.input, { color: colors.text, backgroundColor: colors.backgroundSecondary, borderColor: colors.border }]}
            value={poids}
            onChangeText={setPoids}
            keyboardType="numeric"
            placeholder="0"
            placeholderTextColor={colors.textMuted}
          />
        </View>
      </ScrollView>

      <View style={[styles.footer, { borderTopColor: colors.border, backgroundColor: colors.background }]}>
        <TouchableOpacity 
          style={[styles.saveBtn, { backgroundColor: colors.primary }]} 
          onPress={handleSave}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#0D1317" />
          ) : (
            <Text style={styles.saveBtnText}>Ajouter à la séance</Text>
          )}
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 12, borderBottomWidth: 1 },
  backBtn: { width: 40, height: 40, justifyContent: 'center', alignItems: 'flex-start' },
  headerTitle: { fontSize: 18, fontFamily: Fonts.bold },
  
  scrollContent: { padding: 20 },
  previewImage: { width: '100%', height: 200, borderRadius: 16, marginBottom: 24, backgroundColor: '#fff' },
  previewPlaceholder: { width: '100%', height: 200, borderRadius: 16, marginBottom: 24, justifyContent: 'center', alignItems: 'center' },
  placeholderText: { marginTop: 12, fontFamily: Fonts.medium, fontSize: 14 },

  row: { flexDirection: 'row', justifyContent: 'space-between' },
  formGroup: { marginBottom: 20 },
  label: { fontSize: 15, fontFamily: Fonts.semiBold, marginBottom: 8 },
  input: { height: 50, borderWidth: 1, borderRadius: 12, paddingHorizontal: 16, fontFamily: Fonts.medium, fontSize: 15 },

  footer: { padding: 20, borderTopWidth: 1 },
  saveBtn: { height: 56, borderRadius: 16, justifyContent: 'center', alignItems: 'center' },
  saveBtnText: { color: '#0D1317', fontSize: 16, fontFamily: Fonts.bold },
});
