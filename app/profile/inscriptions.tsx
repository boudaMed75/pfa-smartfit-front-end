import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, FlatList, ActivityIndicator, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '@/context/theme';
import { Fonts } from '@/constants/theme';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { inscriptionsClientService } from '@/api-service/sportif/inscriptions-service/inscriptionsClientService';
import { InscriptionClientResponse, StatutInscription } from '@/models/inscriptions';

export default function MesInscriptionsScreen() {
  const { colors } = useTheme();
  const styles = makeStyles(colors);
  const router = useRouter();

  const [inscriptions, setInscriptions] = useState<InscriptionClientResponse[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchInscriptions = async () => {
      try {
        const data = await inscriptionsClientService.getMesInscriptions();
        setInscriptions(data);
      } catch (error) {
        console.error('Failed to fetch inscriptions:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchInscriptions();
  }, []);

  const getStatusColor = (status: StatutInscription) => {
    switch (status) {
      case StatutInscription.ACTIVE: return '#4CAF50';
      case StatutInscription.EN_ATTENTE_COACH: return '#FF9800';
      case StatutInscription.NEGOCIATION_SPORTIF: return '#03A9F4';
      case StatutInscription.NEGOCIATION_COACH: return '#9C27B0';
      case StatutInscription.EN_ATTENTE_PAIEMENT: return '#FFC107';
      case StatutInscription.REFUSEE: return '#F44336';
      case StatutInscription.TERMINEE: return '#9E9E9E';
      case StatutInscription.ANNULEE: return '#607D8B';
      default: return colors.textMuted;
    }
  };

  const renderItem = ({ item }: { item: InscriptionClientResponse }) => (
    <TouchableOpacity 
      style={styles.card}
      onPress={() => router.push({ pathname: '/profile/inscription-detail', params: { id: item.id } })}
    >
      <View style={styles.cardHeader}>
        <Text style={styles.programTitle}>{item.programmeTitre}</Text>
        <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.statut) + '20' }]}>
          <Text style={[styles.statusText, { color: getStatusColor(item.statut) }]}>
            {item.statut.replace('_', ' ')}
          </Text>
        </View>
      </View>
      <Text style={styles.coachName}>Coach : {item.coachNomComplet}</Text>
      {item.dateDemande && (
        <Text style={styles.dateText}>Demandé le : {new Date(item.dateDemande).toLocaleDateString()}</Text>
      )}
      {item.reponseCoach && (
        <View style={styles.responseBox}>
          <Text style={styles.responseLabel}>Réponse du coach :</Text>
          <Text style={styles.responseText}>{item.reponseCoach}</Text>
        </View>
      )}
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.root} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Mes Inscriptions</Text>
        <View style={{ width: 40 }} />
      </View>

      {loading ? (
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      ) : inscriptions.length === 0 ? (
        <View style={styles.centerContainer}>
          <Ionicons name="calendar-outline" size={64} color={colors.textMuted} style={{ marginBottom: 15 }} />
          <Text style={styles.emptyText}>Vous n'avez pas encore d'inscriptions.</Text>
          <TouchableOpacity style={styles.exploreButton} onPress={() => router.push('/(tabs)')}>
            <Text style={styles.exploreButtonText}>Explorer les programmes</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={inscriptions}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          contentContainerStyle={styles.listContent}
        />
      )}
    </SafeAreaView>
  );
}

function makeStyles(colors: ReturnType<typeof useTheme>['colors']) {
  return StyleSheet.create({
    root: {
      flex: 1,
      backgroundColor: colors.background,
    },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: 20,
      paddingVertical: 15,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },
    backButton: {
      width: 40,
      height: 40,
      borderRadius: 20,
      backgroundColor: colors.card,
      justifyContent: 'center',
      alignItems: 'center',
    },
    headerTitle: {
      fontFamily: Fonts.bold,
      fontSize: 18,
      color: colors.text,
    },
    centerContainer: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      padding: 20,
    },
    emptyText: {
      fontFamily: Fonts.medium,
      fontSize: 16,
      color: colors.textMuted,
      textAlign: 'center',
      marginBottom: 20,
    },
    exploreButton: {
      backgroundColor: colors.primary,
      paddingHorizontal: 24,
      paddingVertical: 12,
      borderRadius: 25,
    },
    exploreButtonText: {
      fontFamily: Fonts.semiBold,
      color: colors.primaryText,
      fontSize: 15,
    },
    listContent: {
      padding: 20,
      gap: 15,
    },
    card: {
      backgroundColor: colors.card,
      borderRadius: 16,
      padding: 16,
      borderWidth: 1,
      borderColor: colors.border,
    },
    cardHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'flex-start',
      marginBottom: 8,
    },
    programTitle: {
      fontFamily: Fonts.bold,
      fontSize: 16,
      color: colors.text,
      flex: 1,
      marginRight: 10,
    },
    statusBadge: {
      paddingHorizontal: 10,
      paddingVertical: 4,
      borderRadius: 12,
    },
    statusText: {
      fontFamily: Fonts.semiBold,
      fontSize: 12,
    },
    coachName: {
      fontFamily: Fonts.medium,
      fontSize: 14,
      color: colors.textMuted,
      marginBottom: 4,
    },
    dateText: {
      fontFamily: Fonts.regular,
      fontSize: 13,
      color: colors.textMuted,
    },
    responseBox: {
      marginTop: 12,
      padding: 10,
      backgroundColor: colors.backgroundSecondary,
      borderRadius: 8,
    },
    responseLabel: {
      fontFamily: Fonts.semiBold,
      fontSize: 13,
      color: colors.text,
      marginBottom: 2,
    },
    responseText: {
      fontFamily: Fonts.regular,
      fontSize: 13,
      color: colors.textMuted,
    },
  });
}
