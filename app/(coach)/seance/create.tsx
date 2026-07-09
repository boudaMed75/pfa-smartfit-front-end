import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, TextInput, KeyboardAvoidingView, Platform, ActivityIndicator, Modal, FlatList } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Colors, Fonts } from '@/constants/theme';
import { useTheme } from '@/context/theme';
import { seanceEntrainementCoachService } from '@/api-service/coach-service/seanceEntrainementCoachService';
import { inscriptionsCoachService } from '@/api-service/coach-service/inscriptions-service/inscriptionsCoachService';

export default function CreateSeanceScreen() {
  const router = useRouter();
  const { programmeId, inscriptionId: paramInscriptionId } = useLocalSearchParams();
  const { colors } = useTheme();
  const styles = makeStyles(colors);

  const [form, setForm] = useState({
    client: '',
    inscriptionId: (paramInscriptionId as string) || '',
    seanceEntrainementId: '',
    date: '15 Avr 2026',
    time: '10:00',
    type: 'Musculation',
    notes: ''
  });

  const [clients, setClients] = useState<any[]>([]);
  const [loadingClients, setLoadingClients] = useState(false);
  const [showClientModal, setShowClientModal] = useState(false);
  const [saving, setSaving] = useState(false);

  const sessionTypes = ['Musculation', 'Cardio', 'Yoga', 'Mobilité', 'CrossFit', 'Force', 'HIIT'];

  useEffect(() => {
    const fetchClients = async () => {
      try {
        setLoadingClients(true);
        const data = await inscriptionsCoachService.getInscriptionsRecues();
        setClients(Array.isArray(data) ? data : []);
        if (paramInscriptionId && Array.isArray(data)) {
          const found = data.find(c => String(c.id) === String(paramInscriptionId));
          if (found) {
            setForm(prev => ({ ...prev, client: found.sportifNomComplet || 'Sportif', inscriptionId: found.id }));
          }
        }
      } catch (err) {
        console.log("Erreur chargement clients create seance", err);
      } finally {
        setLoadingClients(false);
      }
    };
    fetchClients();
  }, [paramInscriptionId]);

  const handleSave = async () => {
    try {
      setSaving(true);
      if (form.inscriptionId) {
        await seanceEntrainementCoachService.planifierSeancePourSportif(form.inscriptionId, {
          seanceId: form.seanceEntrainementId || '1',
          jourSemaine: 'MONDAY',
          heurePrevue: form.time.length === 5 ? `${form.time}:00` : form.time,
          remarqueCoach: form.notes,
          exerciceIdsPersonnalises: []
        });
      } else if (programmeId) {
        await seanceEntrainementCoachService.creerSeance({
          programmeId: programmeId as string,
          titre: form.type,
          description: form.notes,
          jourSemaine: 1,
          dateHeurePrevue: form.time.length === 5 ? `${form.time}:00` : form.time,
          dureeEstimeeMinutes: 60,
          exerciceIds: []
        } as any);
      }
    } catch (err) {
      console.log("Erreur sauvegarde ou mode hors ligne", err);
    } finally {
      setSaving(false);
      router.back();
    }
  };

  return (
    <SafeAreaView style={styles.root} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.iconBtn}>
          <MaterialCommunityIcons name="close" size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Nouvelle Séance</Text>
        <TouchableOpacity style={styles.saveBtn} onPress={handleSave} disabled={saving}>
          {saving ? <ActivityIndicator size="small" color="#0D1317" /> : <Text style={styles.saveBtnText}>Enregistrer</Text>}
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
            <TouchableOpacity style={styles.selectBox} onPress={() => setShowClientModal(true)}>
              <Text style={form.client ? styles.inputText : styles.placeholderText}>
                {form.client || 'Sélectionner un client...'}
              </Text>
              <MaterialCommunityIcons name="chevron-down" size={24} color={colors.textMuted} />
            </TouchableOpacity>
          </View>

          {/* Date & Time */}
          <View style={styles.row}>
            <View style={[styles.inputGroup, { flex: 1, marginRight: 12 }]}>
              <Text style={styles.label}>Date / Jour</Text>
              <TouchableOpacity style={styles.selectBox}>
                <MaterialCommunityIcons name="calendar" size={20} color={colors.textMuted} style={{ marginRight: 8 }} />
                <Text style={styles.inputText}>{form.date}</Text>
              </TouchableOpacity>
            </View>

            <View style={[styles.inputGroup, { flex: 1 }]}>
              <Text style={styles.label}>Heure</Text>
              <TouchableOpacity style={styles.selectBox}>
                <MaterialCommunityIcons name="clock-outline" size={20} color={colors.textMuted} style={{ marginRight: 8 }} />
                <TextInput
                  style={[styles.inputText, { padding: 0 }]}
                  value={form.time}
                  onChangeText={time => setForm({ ...form, time })}
                  placeholder="10:00"
                  placeholderTextColor={colors.textMuted}
                />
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

      {/* Client Modal */}
      <Modal visible={showClientModal} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Sélectionner un client</Text>
              <TouchableOpacity onPress={() => setShowClientModal(false)}>
                <MaterialCommunityIcons name="close" size={24} color={colors.text} />
              </TouchableOpacity>
            </View>
            {loadingClients ? (
              <ActivityIndicator color={colors.primary} style={{ marginVertical: 30 }} />
            ) : clients.length === 0 ? (
              <Text style={styles.emptyModalText}>Aucun client disponible</Text>
            ) : (
              <FlatList
                data={clients}
                keyExtractor={item => String(item.id)}
                renderItem={({ item }) => (
                  <TouchableOpacity
                    style={styles.clientItem}
                    onPress={() => {
                      setForm({ ...form, client: item.sportifNomComplet || 'Sportif', inscriptionId: item.id });
                      setShowClientModal(false);
                    }}
                  >
                    <View style={styles.clientAvatar}>
                      <Text style={styles.clientAvatarText}>{(item.sportifNomComplet || 'S').charAt(0).toUpperCase()}</Text>
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.clientItemName}>{item.sportifNomComplet || 'Sportif'}</Text>
                      <Text style={styles.clientItemProg}>{item.programmeTitre || 'Programme'}</Text>
                    </View>
                    {form.inscriptionId === item.id && (
                      <MaterialCommunityIcons name="check-circle" size={22} color={colors.primary} />
                    )}
                  </TouchableOpacity>
                )}
              />
            )}
          </View>
        </View>
      </Modal>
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
    minWidth: 90,
    alignItems: 'center',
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
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'flex-end',
  },
  modalContainer: {
    backgroundColor: colors.backgroundSecondary,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
    maxHeight: '70%',
    borderWidth: 1,
    borderColor: colors.border,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  modalTitle: {
    fontSize: 18,
    fontFamily: Fonts?.bold,
    color: colors.text,
  },
  emptyModalText: {
    color: colors.textMuted,
    fontFamily: Fonts?.medium,
    textAlign: 'center',
    marginVertical: 20,
  },
  clientItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    gap: 12,
  },
  clientAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(0, 255, 136, 0.15)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  clientAvatarText: {
    color: colors.primary,
    fontFamily: Fonts?.bold,
    fontSize: 16,
  },
  clientItemName: {
    color: colors.text,
    fontFamily: Fonts?.semiBold,
    fontSize: 15,
  },
  clientItemProg: {
    color: colors.textMuted,
    fontFamily: Fonts?.regular,
    fontSize: 13,
  },
});
