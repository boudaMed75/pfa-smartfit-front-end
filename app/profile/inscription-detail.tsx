import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, ActivityIndicator, TouchableOpacity, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '@/context/theme';
import { Fonts } from '@/constants/theme';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { inscriptionsClientService } from '@/api-service/sportif/inscriptions-service/inscriptionsClientService';
import { InscriptionClientResponse, StatutInscription } from '@/models/inscriptions';

export default function InscriptionDetailScreen() {
  const { colors } = useTheme();
  const styles = makeStyles(colors);
  const router = useRouter();
  const params = useLocalSearchParams();
  const inscriptionId = Array.isArray(params.id) ? params.id[0] : params.id;

  const [inscription, setInscription] = useState<InscriptionClientResponse | null>(null);
  const [historique, setHistorique] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    if (!inscriptionId) return;
    try {
      setLoading(true);
      const inscriptions = await inscriptionsClientService.getMesInscriptions();
      const found = inscriptions.find(i => i.id === inscriptionId);
      if (found) {
        setInscription(found);
        const hist = await inscriptionsClientService.getHistorique(inscriptionId);
        setHistorique(hist);
      }
    } catch (error: any) {
      console.error(error);
      Alert.alert('Erreur', "Impossible de charger les détails.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [inscriptionId]);

  const handleAccepterContreProposition = async () => {
    if (!inscriptionId) return;
    try {
      await inscriptionsClientService.accepterContreProposition(inscriptionId);
      Alert.alert('Succès', 'Contre-proposition acceptée. En attente de paiement.');
      loadData();
    } catch (err: any) {
      Alert.alert('Erreur', err.serverMessage || 'Impossible d\'accepter.');
    }
  };

  const handleAnnuler = () => {
    if (!inscriptionId) return;
    Alert.alert('Confirmer', 'Voulez-vous vraiment annuler cette inscription ?', [
      { text: 'Non', style: 'cancel' },
      { text: 'Oui, Annuler', style: 'destructive', onPress: async () => {
        try {
          await inscriptionsClientService.annulerInscription(inscriptionId);
          Alert.alert('Succès', 'Inscription annulée.');
          loadData();
        } catch (err: any) {
          Alert.alert('Erreur', err.serverMessage || 'Impossible d\'annuler.');
        }
      }}
    ]);
  };

  const getStatusColor = (status: StatutInscription) => {
    switch (status) {
      case StatutInscription.ACTIVE: return '#4CAF50';
      case StatutInscription.EN_ATTENTE_COACH: return '#FF9800';
      case StatutInscription.NEGOCIATION_SPORTIF: return '#03A9F4';
      case StatutInscription.APPROBATION_SPORTIF: return '#00BCD4';
      case StatutInscription.NEGOCIATION_COACH: return '#9C27B0';
      case StatutInscription.EN_ATTENTE_PAIEMENT: return '#FFC107';
      case StatutInscription.REFUSEE: return '#F44336';
      case StatutInscription.TERMINEE: return '#9E9E9E';
      case StatutInscription.ANNULEE: return '#607D8B';
      default: return colors.textMuted;
    }
  };

  if (loading) {
    return (
      <View style={[styles.root, styles.center]}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  if (!inscription) {
    return (
      <View style={[styles.root, styles.center]}>
        <Text style={{ color: colors.text }}>Inscription introuvable.</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.root} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Détail Inscription</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.card}>
          <Text style={styles.title}>{inscription.programmeTitre}</Text>
          <Text style={styles.coachName}>Coach : {inscription.coachNomComplet}</Text>
          <View style={[styles.statusBadge, { backgroundColor: getStatusColor(inscription.statut) + '20' }]}>
            <Text style={[styles.statusText, { color: getStatusColor(inscription.statut) }]}>
              {inscription.statut.replace('_', ' ')}
            </Text>
          </View>
        </View>

        {inscription.seancesPlanifiees && inscription.seancesPlanifiees.length > 0 && (
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Séances Planifiées</Text>
            {inscription.seancesPlanifiees.map(sp => (
              <View key={sp.id} style={styles.seanceItem}>
                <Text style={styles.seanceTitle}>{sp.titreSeance}</Text>
                <Text style={styles.seanceDate}>
                  Jour {sp.jourSemaine} à {sp.heurePrevue?.substring(0, 5)}
                </Text>
                {sp.estValidee === true && <Text style={{ color: '#4CAF50', fontSize: 12 }}>✓ Validée</Text>}
                {sp.estValidee === false && <Text style={{ color: '#F44336', fontSize: 12 }}>✗ Refusée</Text>}
              </View>
            ))}
          </View>
        )}

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Historique de Négociation</Text>
          {historique.length === 0 ? (
            <Text style={{ color: colors.textMuted }}>Aucun historique.</Text>
          ) : (
            historique.map(h => (
              <View key={h.id} style={styles.historyItem}>
                <View style={styles.historyDot} />
                <View style={styles.historyContent}>
                  <Text style={styles.historyAuthor}>{h.typeAuteur === 'COACH' ? 'Coach' : 'Vous'}</Text>
                  <Text style={styles.historyMessage}>{h.message}</Text>
                  <Text style={styles.historyDate}>{new Date(h.dateAction).toLocaleString()}</Text>
                </View>
              </View>
            ))
          )}
        </View>

        <View style={styles.actionsContainer}>
          {inscription.statut === StatutInscription.APPROBATION_SPORTIF && (
            <TouchableOpacity style={[styles.actionBtn, { backgroundColor: colors.primary }]} onPress={handleAccepterContreProposition}>
              <Text style={[styles.actionBtnText, { color: '#000' }]}>Accepter la proposition</Text>
            </TouchableOpacity>
          )}

          {(inscription.statut === StatutInscription.NEGOCIATION_SPORTIF || inscription.statut === StatutInscription.APPROBATION_SPORTIF) && (
            <TouchableOpacity 
              style={[styles.actionBtn, { backgroundColor: colors.card, borderWidth: 1, borderColor: colors.primary }]}
              onPress={() => Alert.alert('Info', 'Pour proposer de nouvelles dates, veuillez naviguer vers l\'interface de modification (À implémenter)')}
            >
              <Text style={[styles.actionBtnText, { color: colors.primary }]}>Reproposer des dates</Text>
            </TouchableOpacity>
          )}

          {![StatutInscription.ACTIVE, StatutInscription.EN_ATTENTE_PAIEMENT, StatutInscription.ANNULEE, StatutInscription.REFUSEE, StatutInscription.TERMINEE, StatutInscription.EXPIREE].includes(inscription.statut) && (
            <TouchableOpacity style={[styles.actionBtn, { backgroundColor: '#FF6B6B20', borderWidth: 1, borderColor: '#FF6B6B' }]} onPress={handleAnnuler}>
              <Text style={[styles.actionBtnText, { color: '#FF6B6B' }]}>Annuler l'inscription</Text>
            </TouchableOpacity>
          )}
        </View>

      </ScrollView>
    </SafeAreaView>
  );
}

function makeStyles(colors: ReturnType<typeof useTheme>['colors']) {
  return StyleSheet.create({
    root: { flex: 1, backgroundColor: colors.background },
    center: { justifyContent: 'center', alignItems: 'center' },
    header: {
      flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
      paddingHorizontal: 20, paddingVertical: 15,
      borderBottomWidth: 1, borderBottomColor: colors.border,
    },
    backButton: { width: 40, height: 40, borderRadius: 20, backgroundColor: colors.card, justifyContent: 'center', alignItems: 'center' },
    headerTitle: { fontFamily: Fonts.bold, fontSize: 18, color: colors.text },
    content: { padding: 20, gap: 16, paddingBottom: 100 },
    card: { backgroundColor: colors.card, borderRadius: 16, padding: 16, borderWidth: 1, borderColor: colors.border },
    title: { fontFamily: Fonts.bold, fontSize: 18, color: colors.text, marginBottom: 4 },
    coachName: { fontFamily: Fonts.medium, fontSize: 14, color: colors.textMuted, marginBottom: 12 },
    statusBadge: { alignSelf: 'flex-start', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 12 },
    statusText: { fontFamily: Fonts.semiBold, fontSize: 13 },
    sectionTitle: { fontFamily: Fonts.bold, fontSize: 16, color: colors.text, marginBottom: 12 },
    seanceItem: { marginBottom: 10, paddingBottom: 10, borderBottomWidth: 1, borderBottomColor: colors.border },
    seanceTitle: { fontFamily: Fonts.semiBold, fontSize: 14, color: colors.text },
    seanceDate: { fontFamily: Fonts.medium, fontSize: 13, color: colors.primary, marginTop: 4 },
    historyItem: { flexDirection: 'row', marginBottom: 16 },
    historyDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: colors.primary, marginTop: 4, marginRight: 12 },
    historyContent: { flex: 1 },
    historyAuthor: { fontFamily: Fonts.bold, fontSize: 14, color: colors.text, marginBottom: 2 },
    historyMessage: { fontFamily: Fonts.regular, fontSize: 14, color: colors.textSecondary, marginBottom: 4 },
    historyDate: { fontFamily: Fonts.medium, fontSize: 11, color: colors.textMuted },
    actionsContainer: { gap: 12, marginTop: 10 },
    actionBtn: { paddingVertical: 14, borderRadius: 12, alignItems: 'center' },
    actionBtnText: { fontFamily: Fonts.bold, fontSize: 15 },
  });
}
