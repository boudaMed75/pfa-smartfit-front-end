import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, ActivityIndicator, TouchableOpacity, Alert, TextInput } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '@/context/theme';
import { Fonts } from '@/constants/theme';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { inscriptionsCoachService } from '@/api-service/coach-service/inscriptions-service/inscriptionsCoachService';
import { seanceEntrainementCoachService } from '@/api-service/coach-service/seanceEntrainementCoachService';
import { InscriptionCoachResponse, StatutInscription, SeancePlanifieeDto } from '@/models/inscriptions';

export default function CoachInscriptionDetailScreen() {
  const { colors } = useTheme();
  const styles = makeStyles(colors);
  const router = useRouter();
  const params = useLocalSearchParams();
  const inscriptionId = Array.isArray(params.id) ? params.id[0] : params.id;
  const programmeId = Array.isArray(params.programmeId) ? params.programmeId[0] : params.programmeId;

  const [inscription, setInscription] = useState<InscriptionCoachResponse | null>(null);
  const [historique, setHistorique] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Contre-proposition state
  const [propositions, setPropositions] = useState<Record<string, { jourSemaine: number, heurePrevue: string }>>({});
  const [motifRefus, setMotifRefus] = useState('');

  const loadData = async () => {
    if (!inscriptionId || !programmeId) return;
    try {
      setLoading(true);
      const demandes = await inscriptionsCoachService.getDemandesParProgramme(programmeId);
      const found = demandes.find(i => i.id === inscriptionId);
      if (found) {
        setInscription(found);
        
        // Init propositions
        const initialProps: any = {};
        if (found.seancesPlanifiees) {
          found.seancesPlanifiees.forEach(sp => {
            initialProps[sp.id!] = {
              jourSemaine: sp.jourSemaine || 1,
              heurePrevue: sp.heurePrevue || '09:00:00'
            };
          });
        }
        setPropositions(initialProps);

        const hist = await inscriptionsCoachService.getHistorique(inscriptionId);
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
  }, [inscriptionId, programmeId]);

  const handleAccepter = async () => {
    if (!inscriptionId) return;
    try {
      await inscriptionsCoachService.traiterInscription(inscriptionId, { statut: StatutInscription.NEGOCIATION_SPORTIF });
      Alert.alert('Succès', 'Inscription acceptée.');
      router.back();
    } catch (err: any) {
      Alert.alert('Erreur', err.serverMessage || 'Impossible d\'accepter.');
    }
  };

  const handleAccepterSansNegociation = async () => {
    if (!inscriptionId) return;
    try {
      setLoading(true);
      await inscriptionsCoachService.accepterSansNegociation(inscriptionId, "Programme et séances acceptés directement par le coach sans négociation.");
      try {
        await seanceEntrainementCoachService.genererPlanningComplet(inscriptionId);
      } catch (e) {
        console.log("Planning info ou déjà généré:", e);
      }
      Alert.alert('Succès', 'Le programme, les séances et les dates ont été acceptés et générés directement avec succès !');
      router.back();
    } catch (err: any) {
      setLoading(false);
      Alert.alert('Erreur', err.serverMessage || err.message || 'Impossible d\'accepter sans négociation.');
    }
  };

  const handleRefuserDefinitivement = async () => {
    if (!inscriptionId) return;
    try {
      await inscriptionsCoachService.refuserDefinitivement(inscriptionId, motifRefus);
      Alert.alert('Succès', 'Inscription refusée définitivement.');
      router.back();
    } catch (err: any) {
      Alert.alert('Erreur', err.serverMessage || 'Impossible de refuser.');
    }
  };

  const handleContreProposer = async () => {
    if (!inscriptionId || !inscription) return;
    
    const requestPropositions = Object.keys(propositions).map(spId => ({
      seancePlanifieeId: spId,
      jourSemaine: propositions[spId].jourSemaine,
      heurePrevue: propositions[spId].heurePrevue.length === 5 ? propositions[spId].heurePrevue + ':00' : propositions[spId].heurePrevue
    }));

    try {
      await inscriptionsCoachService.contreProposer(inscriptionId, { propositions: requestPropositions });
      Alert.alert('Succès', 'Contre-proposition envoyée au sportif.');
      router.back();
    } catch (err: any) {
      Alert.alert('Erreur', err.serverMessage || 'Impossible de contre-proposer.');
    }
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
        <Text style={{ color: colors.text }}>Demande introuvable.</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.root} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Détail de la demande</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.card}>
          <Text style={styles.title}>{inscription.sportifNomComplet}</Text>
          {inscription.messageClient && (
             <View style={styles.messageBox}>
               <Text style={styles.messageBoxText}>"{inscription.messageClient}"</Text>
             </View>
          )}
          <View style={[styles.statusBadge, { backgroundColor: getStatusColor(inscription.statut) + '20', marginTop: 10 }]}>
            <Text style={[styles.statusText, { color: getStatusColor(inscription.statut) }]}>
              {inscription.statut.replace('_', ' ')}
            </Text>
          </View>
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Acceptation Directe (Sans Négociation)</Text>
          <Text style={{ color: colors.textSecondary, fontSize: 13, marginBottom: 12 }}>
            Valider automatiquement le programme et toutes ses séances pour ce sportif sans passer par la phase de négociation de dates.
          </Text>
          <TouchableOpacity style={[styles.actionBtn, { backgroundColor: '#00FF88' }]} onPress={handleAccepterSansNegociation}>
            <Text style={[styles.actionBtnText, { color: '#000' }]}>Accepter sans négociation</Text>
          </TouchableOpacity>
        </View>

        {inscription.seancesPlanifiees && inscription.seancesPlanifiees.length > 0 && (
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Gérer les dates (Contre-Proposition)</Text>
            {inscription.seancesPlanifiees.map(sp => {
               const currentProp = propositions[sp.id!];
               if (!currentProp) return null;
               return (
                 <View key={sp.id} style={styles.seanceItem}>
                   <Text style={styles.seanceTitle}>{sp.titreSeance}</Text>
                   <Text style={styles.seanceDate}>Proposé : Jour {sp.jourSemaine} à {sp.heurePrevue?.substring(0, 5)}</Text>
                   
                   <Text style={styles.inputLabel}>Nouveau jour (1=Lundi, 7=Dimanche)</Text>
                   <TextInput
                      style={styles.textInput}
                      keyboardType="numeric"
                      value={currentProp.jourSemaine.toString()}
                      onChangeText={(t) => setPropositions(prev => ({ ...prev, [sp.id!]: { ...prev[sp.id!], jourSemaine: parseInt(t) || 1 } }))}
                   />
                   
                   <Text style={styles.inputLabel}>Nouvelle Heure (HH:MM)</Text>
                   <TextInput
                      style={styles.textInput}
                      value={currentProp.heurePrevue.substring(0,5)}
                      onChangeText={(t) => setPropositions(prev => ({ ...prev, [sp.id!]: { ...prev[sp.id!], heurePrevue: t } }))}
                   />
                 </View>
               );
            })}
            
            <TouchableOpacity style={[styles.actionBtn, { backgroundColor: colors.primary, marginTop: 10 }]} onPress={handleContreProposer}>
              <Text style={[styles.actionBtnText, { color: '#000' }]}>Envoyer la contre-proposition</Text>
            </TouchableOpacity>
          </View>
        )}

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Refus Définitif</Text>
          <TextInput
              style={[styles.textInput, { height: 80, textAlignVertical: 'top' }]}
              placeholder="Motif du refus (optionnel)"
              placeholderTextColor={colors.textMuted}
              multiline
              value={motifRefus}
              onChangeText={setMotifRefus}
          />
          <TouchableOpacity style={[styles.actionBtn, { backgroundColor: '#FF6B6B20', borderColor: '#FF6B6B', borderWidth: 1, marginTop: 10 }]} onPress={handleRefuserDefinitivement}>
              <Text style={[styles.actionBtnText, { color: '#FF6B6B' }]}>Refuser l'inscription</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Historique de Négociation</Text>
          {historique.length === 0 ? (
            <Text style={{ color: colors.textMuted }}>Aucun historique.</Text>
          ) : (
            historique.map(h => (
              <View key={h.id} style={styles.historyItem}>
                <View style={styles.historyDot} />
                <View style={styles.historyContent}>
                  <Text style={styles.historyAuthor}>{h.typeAuteur === 'COACH' ? 'Vous' : 'Sportif'}</Text>
                  <Text style={styles.historyMessage}>{h.message}</Text>
                  <Text style={styles.historyDate}>{new Date(h.dateAction).toLocaleString()}</Text>
                </View>
              </View>
            ))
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
    messageBox: { padding: 10, backgroundColor: colors.backgroundSecondary, borderRadius: 8, marginTop: 10 },
    messageBoxText: { fontFamily: Fonts.regular, fontSize: 13, color: colors.textSecondary, fontStyle: 'italic' },
    statusBadge: { alignSelf: 'flex-start', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 12 },
    statusText: { fontFamily: Fonts.semiBold, fontSize: 13 },
    sectionTitle: { fontFamily: Fonts.bold, fontSize: 16, color: colors.text, marginBottom: 12 },
    seanceItem: { marginBottom: 15, paddingBottom: 15, borderBottomWidth: 1, borderBottomColor: colors.border },
    seanceTitle: { fontFamily: Fonts.semiBold, fontSize: 14, color: colors.text },
    seanceDate: { fontFamily: Fonts.medium, fontSize: 13, color: colors.primary, marginTop: 4, marginBottom: 10 },
    inputLabel: { fontFamily: Fonts.medium, fontSize: 12, color: colors.textMuted, marginBottom: 4 },
    textInput: { backgroundColor: colors.backgroundSecondary, color: colors.text, borderWidth: 1, borderColor: colors.border, borderRadius: 8, paddingHorizontal: 12, paddingVertical: 10, fontSize: 14, marginBottom: 10 },
    historyItem: { flexDirection: 'row', marginBottom: 16 },
    historyDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: colors.primary, marginTop: 4, marginRight: 12 },
    historyContent: { flex: 1 },
    historyAuthor: { fontFamily: Fonts.bold, fontSize: 14, color: colors.text, marginBottom: 2 },
    historyMessage: { fontFamily: Fonts.regular, fontSize: 14, color: colors.textSecondary, marginBottom: 4 },
    historyDate: { fontFamily: Fonts.medium, fontSize: 11, color: colors.textMuted },
    actionBtn: { paddingVertical: 14, borderRadius: 12, alignItems: 'center' },
    actionBtnText: { fontFamily: Fonts.bold, fontSize: 15 },
  });
}
