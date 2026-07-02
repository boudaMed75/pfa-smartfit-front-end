import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, TextInput, KeyboardAvoidingView, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Colors, Fonts } from '@/constants/theme';
import { useTheme } from '@/context/theme';

export default function CreateSeanceScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const styles = makeStyles(colors);

  const [form, setForm] = useState({
    client: '',
    date: '',
    time: '',
    type: 'Musculation',
    notes: ''
  });

  const sessionTypes = ['Musculation', 'Cardio', 'Yoga', 'Mobilité', 'CrossFit'];

  return (
    <SafeAreaView style={styles.root} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.iconBtn}>
          <MaterialCommunityIcons name="close" size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Nouvelle Séance</Text>
        <TouchableOpacity style={styles.saveBtn} onPress={() => router.back()}>
          <Text style={styles.saveBtnText}>Enregistrer</Text>
        </TouchableOpacity>
      </View>

      <KeyboardAvoidingView 
        style={{ flex: 1 }} 
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView style={styles.content} contentContainerStyle={{ paddingBottom: 40 }}>
          
          {/* Client Selection */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Client</Text>
            <TouchableOpacity style={styles.selectBox}>
              <Text style={form.client ? styles.inputText : styles.placeholderText}>
                {form.client || 'Sélectionner un client...'}
              </Text>
              <MaterialCommunityIcons name="chevron-down" size={24} color={colors.textMuted} />
            </TouchableOpacity>
          </View>

          {/* Date & Time */}
          <View style={styles.row}>
            <View style={[styles.inputGroup, { flex: 1, marginRight: 12 }]}>
              <Text style={styles.label}>Date</Text>
              <TouchableOpacity style={styles.selectBox}>
                <MaterialCommunityIcons name="calendar" size={20} color={colors.textMuted} style={{ marginRight: 8 }} />
                <Text style={styles.inputText}>15 Avr 2026</Text>
              </TouchableOpacity>
            </View>

            <View style={[styles.inputGroup, { flex: 1 }]}>
              <Text style={styles.label}>Heure</Text>
              <TouchableOpacity style={styles.selectBox}>
                <MaterialCommunityIcons name="clock-outline" size={20} color={colors.textMuted} style={{ marginRight: 8 }} />
                <Text style={styles.inputText}>10:00</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Type of Session */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Type d'entraînement</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.typeScroll}>
              {sessionTypes.map((type) => (
                <TouchableOpacity
                  key={type}
                  style={[styles.typePill, form.type === type && styles.typePillActive]}
                  onPress={() => setForm({ ...form, type })}
                >
                  <Text style={[styles.typePillText, form.type === type && styles.typePillTextActive]}>
                    {type}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>

          {/* Notes */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Notes pour la séance (Optionnel)</Text>
            <TextInput
              style={styles.textArea}
              placeholder="Ex: Axer sur la mobilité des épaules..."
              placeholderTextColor={colors.textMuted}
              multiline
              numberOfLines={4}
              textAlignVertical="top"
              value={form.notes}
              onChangeText={(text) => setForm({ ...form, notes: text })}
            />
          </View>

        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const makeStyles = (colors: any) => StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  headerTitle: {
    fontSize: 18,
    fontFamily: Fonts?.bold,
    color: colors.text,
  },
  iconBtn: {
    padding: 8,
  },
  saveBtn: {
    backgroundColor: colors.primary,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  saveBtnText: {
    color: '#0D1317',
    fontFamily: Fonts?.bold,
    fontSize: 14,
  },
  content: {
    flex: 1,
    padding: 20,
  },
  inputGroup: {
    marginBottom: 24,
  },
  label: {
    fontSize: 14,
    fontFamily: Fonts?.semiBold,
    color: colors.text,
    marginBottom: 8,
  },
  selectBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.backgroundSecondary,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  inputText: {
    flex: 1,
    fontSize: 16,
    fontFamily: Fonts?.medium,
    color: colors.text,
  },
  placeholderText: {
    flex: 1,
    fontSize: 16,
    fontFamily: Fonts?.medium,
    color: colors.textMuted,
  },
  row: {
    flexDirection: 'row',
  },
  typeScroll: {
    flexDirection: 'row',
  },
  typePill: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: colors.backgroundSecondary,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.border,
    marginRight: 10,
  },
  typePillActive: {
    backgroundColor: 'rgba(0, 255, 136, 0.1)',
    borderColor: colors.primary,
  },
  typePillText: {
    fontSize: 14,
    fontFamily: Fonts?.medium,
    color: colors.textMuted,
  },
  typePillTextActive: {
    color: colors.primary,
    fontFamily: Fonts?.bold,
  },
  textArea: {
    backgroundColor: colors.backgroundSecondary,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    color: colors.text,
    fontSize: 16,
    fontFamily: Fonts?.regular,
    minHeight: 120,
  },
});
