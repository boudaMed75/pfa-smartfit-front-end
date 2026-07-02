import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  Animated,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons, Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/context/theme';
import { Fonts } from '@/constants/theme';
import { useRouter } from 'expo-router';

const MUSCLES = [
  { id: 'Chest', label: 'Pectoraux', icon: 'human-male', color: '#00BFFF' },
  { id: 'Back', label: 'Dos', icon: 'human-handsdown', color: '#00FF88' },
  { id: 'Legs', label: 'Jambes', icon: 'run-fast', color: '#FFD700' },
  { id: 'Shoulders', label: 'Épaules', icon: 'human-greeting-variant', color: '#FF6B6B' },
  { id: 'Arms', label: 'Bras', icon: 'arm-flex', color: '#A78BFA' },
  { id: 'Core', label: 'Abdos', icon: 'human', color: '#F472B6' },
];

const EQUIPMENTS = [
  { id: 'Barbell', label: 'Barre', icon: 'weight-lifter' },
  { id: 'Dumbbell', label: 'Haltères', icon: 'dumbbell' },
  { id: 'Machine', label: 'Machine', icon: 'cog-outline' },
  { id: 'Cable', label: 'Poulie', icon: 'vector-line' },
  { id: 'Body Weight', label: 'Poids du corps', icon: 'human-handsup' },
];

