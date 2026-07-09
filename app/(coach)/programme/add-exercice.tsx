import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ActivityIndicator, FlatList, TextInput, ScrollView } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useTheme } from '@/context/theme';
import { Fonts } from '@/constants/theme';
import { Image } from 'expo-image';

import { exerciceService } from '@/api-service/shared/exerciceService';
import { referenceDataService } from '@/api-service/shared/referenceDataService';

import { ExerciceDto, BodyPartDto, TargetDto, EquipmentDto } from '@/models/exercice';
import { SeanceEntrainementDto } from '@/models/seanceEntrainement';

export default function AddExerciceScreen() {
  const { seanceId, seanceData, isClientSession } = useLocalSearchParams();
  const router = useRouter();
  const { colors } = useTheme();

  const [exercices, setExercices] = useState<ExerciceDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  
  // Filters
  const [bodyParts, setBodyParts] = useState<BodyPartDto[]>([]);
  const [targets, setTargets] = useState<TargetDto[]>([]);
  const [equipments, setEquipments] = useState<EquipmentDto[]>([]);
  
  const [selectedBodyPart, setSelectedBodyPart] = useState<string | undefined>();
  const [selectedTarget, setSelectedTarget] = useState<string | undefined>();
  const [selectedEquipment, setSelectedEquipment] = useState<string | undefined>();
  
  const [addingId, setAddingId] = useState<string | null>(null);

  useEffect(() => {
    loadFilters();
  }, []);

  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      loadExercices();
    }, 500);
    return () => clearTimeout(delayDebounceFn);
  }, [searchQuery, selectedBodyPart, selectedTarget, selectedEquipment]);

  const loadFilters = async () => {
    try {
      const [bp, tg, eq] = await Promise.all([
        referenceDataService.getBodyParts(),
        referenceDataService.getTargets(),
        referenceDataService.getEquipment()
      ]);
      setBodyParts(bp);
      setTargets(tg);
      setEquipments(eq);
    } catch (error) {
      console.error("Erreur chargement filtres", error);
    }
  };

  const loadExercices = async () => {
    try {
      setLoading(true);
      const data = await exerciceService.getAllExercices({
        keyword: searchQuery || undefined,
        bodyPart: selectedBodyPart,
        target: selectedTarget,
        equipment: selectedEquipment,
        size: 50
      });
      setExercices(data.content || []);
    } catch (error) {
      console.error("Erreur chargement exercices", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSelectExercice = (exercice: ExerciceDto) => {
    router.push({
      pathname: '/programme/create-exercice-reference',
      params: { 
        seanceId, 
        seanceData, 
        exerciceData: JSON.stringify(exercice),
        isClientSession: String(isClientSession || '')
      }
    });
  };

  const renderFilterChip = (label: string, isSelected: boolean, onSelect: () => void) => (
    <TouchableOpacity 
      style={[
        styles.filterChip, 
        { borderColor: colors.border },
        isSelected && { backgroundColor: colors.primary, borderColor: colors.primary }
      ]}
      onPress={onSelect}
    >
      <Text style={[styles.filterChipText, { color: isSelected ? '#000' : colors.text }]}>{label}</Text>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top', 'bottom']}>
      <View style={[styles.header, { borderBottomColor: colors.border }]}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: colors.text }]}>Créer un Exercice</Text>
        <View style={{ width: 40 }} />
      </View>

      <View style={styles.searchContainer}>
        <View style={[styles.searchBox, { backgroundColor: colors.backgroundSecondary, borderColor: colors.border }]}>
          <Ionicons name="search" size={20} color={colors.textMuted} />
          <TextInput
            style={[styles.searchInput, { color: colors.text }]}
            placeholder="Rechercher un exercice..."
            placeholderTextColor={colors.textMuted}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>
      </View>

      <View style={styles.filtersWrapper}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filtersScroll}>
          {bodyParts.map(bp => renderFilterChip(bp.name, selectedBodyPart === bp.name, () => setSelectedBodyPart(selectedBodyPart === bp.name ? undefined : bp.name)))}
          {bodyParts.length > 0 && <View style={[styles.filterSeparator, { backgroundColor: colors.border }]} />}
          {targets.map(tg => renderFilterChip(tg.name, selectedTarget === tg.name, () => setSelectedTarget(selectedTarget === tg.name ? undefined : tg.name)))}
        </ScrollView>
      </View>

      {loading ? (
        <View style={styles.centerState}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      ) : (
        <FlatList
          data={exercices}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContainer}
          renderItem={({ item }) => (
            <TouchableOpacity 
              style={[styles.exerciceCard, { backgroundColor: colors.backgroundSecondary, borderColor: colors.border }]}
              onPress={() => handleSelectExercice(item)}
              disabled={addingId !== null}
            >
              {item.gifUrl ? (
                <Image source={{ uri: item.gifUrl }} style={styles.exerciceImage} contentFit="cover" />
              ) : (
                <View style={[styles.exerciceImagePlaceholder, { backgroundColor: colors.border }]}>
                  <MaterialCommunityIcons name="dumbbell" size={24} color={colors.textMuted} />
                </View>
              )}
              <View style={styles.exerciceInfo}>
                <Text style={[styles.exerciceName, { color: colors.text }]}>{item.name}</Text>
                <Text style={[styles.exerciceTarget, { color: colors.textMuted }]}>{item.target || item.bodyPart}</Text>
              </View>
              <MaterialCommunityIcons name="chevron-right" size={24} color={colors.textMuted} />
            </TouchableOpacity>
          )}
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <MaterialCommunityIcons name="dumbbell" size={48} color={colors.textMuted} style={{ opacity: 0.5 }} />
              <Text style={[styles.emptyText, { color: colors.text }]}>Aucun exercice trouvé</Text>
            </View>
          }
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 12, borderBottomWidth: 1 },
  backBtn: { width: 40, height: 40, justifyContent: 'center', alignItems: 'flex-start' },
  headerTitle: { fontSize: 18, fontFamily: Fonts.bold },
  
  searchContainer: { paddingHorizontal: 16, paddingTop: 16, paddingBottom: 8 },
  searchBox: { flexDirection: 'row', alignItems: 'center', height: 48, borderRadius: 12, borderWidth: 1, paddingHorizontal: 12, gap: 10 },
  searchInput: { flex: 1, fontFamily: Fonts.medium, fontSize: 15 },
  
  filtersWrapper: { marginBottom: 12 },
  filtersScroll: { paddingHorizontal: 16, gap: 8, alignItems: 'center', paddingVertical: 8 },
  filterChip: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20, borderWidth: 1 },
  filterChipText: { fontSize: 13, fontFamily: Fonts.medium },
  filterSeparator: { width: 1, height: 20, marginHorizontal: 4 },
  
  listContainer: { paddingHorizontal: 16, paddingBottom: 20 },
  exerciceCard: { flexDirection: 'row', alignItems: 'center', padding: 12, borderRadius: 16, borderWidth: 1, marginBottom: 12 },
  exerciceImage: { width: 60, height: 60, borderRadius: 12, marginRight: 12 },
  exerciceImagePlaceholder: { width: 60, height: 60, borderRadius: 12, marginRight: 12, justifyContent: 'center', alignItems: 'center' },
  exerciceInfo: { flex: 1, justifyContent: 'center' },
  exerciceName: { fontSize: 15, fontFamily: Fonts.semiBold, marginBottom: 4, textTransform: 'capitalize' },
  exerciceTarget: { fontSize: 13, fontFamily: Fonts.regular, textTransform: 'capitalize' },
  
  centerState: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  emptyState: { alignItems: 'center', padding: 40 },
  emptyText: { marginTop: 12, fontSize: 15, fontFamily: Fonts.medium },
});
