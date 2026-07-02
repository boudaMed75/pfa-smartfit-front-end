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

const GOALS = [
  { id: 'Prise de masse', icon: 'arm-flex', color: '#00BFFF' },
  { id: 'Perte de poids', icon: 'scale-bathroom', color: '#FF6B6B' },
  { id: 'Maintien', icon: 'equal', color: '#00FF88' },
];

const MEAL_TYPES = ['Petit-déjeuner', 'Déjeuner', 'Dîner', 'Collation', 'Pre-workout', 'Post-workout'];

export default function CreateNutritionScreen() {
  const { colors } = useTheme();
  const router = useRouter();

  const [form, setForm] = useState({
    title: '',
    goal: 'Prise de masse',
    calories: '2800',
    protein: '30',
    carbs: '50',
    fats: '20',
  });

  const [meals, setMeals] = useState([{ id: 'm1', type: 'Petit-déjeuner', name: '', calories: '', time: '' }]);

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(20)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 500, useNativeDriver: true }),
      Animated.timing(slideAnim, { toValue: 0, duration: 500, useNativeDriver: true }),
    ]).start();
  }, []);

  const addMeal = () => {
    setMeals([...meals, { id: Math.random().toString(), type: 'Collation', name: '', calories: '', time: '' }]);
  };

  const updateMeal = (index: number, field: string, value: string) => {
    const newMeals = [...meals];
    newMeals[index] = { ...newMeals[index], [field]: value };
    setMeals(newMeals);
  };

  const removeMeal = (index: number) => {
    if (meals.length > 1) {
      setMeals(meals.filter((_, i) => i !== index));
    }
  };

  const submitForm = () => {
    console.log('Submitting Nutrition Plan:', { ...form, meals });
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
          <Text style={[styles.headerTitle, { color: colors.text }]}>Nouveau Plan Nutrition</Text>
          <View style={{ width: 40 }} />
        </View>

        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
            <Animated.View style={{ opacity: fadeAnim, transform: [{ translateY: slideAnim }], gap: 24 }}>
              
              {/* Image Preview */}
              <TouchableOpacity activeOpacity={0.8} style={[styles.imagePreviewContainer, { backgroundColor: colors.backgroundSecondary, borderColor: colors.border }]}>
                <View style={[styles.imageIconWrap, { backgroundColor: 'rgba(0,191,255,0.1)' }]}>
                  <MaterialCommunityIcons name="image-plus" size={32} color="#00BFFF" />
                </View>
                <Text style={[styles.imagePreviewText, { color: colors.textSecondary }]}>Image d'illustration (optionnel)</Text>
              </TouchableOpacity>

              {/* Title */}
              <View style={styles.inputGroup}>
                <Text style={[styles.label, { color: colors.text }]}>Titre du plan</Text>
                <TextInput
                  style={[styles.input, { backgroundColor: colors.backgroundSecondary, color: colors.text, borderColor: colors.border }]}
                  placeholder="Ex: Prise de Masse Musculaire"
                  placeholderTextColor={colors.textMuted}
                  value={form.title}
                  onChangeText={(t) => setForm({ ...form, title: t })}
                />
              </View>

              {/* Goal Selector */}
              <View style={styles.inputGroup}>
                <Text style={[styles.label, { color: colors.text }]}>Objectif principal</Text>
                <View style={styles.chipRow}>
                  {GOALS.map(g => {
                    const isActive = form.goal === g.id;
                    return (
                      <TouchableOpacity
                        key={g.id}
                        style={[
                          styles.chip,
                          { backgroundColor: isActive ? g.color + '20' : colors.backgroundSecondary },
                          { borderColor: isActive ? g.color : colors.border }
                        ]}
                        onPress={() => setForm({ ...form, goal: g.id })}
                      >
                        <MaterialCommunityIcons name={g.icon as any} size={16} color={isActive ? g.color : colors.textMuted} />
                        <Text style={[
                          styles.chipText,
                          { color: isActive ? g.color : colors.textMuted }
                        ]}>{g.id}</Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </View>

              {/* Calories & Macros */}
              <View style={[styles.macrosContainer, { backgroundColor: colors.backgroundSecondary, borderColor: colors.border }]}>
                <Text style={[styles.sectionTitle, { color: colors.text, marginBottom: 16 }]}>Cibles Nutritionnelles</Text>
                
                <View style={styles.inputGroup}>
                  <Text style={[styles.subLabel, { color: colors.textSecondary }]}>Calories journalières (kcal)</Text>
                  <TextInput
                    style={[styles.input, { backgroundColor: colors.card, color: colors.text, borderColor: colors.border }]}
                    placeholder="2800"
                    keyboardType="number-pad"
                    placeholderTextColor={colors.textMuted}
                    value={form.calories}
                    onChangeText={(t) => setForm({ ...form, calories: t })}
                  />
                </View>

                <View style={{ marginTop: 16, marginBottom: 8 }}>
                  <Text style={[styles.subLabel, { color: colors.textSecondary }]}>Répartition des Macros (%)</Text>
                </View>
                
                <View style={styles.row}>
                  <View style={[styles.macroInputWrap, { flex: 1 }]}>
                    <Text style={[styles.macroLabel, { color: '#00BFFF' }]}>Prot.</Text>
                    <TextInput
                      style={[styles.macroInput, { backgroundColor: colors.card, color: colors.text, borderColor: colors.border }]}
                      keyboardType="number-pad"
                      value={form.protein}
                      onChangeText={(t) => setForm({ ...form, protein: t })}
                    />
                  </View>
                  <View style={[styles.macroInputWrap, { flex: 1 }]}>
                    <Text style={[styles.macroLabel, { color: '#FFD700' }]}>Gluc.</Text>
                    <TextInput
                      style={[styles.macroInput, { backgroundColor: colors.card, color: colors.text, borderColor: colors.border }]}
                      keyboardType="number-pad"
                      value={form.carbs}
                      onChangeText={(t) => setForm({ ...form, carbs: t })}
                    />
                  </View>
                  <View style={[styles.macroInputWrap, { flex: 1 }]}>
                    <Text style={[styles.macroLabel, { color: '#FF6B6B' }]}>Lip.</Text>
                    <TextInput
                      style={[styles.macroInput, { backgroundColor: colors.card, color: colors.text, borderColor: colors.border }]}
                      keyboardType="number-pad"
                      value={form.fats}
                      onChangeText={(t) => setForm({ ...form, fats: t })}
                    />
                  </View>
                </View>
              </View>

              {/* Meals Section */}
              <View style={{ gap: 16 }}>
                <View style={styles.mealsHeader}>
                  <Text style={[styles.sectionTitle, { color: colors.text, marginBottom: 0 }]}>Repas & Collations</Text>
                </View>

                {meals.map((meal, index) => (
                  <View key={meal.id} style={[styles.mealCard, { backgroundColor: colors.backgroundSecondary, borderColor: colors.border }]}>
                    <View style={styles.mealHeader}>
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                        <MaterialCommunityIcons name="silverware-fork-knife" size={16} color={colors.primary} />
                        <Text style={[styles.mealNumber, { color: colors.primary }]}>Repas {index + 1}</Text>
                      </View>
                      <TouchableOpacity onPress={() => removeMeal(index)} style={styles.deleteBtn}>
                        <Ionicons name="trash-outline" size={18} color="#FF6B6B" />
                      </TouchableOpacity>
                    </View>

                    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 14 }}>
                      <View style={styles.chipRow}>
                        {MEAL_TYPES.map(type => {
                          const isActive = meal.type === type;
                          return (
                            <TouchableOpacity
                              key={type}
                              style={[
                                styles.smallChip,
                                { backgroundColor: isActive ? '#00FF8820' : colors.card },
                                { borderColor: isActive ? '#00FF88' : colors.border }
                              ]}
                              onPress={() => updateMeal(index, 'type', type)}
                            >
                              <Text style={[styles.smallChipText, { color: isActive ? '#00FF88' : colors.textMuted }]}>{type}</Text>
                            </TouchableOpacity>
                          );
                        })}
                      </View>
                    </ScrollView>

                    <TextInput
                      style={[styles.input, { backgroundColor: colors.card, color: colors.text, borderColor: colors.border, marginBottom: 12 }]}
                      placeholder="Contenu (ex: Poulet, Riz, Brocolis...)"
                      placeholderTextColor={colors.textMuted}
                      value={meal.name}
                      onChangeText={(t) => updateMeal(index, 'name', t)}
                    />

                    <View style={styles.row}>
                      <View style={styles.inputIconWrap}>
                        <MaterialCommunityIcons name="fire" size={16} color={colors.textMuted} style={styles.inputIcon} />
                        <TextInput
                          style={[styles.input, { flex: 1, backgroundColor: colors.card, color: colors.text, borderColor: colors.border, paddingLeft: 36 }]}
                          placeholder="Kcal"
                          keyboardType="number-pad"
                          placeholderTextColor={colors.textMuted}
                          value={meal.calories}
                          onChangeText={(t) => updateMeal(index, 'calories', t)}
                        />
                      </View>
                      <View style={styles.inputIconWrap}>
                        <MaterialCommunityIcons name="clock-outline" size={16} color={colors.textMuted} style={styles.inputIcon} />
                        <TextInput
                          style={[styles.input, { flex: 1, backgroundColor: colors.card, color: colors.text, borderColor: colors.border, paddingLeft: 36 }]}
                          placeholder="Heure"
                          placeholderTextColor={colors.textMuted}
                          value={meal.time}
                          onChangeText={(t) => updateMeal(index, 'time', t)}
                        />
                      </View>
                    </View>
                  </View>
                ))}

                <TouchableOpacity style={[styles.addBtn, { borderColor: colors.border, backgroundColor: colors.backgroundSecondary }]} onPress={addMeal} activeOpacity={0.7}>
                  <Ionicons name="add" size={20} color={colors.primary} />
                  <Text style={[styles.addBtnText, { color: colors.primary }]}>Ajouter un repas</Text>
                </TouchableOpacity>
              </View>

            </Animated.View>
          </ScrollView>
        </KeyboardAvoidingView>

        {/* Bottom CTA */}
        <View style={[styles.bottomBar, { borderTopColor: colors.border, backgroundColor: colors.background }]}>
          <TouchableOpacity style={styles.submitBtn} onPress={submitForm} activeOpacity={0.8}>
            <Text style={styles.submitBtnText}>Créer le plan nutritionnel</Text>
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
    position: 'absolute', width: 300, height: 300, borderRadius: 150,
    top: -80, right: -120, borderWidth: 2, borderColor: '#00ff8812', opacity: 0.3,
  },

  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 16, paddingVertical: 15,
  },
  backButton: { width: 40, height: 40, justifyContent: 'center' },
  headerTitle: { fontSize: 18, fontFamily: Fonts.bold },

  scrollContent: { padding: 20, paddingBottom: 100 },

  imagePreviewContainer: {
    height: 120, borderRadius: 16, borderWidth: 1, borderStyle: 'dashed',
    justifyContent: 'center', alignItems: 'center', gap: 12,
  },
  imageIconWrap: { width: 48, height: 48, borderRadius: 24, justifyContent: 'center', alignItems: 'center' },
  imagePreviewText: { fontFamily: Fonts.medium, fontSize: 13 },

  inputGroup: { gap: 8 },
  label: { fontFamily: Fonts.semiBold, fontSize: 14, marginLeft: 4 },
  subLabel: { fontFamily: Fonts.medium, fontSize: 12, marginLeft: 4 },
  input: {
    height: 52, borderRadius: 14, borderWidth: 1, paddingHorizontal: 16,
    fontFamily: Fonts.regular, fontSize: 15,
  },

  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  chip: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    paddingHorizontal: 14, paddingVertical: 10, borderRadius: 20, borderWidth: 1,
  },
  chipText: { fontFamily: Fonts.medium, fontSize: 13 },

  macrosContainer: { padding: 18, borderRadius: 16, borderWidth: 1 },
  sectionTitle: { fontSize: 18, fontFamily: Fonts.bold, marginBottom: 12 },
  
  row: { flexDirection: 'row', gap: 12 },
  macroInputWrap: { gap: 6, alignItems: 'center' },
  macroLabel: { fontSize: 12, fontFamily: Fonts.bold },
  macroInput: { width: '100%', height: 46, borderRadius: 12, borderWidth: 1, textAlign: 'center', fontFamily: Fonts.bold, fontSize: 15 },

  mealsHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  mealCard: { padding: 16, borderRadius: 16, borderWidth: 1 },
  mealHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 },
  mealNumber: { fontFamily: Fonts.bold, fontSize: 15 },
  deleteBtn: { padding: 4 },
  
  smallChip: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 14, borderWidth: 1 },
  smallChipText: { fontFamily: Fonts.medium, fontSize: 12 },

  inputIconWrap: { flex: 1, position: 'relative', justifyContent: 'center' },
  inputIcon: { position: 'absolute', left: 12, zIndex: 1 },

  addBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    padding: 16, borderRadius: 16, borderWidth: 1, borderStyle: 'dashed', gap: 8,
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
