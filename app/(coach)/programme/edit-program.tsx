import React, { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Animated,
  KeyboardAvoidingView,
  Platform,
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
import { useRouter, useLocalSearchParams } from 'expo-router';
import { programmeSportifCoachService } from '@/api-service/coach-service/programmeSportifCoachService';
import { Goal, Level, TypeProgramme, ModePlanification } from '@/models/program';

const LEVELS = [
  { id: Level.DEBUTANT, label: 'Debutant', icon: 'star-outline', color: '#00FF88' },
  { id: Level.INTERMEDIAIRE, label: 'Intermediaire', icon: 'star-half-full', color: '#FFD700' },
  { id: Level.AVANCE, label: 'Avance', icon: 'star', color: '#FF6B6B' },
];

const GOALS = [
  { id: Goal.PRISE_DE_MASSE, label: 'Prise de masse', icon: 'arm-flex' },
  { id: Goal.PERTE_DE_POIDS, label: 'Perte de poids', icon: 'scale-bathroom' },
  { id: Goal.ENDURANCE, label: 'Endurance', icon: 'run-fast' },
  { id: Goal.FORCE, label: 'Force', icon: 'weight-lifter' },
  { id: Goal.AUTRE, label: 'Autre', icon: 'dots-horizontal-circle-outline' },
];

const TYPES_PROGRAMME = [
  { id: TypeProgramme.PRISE_DE_MASSE, label: 'Prise de masse', icon: 'weight-lifter' },
  { id: TypeProgramme.PERTE_DE_POIDS, label: 'Perte de poids', icon: 'scale-bathroom' },
  { id: TypeProgramme.REMISE_EN_FORME, label: 'Remise en forme', icon: 'heart-pulse' },
  { id: TypeProgramme.ENDURANCE, label: 'Endurance', icon: 'run-fast' },
  { id: TypeProgramme.FORCE, label: 'Force', icon: 'arm-flex' },
  { id: TypeProgramme.FLEXIBILITE, label: 'Flexibilite', icon: 'yoga' },
  { id: TypeProgramme.PERSONNALISE, label: 'Personnalise', icon: 'account-cog' },
  { id: TypeProgramme.AUTRE, label: 'Autre', icon: 'dots-horizontal' },
];

const MODES_PLANIFICATION = [
  { id: ModePlanification.FIXE, label: 'Fixe', icon: 'calendar-lock' },
  { id: ModePlanification.DATES_FLEXIBLES, label: 'Flexible', icon: 'calendar-clock' },
];

export default function EditProgramScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const params = useLocalSearchParams();
  const id = Array.isArray(params.id) ? params.id[0] : params.id;

  const [form, setForm] = useState({
    title: '',
    level: Level.DEBUTANT,
    goal: Goal.PRISE_DE_MASSE,
    duration: 4,
    frequency: 4,
    description: '',
    category: 'Musculation',
    imageUrl: '',
    prix: '',
    typeProgramme: TypeProgramme.PRISE_DE_MASSE,
    modePlanification: ModePlanification.DATES_FLEXIBLES,
    descriptionDetaillee: '',
    hashtags: '',
  });
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(20)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 500, useNativeDriver: true }),
      Animated.timing(slideAnim, { toValue: 0, duration: 500, useNativeDriver: true }),
    ]).start();

    if (id) {
      programmeSportifCoachService.getMonProgramme(id)
        .then(data => {
          setForm({
            title: data.title || '',
            level: (data.level as Level) || Level.DEBUTANT,
            goal: (data.goal as Goal) || Goal.PRISE_DE_MASSE,
            duration: data.durationWeeks || 4,
            frequency: data.frequencyPerWeek || 4,
            description: data.description || '',
            category: data.category || 'Musculation',
            imageUrl: data.imageUrl || '',
            prix: data.prix ? String(data.prix) : '',
            typeProgramme: (data.typeProgramme as TypeProgramme) || TypeProgramme.PRISE_DE_MASSE,
            modePlanification: (data.modePlanification as ModePlanification) || ModePlanification.DATES_FLEXIBLES,
            descriptionDetaillee: data.descriptionDetaillee || '',
            hashtags: data.hashtags ? data.hashtags.join(', ') : '',
          });
          setLoading(false);
        })
        .catch(err => {
          Alert.alert('Erreur', 'Impossible de charger les données du programme.');
          setLoading(false);
        });
    } else {
      setLoading(false);
    }
  }, [id]);

  const submitForm = async () => {
    if (!form.title.trim()) {
      Alert.alert('Validation', 'Le titre du programme est obligatoire.');
      return;
    }
    if (!id) return;

    try {
      setSubmitting(true);
      await programmeSportifCoachService.modifierProgramme(id, {
        title: form.title.trim(),
        level: form.level,
        goal: form.goal,
        durationWeeks: form.duration,
        frequencyPerWeek: form.frequency,
        description: form.description.trim() || undefined,
        category: form.category.trim() || undefined,
        imageUrl: form.imageUrl.trim() || undefined,
        typeProgramme: form.typeProgramme,
        modePlanification: form.modePlanification,
        prix: form.prix ? parseFloat(form.prix) : undefined,
        descriptionDetaillee: form.descriptionDetaillee.trim() || undefined,
        hashtags: form.hashtags ? form.hashtags.split(',').map(h => h.trim()).filter(h => h) : undefined,
      });
      router.back();
    } catch (err: any) {
      Alert.alert('Erreur', err.serverMessage || err.message || 'Impossible de modifier le programme.');
    } finally {
      setSubmitting(false);
    }
  };

  const adjustValue = (field: 'duration' | 'frequency', delta: number) => {
    setForm(prev => {
      const val = prev[field] + delta;
      if (val < 1) return prev;
      if (field === 'frequency' && val > 7) return prev;
      if (field === 'duration' && val > 52) return prev;
      return { ...prev, [field]: val };
    });
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.bgDecor}>
        <View style={styles.circle} />
      </View>

      <SafeAreaView style={{ flex: 1, zIndex: 1 }} edges={['top', 'bottom']}>
        <View style={styles.header}>
          <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={24} color={colors.text} />
          </TouchableOpacity>
          <Text style={[styles.headerTitle, { color: colors.text }]}>Modifier Programme</Text>
          <View style={{ width: 40 }} />
        </View>

        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
            {loading ? (
              <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', marginTop: 100 }}>
                <ActivityIndicator color={colors.primary} />
              </View>
            ) : (
            <Animated.View style={{ opacity: fadeAnim, transform: [{ translateY: slideAnim }], gap: 24 }}>
              <View style={styles.inputGroup}>
                <Text style={[styles.label, { color: colors.text }]}>Image de couverture</Text>
                <TextInput
                  style={[styles.input, { backgroundColor: colors.backgroundSecondary, color: colors.text, borderColor: colors.border }]}
                  placeholder="https://..."
                  placeholderTextColor={colors.textMuted}
                  autoCapitalize="none"
                  value={form.imageUrl}
                  onChangeText={(t) => setForm({ ...form, imageUrl: t })}
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={[styles.label, { color: colors.text }]}>Titre du programme</Text>
                <TextInput
                  style={[styles.input, { backgroundColor: colors.backgroundSecondary, color: colors.text, borderColor: colors.border }]}
                  placeholder="Ex: Prise de masse 8 semaines"
                  placeholderTextColor={colors.textMuted}
                  value={form.title}
                  onChangeText={(t) => setForm({ ...form, title: t })}
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={[styles.label, { color: colors.text }]}>Categorie</Text>
                <TextInput
                  style={[styles.input, { backgroundColor: colors.backgroundSecondary, color: colors.text, borderColor: colors.border }]}
                  placeholder="Ex: Musculation"
                  placeholderTextColor={colors.textMuted}
                  value={form.category}
                  onChangeText={(t) => setForm({ ...form, category: t })}
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={[styles.label, { color: colors.text }]}>Prix (Optionnel)</Text>
                <TextInput
                  style={[styles.input, { backgroundColor: colors.backgroundSecondary, color: colors.text, borderColor: colors.border }]}
                  placeholder="Ex: 50.0"
                  placeholderTextColor={colors.textMuted}
                  keyboardType="numeric"
                  value={form.prix}
                  onChangeText={(t) => setForm({ ...form, prix: t })}
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={[styles.label, { color: colors.text }]}>Niveau de difficulte</Text>
                <View style={styles.chipRow}>
                  {LEVELS.map(l => {
                    const isActive = form.level === l.id;
                    return (
                      <TouchableOpacity
                        key={l.id}
                        style={[
                          styles.chip,
                          { backgroundColor: isActive ? l.color + '20' : colors.backgroundSecondary },
                          { borderColor: isActive ? l.color : colors.border }
                        ]}
                        onPress={() => setForm({ ...form, level: l.id })}
                      >
                        <MaterialCommunityIcons name={l.icon as any} size={16} color={isActive ? l.color : colors.textMuted} />
                        <Text style={[styles.chipText, { color: isActive ? l.color : colors.textMuted }]}>{l.label}</Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </View>

              <View style={styles.inputGroup}>
                <Text style={[styles.label, { color: colors.text }]}>Objectif principal</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                  <View style={styles.chipRow}>
                    {GOALS.map(g => {
                      const isActive = form.goal === g.id;
                      return (
                        <TouchableOpacity
                          key={g.id}
                          style={[
                            styles.chip,
                            { backgroundColor: isActive ? '#00FF8820' : colors.backgroundSecondary },
                            { borderColor: isActive ? '#00FF88' : colors.border }
                          ]}
                          onPress={() => setForm({ ...form, goal: g.id })}
                        >
                          <MaterialCommunityIcons name={g.icon as any} size={16} color={isActive ? '#00FF88' : colors.textMuted} />
                          <Text style={[styles.chipText, { color: isActive ? '#00FF88' : colors.textMuted }]}>{g.label}</Text>
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                </ScrollView>
              </View>

              <View style={styles.inputGroup}>
                <Text style={[styles.label, { color: colors.text }]}>Type de programme</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                  <View style={styles.chipRow}>
                    {TYPES_PROGRAMME.map(t => {
                      const isActive = form.typeProgramme === t.id;
                      return (
                        <TouchableOpacity
                          key={t.id}
                          style={[
                            styles.chip,
                            { backgroundColor: isActive ? '#00FF8820' : colors.backgroundSecondary },
                            { borderColor: isActive ? '#00FF88' : colors.border }
                          ]}
                          onPress={() => setForm({ ...form, typeProgramme: t.id })}
                        >
                          <MaterialCommunityIcons name={t.icon as any} size={16} color={isActive ? '#00FF88' : colors.textMuted} />
                          <Text style={[styles.chipText, { color: isActive ? '#00FF88' : colors.textMuted }]}>{t.label}</Text>
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                </ScrollView>
              </View>

              <View style={styles.inputGroup}>
                <Text style={[styles.label, { color: colors.text }]}>Mode de planification</Text>
                <View style={styles.chipRow}>
                  {MODES_PLANIFICATION.map(m => {
                    const isActive = form.modePlanification === m.id;
                    return (
                      <TouchableOpacity
                        key={m.id}
                        style={[
                          styles.chip,
                          { backgroundColor: isActive ? '#00FF8820' : colors.backgroundSecondary },
                          { borderColor: isActive ? '#00FF88' : colors.border }
                        ]}
                        onPress={() => setForm({ ...form, modePlanification: m.id })}
                      >
                        <MaterialCommunityIcons name={m.icon as any} size={16} color={isActive ? '#00FF88' : colors.textMuted} />
                        <Text style={[styles.chipText, { color: isActive ? '#00FF88' : colors.textMuted }]}>{m.label}</Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </View>

              <View style={styles.row}>
                <View style={[styles.inputGroup, { flex: 1 }]}>
                  <Text style={[styles.label, { color: colors.text }]}>Duree (sem.)</Text>
                  <View style={[styles.stepperContainer, { backgroundColor: colors.backgroundSecondary, borderColor: colors.border }]}>
                    <TouchableOpacity onPress={() => adjustValue('duration', -1)} style={styles.stepperBtn}>
                      <MaterialCommunityIcons name="minus" size={20} color={colors.text} />
                    </TouchableOpacity>
                    <Text style={[styles.stepperValue, { color: colors.text }]}>{form.duration}</Text>
                    <TouchableOpacity onPress={() => adjustValue('duration', 1)} style={styles.stepperBtn}>
                      <MaterialCommunityIcons name="plus" size={20} color={colors.text} />
                    </TouchableOpacity>
                  </View>
                </View>
                <View style={[styles.inputGroup, { flex: 1 }]}>
                  <Text style={[styles.label, { color: colors.text }]}>Seances/sem.</Text>
                  <View style={[styles.stepperContainer, { backgroundColor: colors.backgroundSecondary, borderColor: colors.border }]}>
                    <TouchableOpacity onPress={() => adjustValue('frequency', -1)} style={styles.stepperBtn}>
                      <MaterialCommunityIcons name="minus" size={20} color={colors.text} />
                    </TouchableOpacity>
                    <Text style={[styles.stepperValue, { color: colors.text }]}>{form.frequency}</Text>
                    <TouchableOpacity onPress={() => adjustValue('frequency', 1)} style={styles.stepperBtn}>
                      <MaterialCommunityIcons name="plus" size={20} color={colors.text} />
                    </TouchableOpacity>
                  </View>
                </View>
              </View>

              <View style={styles.inputGroup}>
                <Text style={[styles.label, { color: colors.text }]}>Description</Text>
                <TextInput
                  style={[
                    styles.input,
                    styles.textArea,
                    { backgroundColor: colors.backgroundSecondary, color: colors.text, borderColor: colors.border }
                  ]}
                  placeholder="Decrivez en detail votre programme..."
                  placeholderTextColor={colors.textMuted}
                  multiline
                  textAlignVertical="top"
                  value={form.description}
                  onChangeText={(t) => setForm({ ...form, description: t })}
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={[styles.label, { color: colors.text }]}>Description Detaillée</Text>
                <TextInput
                  style={[
                    styles.input,
                    styles.textArea,
                    { backgroundColor: colors.backgroundSecondary, color: colors.text, borderColor: colors.border }
                  ]}
                  placeholder="Informations supplémentaires, pré-requis..."
                  placeholderTextColor={colors.textMuted}
                  multiline
                  textAlignVertical="top"
                  value={form.descriptionDetaillee}
                  onChangeText={(t) => setForm({ ...form, descriptionDetaillee: t })}
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={[styles.label, { color: colors.text }]}>Hashtags (séparés par des virgules)</Text>
                <TextInput
                  style={[styles.input, { backgroundColor: colors.backgroundSecondary, color: colors.text, borderColor: colors.border }]}
                  placeholder="Ex: musculation, debutant, fitness"
                  placeholderTextColor={colors.textMuted}
                  value={form.hashtags}
                  onChangeText={(t) => setForm({ ...form, hashtags: t })}
                />
              </View>
            </Animated.View>
            )}
          </ScrollView>
        </KeyboardAvoidingView>

        <View style={[styles.bottomBar, { borderTopColor: colors.border, backgroundColor: colors.background }]}>
          <TouchableOpacity
            style={[styles.submitBtn, submitting && styles.submitBtnDisabled]}
            onPress={submitForm}
            activeOpacity={0.8}
            disabled={submitting}
          >
            {submitting ? (
              <ActivityIndicator color="#0D1317" />
            ) : (
              <>
                <Text style={styles.submitBtnText}>Enregistrer</Text>
                <MaterialCommunityIcons name="content-save" size={20} color="#0D1317" />
              </>
            )}
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  bgDecor: { ...StyleSheet.absoluteFillObject, zIndex: 0, overflow: 'hidden' },
  circle: {
    position: 'absolute', width: 300, height: 300, borderRadius: 150,
    top: -100, right: -100, borderWidth: 2, borderColor: '#00ff8815', opacity: 0.3,
  },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 16, paddingVertical: 15,
  },
  backButton: { width: 40, height: 40, justifyContent: 'center' },
  headerTitle: { fontSize: 18, fontFamily: Fonts.bold },
  scrollContent: { padding: 20, paddingBottom: 100 },
  inputGroup: { gap: 8 },
  label: { fontFamily: Fonts.semiBold, fontSize: 14, marginLeft: 4 },
  input: {
    height: 52, borderRadius: 14, borderWidth: 1, paddingHorizontal: 16,
    fontFamily: Fonts.regular, fontSize: 15,
  },
  textArea: { height: 120, paddingTop: 16 },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  chip: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    paddingHorizontal: 14, paddingVertical: 10, borderRadius: 20, borderWidth: 1,
  },
  chipText: { fontFamily: Fonts.medium, fontSize: 14 },
  row: { flexDirection: 'row', gap: 16 },
  stepperContainer: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    height: 52, borderRadius: 14, borderWidth: 1, paddingHorizontal: 4,
  },
  stepperBtn: { width: 44, height: 44, justifyContent: 'center', alignItems: 'center', borderRadius: 12 },
  stepperValue: { fontSize: 16, fontFamily: Fonts.bold },
  bottomBar: {
    position: 'absolute', bottom: 0, left: 0, right: 0,
    paddingHorizontal: 20, paddingVertical: 16, borderTopWidth: 1,
  },
  submitBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
    backgroundColor: '#00FF88', paddingVertical: 16, borderRadius: 16,
  },
  submitBtnDisabled: { opacity: 0.65 },
  submitBtnText: { color: '#0D1317', fontSize: 16, fontFamily: Fonts.bold },
});
