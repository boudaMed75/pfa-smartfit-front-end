import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Colors, Fonts } from '@/constants/theme';
import { useTheme } from '@/context/theme';

export default function SeanceDetailsScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams();
  const { colors } = useTheme();
  const styles = makeStyles(colors);

  // Mock data based on ID
  const session = {
    id,
    clientName: 'Alice Dubois',
    date: '15 Avr 2026',
    time: '10:00 - 11:00',
    type: 'Musculation',
    notes: 'Focus sur le bas du corps aujourd\'hui. Ne pas oublier de vérifier la mobilité de la cheville droite suite à sa légère blessure le mois dernier.',
    location: 'Salle Principale - Zone Poids Libres',
    exercices: [
      { id: '1', nom: 'Squat', muscleCible: 'Jambes' },
      { id: '2', nom: 'Fentes', muscleCible: 'Jambes' }
    ],
    status: 'upcoming'
  };

  const handleCancel = () => {
    Alert.alert('Annuler la séance', 'Êtes-vous sûr de vouloir annuler cette séance ?', [
      { text: 'Non', style: 'cancel' },
      { text: 'Oui, annuler', style: 'destructive', onPress: () => router.back() }
    ]);
  };

  const handleComplete = () => {
    Alert.alert('Séance terminée', 'Marquer cette séance comme terminée ?', [
      { text: 'Annuler', style: 'cancel' },
      { text: 'Confirmer', onPress: () => router.back() }
    ]);
  };

  return (
    <SafeAreaView style={styles.root} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.iconBtn}>
          <MaterialCommunityIcons name="arrow-left" size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Détails de la séance</Text>
        <TouchableOpacity style={styles.iconBtn} onPress={() => router.push({ pathname: '/social/chat', params: { coachName: session.clientName } })}>
          <MaterialCommunityIcons name="chat-outline" size={24} color={colors.text} />
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.content} contentContainerStyle={{ paddingBottom: 40 }}>
        
        {/* Status Badge */}
        <View style={styles.statusContainer}>
          <View style={[styles.statusBadge, session.status === 'upcoming' ? styles.statusUpcoming : styles.statusCompleted]}>
            <Text style={[styles.statusText, session.status === 'upcoming' ? styles.statusTextUpcoming : styles.statusTextCompleted]}>
              {session.status === 'upcoming' ? 'À venir' : 'Terminée'}
            </Text>
          </View>
        </View>

        {/* Client Info */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <MaterialCommunityIcons name="account" size={20} color={colors.primary} />
            <Text style={styles.cardTitle}>Client</Text>
          </View>
          <Text style={styles.clientName}>{session.clientName}</Text>
          <TouchableOpacity style={styles.profileLink}>
            <Text style={styles.profileLinkText}>Voir le profil du client</Text>
            <MaterialCommunityIcons name="chevron-right" size={16} color={colors.primary} />
          </TouchableOpacity>
        </View>

        {/* Time & Location */}
        <View style={styles.card}>
          <View style={styles.infoRow}>
            <View style={styles.infoIconBox}>
              <MaterialCommunityIcons name="calendar" size={24} color={colors.text} />
            </View>
            <View style={styles.infoTextCol}>
              <Text style={styles.infoLabel}>Date</Text>
              <Text style={styles.infoValue}>{session.date}</Text>
            </View>
          </View>
          
          <View style={styles.divider} />

          <View style={styles.infoRow}>
            <View style={styles.infoIconBox}>
              <MaterialCommunityIcons name="clock-outline" size={24} color={colors.text} />
            </View>
            <View style={styles.infoTextCol}>
              <Text style={styles.infoLabel}>Heure</Text>
              <Text style={styles.infoValue}>{session.time}</Text>
            </View>
          </View>

          <View style={styles.divider} />

          <View style={styles.infoRow}>
            <View style={styles.infoIconBox}>
              <MaterialCommunityIcons name="map-marker-outline" size={24} color={colors.text} />
            </View>
            <View style={styles.infoTextCol}>
              <Text style={styles.infoLabel}>Lieu</Text>
              <Text style={styles.infoValue}>{session.location}</Text>
            </View>
          </View>
        </View>

        {/* Workout Details */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <MaterialCommunityIcons name="dumbbell" size={20} color={colors.primary} />
            <Text style={styles.cardTitle}>Type d'entraînement</Text>
          </View>
          <Text style={styles.workoutType}>{session.type}</Text>
        </View>

        {/* Exercises */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <MaterialCommunityIcons name="format-list-bulleted" size={20} color={colors.primary} />
            <Text style={styles.cardTitle}>Exercices ({session.exercices.length})</Text>
          </View>
          {session.exercices.map((ex, index) => (
            <TouchableOpacity 
              key={ex.id || index} 
              style={[styles.exerciseCard, { borderColor: colors.border }]}
              onPress={() => router.push({ pathname: '/programme/exercice-reference/[id]', params: { id: ex.id } })}
            >
              <View style={styles.exerciseNumber}>
                <Text style={{ color: colors.text, fontFamily: Fonts.bold }}>{index + 1}</Text>
              </View>
              <View style={styles.exerciseInfo}>
                <Text style={[styles.exerciseName, { color: colors.text }]}>{ex.nom}</Text>
                <Text style={[styles.exerciseMuscle, { color: colors.textMuted }]}>{ex.muscleCible}</Text>
              </View>
              <View style={styles.exerciseAction}>
                <MaterialCommunityIcons name="chevron-right" size={24} color={colors.textMuted} />
              </View>
            </TouchableOpacity>
          ))}
        </View>

        {/* Notes */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <MaterialCommunityIcons name="note-text-outline" size={20} color={colors.primary} />
            <Text style={styles.cardTitle}>Notes du Coach</Text>
          </View>
          <Text style={styles.notesText}>{session.notes}</Text>
        </View>

      </ScrollView>

      {/* Action Buttons */}
      <View style={styles.footer}>
        <TouchableOpacity style={styles.cancelBtn} onPress={handleCancel}>
          <Text style={styles.cancelBtnText}>Annuler</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.completeBtn} onPress={handleComplete}>
          <Text style={styles.completeBtnText}>Marquer terminée</Text>
        </TouchableOpacity>
      </View>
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
  },
  headerTitle: {
    fontSize: 18,
    fontFamily: Fonts?.bold,
    color: colors.text,
  },
  iconBtn: {
    padding: 8,
  },
  content: {
    flex: 1,
    padding: 16,
  },
  statusContainer: {
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  statusUpcoming: {
    backgroundColor: 'rgba(255, 153, 0, 0.1)',
  },
  statusCompleted: {
    backgroundColor: 'rgba(0, 255, 136, 0.1)',
  },
  statusText: {
    fontSize: 13,
    fontFamily: Fonts?.bold,
    textTransform: 'uppercase',
  },
  statusTextUpcoming: {
    color: '#FF9900',
  },
  statusTextCompleted: {
    color: colors.primary,
  },
  card: {
    backgroundColor: colors.backgroundSecondary,
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: colors.border,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    gap: 8,
  },
  cardTitle: {
    fontSize: 14,
    fontFamily: Fonts?.semiBold,
    color: colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  clientName: {
    fontSize: 22,
    fontFamily: Fonts?.bold,
    color: colors.text,
    marginBottom: 12,
  },
  profileLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  profileLinkText: {
    fontSize: 14,
    fontFamily: Fonts?.medium,
    color: colors.primary,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
  },
  infoIconBox: {
    width: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  infoTextCol: {
    flex: 1,
    marginLeft: 8,
  },
  infoLabel: {
    fontSize: 13,
    fontFamily: Fonts?.medium,
    color: colors.textMuted,
    marginBottom: 2,
  },
  infoValue: {
    fontSize: 16,
    fontFamily: Fonts?.semiBold,
    color: colors.text,
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
    marginVertical: 8,
    marginLeft: 48,
  },
  workoutType: {
    fontSize: 18,
    fontFamily: Fonts?.bold,
    color: colors.text,
  },
  
  // Exercise Card
  exerciseCard: { flexDirection: 'row', alignItems: 'center', padding: 12, borderRadius: 12, borderWidth: 1, marginBottom: 8 },
  exerciseNumber: { width: 28, height: 28, borderRadius: 14, backgroundColor: 'rgba(128,128,128,0.1)', justifyContent: 'center', alignItems: 'center', marginRight: 12 },
  exerciseInfo: { flex: 1 },
  exerciseName: { fontSize: 15, fontFamily: Fonts.semiBold, marginBottom: 2 },
  exerciseMuscle: { fontSize: 12, fontFamily: Fonts.regular },
  exerciseAction: { padding: 4 },

  notesText: {
    fontSize: 15,
    fontFamily: Fonts?.regular,
    color: colors.text,
    lineHeight: 22,
  },
  footer: {
    flexDirection: 'row',
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    backgroundColor: colors.backgroundSecondary,
    gap: 12,
  },
  cancelBtn: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelBtnText: {
    fontSize: 15,
    fontFamily: Fonts?.bold,
    color: colors.text,
  },
  completeBtn: {
    flex: 2,
    paddingVertical: 14,
    borderRadius: 12,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  completeBtnText: {
    fontSize: 15,
    fontFamily: Fonts?.bold,
    color: '#0D1317',
  },
});