export default function CreateExerciseScreen() {
  const { colors } = useTheme();
  const router = useRouter();

  const [form, setForm] = useState({
    title: '',
    muscle: 'Chest',
    equipment: 'Barbell',
    gifUrl: '',
    videoUrl: ''
  });

  const [instructions, setInstructions] = useState([{ id: 'inst_1', text: '' }]);

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(20)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 500, useNativeDriver: true }),
      Animated.timing(slideAnim, { toValue: 0, duration: 500, useNativeDriver: true }),
    ]).start();
  }, []);

  const addInstruction = () => {
    setInstructions([...instructions, { id: Math.random().toString(), text: '' }]);
  };

  const updateInstruction = (text: string, index: number) => {
    const newInstructions = [...instructions];
    newInstructions[index].text = text;
    setInstructions(newInstructions);
  };

  const removeInstruction = (index: number) => {
    if (instructions.length > 1) {
      const newInstructions = instructions.filter((_, i) => i !== index);
      setInstructions(newInstructions);
    }
  };

  const submitForm = () => {
    console.log('Submitting Exercise:', { ...form, instructions });
    router.back();
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Background Decor */}
      <View style={styles.bgDecor}>
        <View style={styles.circle} />
      </View>

      <SafeAreaView style={{ flex: 1, zIndex: 1 }} edges={['top', 'bottom']}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={24} color={colors.text} />
          </TouchableOpacity>
          <Text style={[styles.headerTitle, { color: colors.text }]}>Nouvel Exercice</Text>
          <View style={{ width: 40 }} />
        </View>

        <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
            <Animated.View style={{ opacity: fadeAnim, transform: [{ translateY: slideAnim }], gap: 24 }}>
              
              {/* Title */}
              <View style={styles.inputGroup}>
                <Text style={[styles.label, { color: colors.text }]}>Nom de l'exercice</Text>
                <TextInput 
                  style={[styles.input, { backgroundColor: colors.backgroundSecondary, color: colors.text, borderColor: colors.border }]}
                  placeholder="Ex: Développé couché"
                  placeholderTextColor={colors.textMuted}
                  value={form.title}
                  onChangeText={(t) => setForm({...form, title: t})}
                />
              </View>

              {/* Visuals */}
              <View style={styles.inputGroup}>
                <Text style={[styles.label, { color: colors.text }]}>Médias d'illustration</Text>
                <View style={styles.row}>
                  <TouchableOpacity activeOpacity={0.7} style={[styles.mediaPreview, { backgroundColor: colors.backgroundSecondary, borderColor: colors.border, flex: 1 }]}>
                    <View style={[styles.mediaIconWrap, { backgroundColor: 'rgba(0,255,136,0.1)' }]}>
                      <MaterialCommunityIcons name="file-video" size={40} color="#00A884" />
                    </View>
                    <Text style={[styles.mediaText, { color: colors.textSecondary }]}>Image / GIF</Text>
                  </TouchableOpacity>
                  <TouchableOpacity activeOpacity={0.7} style={[styles.mediaPreview, { backgroundColor: colors.backgroundSecondary, borderColor: colors.border, flex: 1 }]}>
                    <View style={[styles.mediaIconWrap, { backgroundColor: 'rgba(0,191,255,0.1)' }]}>
                      <MaterialCommunityIcons name="video" size={28} color="#00BFFF" />
                    </View>
                    <Text style={[styles.mediaText, { color: colors.textSecondary }]}>Vidéo (MP4)</Text>
                  </TouchableOpacity>
                </View>

                {/* URLs */}
                <View style={{ gap: 12, marginTop: 4 }}>
                  <TextInput 
                    style={[styles.input, { backgroundColor: colors.backgroundSecondary, color: colors.text, borderColor: colors.border }]}
                    placeholder="URL de l'image (optionnel)"
                    placeholderTextColor={colors.textMuted}
                    value={form.gifUrl}
                    onChangeText={(t) => setForm({...form, gifUrl: t})}
                  />
                  <TextInput 
                    style={[styles.input, { backgroundColor: colors.backgroundSecondary, color: colors.text, borderColor: colors.border }]}
                    placeholder="URL de la vidéo (optionnel)"
                    placeholderTextColor={colors.textMuted}
                    value={form.videoUrl}
                    onChangeText={(t) => setForm({...form, videoUrl: t})}
                  />
                </View>
              </View>

              {/* Muscle Selector */}
              <View style={styles.inputGroup}>
                <Text style={[styles.label, { color: colors.text }]}>Muscle principal ciblé</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                  <View style={styles.chipRow}>
                    {MUSCLES.map(m => {
                      const isActive = form.muscle === m.id;
                      return (
                        <TouchableOpacity 
                          key={m.id}
                          style={[
                            styles.chip, 
                            { backgroundColor: isActive ? m.color + '20' : colors.backgroundSecondary },
                            { borderColor: isActive ? m.color : colors.border }
                          ]}
                          onPress={() => setForm({...form, muscle: m.id})}
                        >
                          <MaterialCommunityIcons name={m.icon as any} size={16} color={isActive ? m.color : colors.textMuted} />
                          <Text style={[styles.chipText, { color: isActive ? m.color : colors.textMuted }]}>{m.label}</Text>
                        </TouchableOpacity>
                      )
                    })}
                  </View>
                </ScrollView>
              </View>

              {/* Equipment Selector */}
              <View style={styles.inputGroup}>
                <Text style={[styles.label, { color: colors.text }]}>Équipement requis</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                  <View style={styles.chipRow}>
                    {EQUIPMENTS.map(e => {
                      const isActive = form.equipment === e.id;
                      return (
                        <TouchableOpacity 
                          key={e.id}
                          style={[
                            styles.chip, 
                            { backgroundColor: isActive ? '#00FF8820' : colors.backgroundSecondary },
                            { borderColor: isActive ? '#00FF88' : colors.border }
                          ]}
                          onPress={() => setForm({...form, equipment: e.id})}
                        >
                          <MaterialCommunityIcons name={e.icon as any} size={16} color={isActive ? '#00FF88' : colors.textMuted} />
                          <Text style={[styles.chipText, { color: isActive ? '#00FF88' : colors.textMuted }]}>{e.label}</Text>
                        </TouchableOpacity>
                      )
                    })}
                  </View>
                </ScrollView>
              </View>

              {/* Dynamic Instructions List */}
              <View style={styles.inputGroup}>
                <View style={styles.instructionsHeader}>
                  <Text style={[styles.label, { color: colors.text }]}>Instructions étape par étape</Text>
                </View>
                
                {instructions.map((inst, index) => (
                  <View key={inst.id} style={styles.instructionRow}>
                    <View style={[styles.stepNumber, { backgroundColor: colors.primary }]}>
                      <Text style={[styles.stepText, { color: '#0D1317' }]}>{index + 1}</Text>
                    </View>
                    <TextInput
                      style={[styles.input, styles.instructionInput, { backgroundColor: colors.backgroundSecondary, color: colors.text, borderColor: colors.border }]}
                      placeholder={`Étape ${index + 1}...`}
                      placeholderTextColor={colors.textMuted}
                      value={inst.text}
                      onChangeText={(t) => updateInstruction(t, index)}
                      multiline
                    />
                    <TouchableOpacity onPress={() => removeInstruction(index)} style={styles.removeBtn}>
                      <Ionicons name="close-circle" size={24} color={colors.textMuted} />
                    </TouchableOpacity>
                  </View>
                ))}

                <TouchableOpacity style={[styles.addBtn, { borderColor: colors.border, backgroundColor: colors.backgroundSecondary }]} onPress={addInstruction} activeOpacity={0.7}>
                  <Ionicons name="add" size={20} color={colors.primary} />
                  <Text style={[styles.addBtnText, { color: colors.primary }]}>Ajouter une étape</Text>
                </TouchableOpacity>
              </View>

            </Animated.View>
          </ScrollView>
        </KeyboardAvoidingView>

        {/* Bottom CTA */}
        <View style={[styles.bottomBar, { borderTopColor: colors.border, backgroundColor: colors.background }]}>
          <TouchableOpacity style={styles.submitBtn} onPress={submitForm} activeOpacity={0.8}>
            <Text style={styles.submitBtnText}>Enregistrer l'exercice</Text>
            <MaterialCommunityIcons name="arrow-right" size={20} color="#0D1317" />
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
    position: 'absolute', width: 280, height: 280, borderRadius: 140,
    top: -90, right: -110, borderWidth: 2, borderColor: '#00ff8812', opacity: 0.3,
  },

  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 16, paddingVertical: 15,
  },
  backButton: { width: 40, height: 40, justifyContent: 'center' },
  headerTitle: { fontSize: 18, fontFamily: Fonts.bold },

  scrollContent: { padding: 20, gap: 24, paddingBottom: 110 },
  row: { flexDirection: 'row', gap: 12 },

  inputGroup: { gap: 10 },
  label: { fontFamily: Fonts.semiBold, fontSize: 15, marginLeft: 4 },
  input: {
    height: 54, borderRadius: 14, borderWidth: 1, paddingHorizontal: 16,
    fontFamily: Fonts.regular, fontSize: 15,
  },

  mediaPreview: {
    height: 110, borderRadius: 16, borderWidth: 1, borderStyle: 'dashed',
    justifyContent: 'center', alignItems: 'center', gap: 10,
  },
  mediaIconWrap: { width: 44, height: 44, borderRadius: 22, justifyContent: 'center', alignItems: 'center' },
  mediaText: { fontFamily: Fonts.medium, fontSize: 13 },

  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  chip: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    paddingHorizontal: 14, paddingVertical: 10, borderRadius: 20, borderWidth: 1,
  },
  chipText: { fontFamily: Fonts.medium, fontSize: 14 },

  instructionsHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  instructionRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 10, marginBottom: 12 },
  stepNumber: { width: 28, height: 28, borderRadius: 14, justifyContent: 'center', alignItems: 'center', marginTop: 12 },
  stepText: { fontFamily: Fonts.bold, fontSize: 14 },
  instructionInput: { flex: 1, minHeight: 60, height: 'auto', paddingVertical: 14 },
  removeBtn: { padding: 8, marginTop: 6 },

  addBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    padding: 16, borderRadius: 16, borderWidth: 1, borderStyle: 'dashed', gap: 8, marginTop: 4,
  },
  addBtnText: { fontFamily: Fonts.bold, fontSize: 14 },

  bottomBar: {
    position: 'absolute', bottom: 0, left: 0, right: 0,
    paddingHorizontal: 20, paddingVertical: 16, borderTopWidth: 1,
  },
  submitBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
    backgroundColor: '#00FF88', paddingVertical: 16, borderRadius: 16,
  },
  submitBtnText: { color: '#0D1317', fontSize: 16, fontFamily: Fonts.bold },
});
