import { Fonts } from '@/constants/theme';
import { useTheme } from '@/context/theme';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useState, useEffect } from 'react';
import {
  Dimensions,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  ActivityIndicator,
} from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { WebView } from 'react-native-webview';
import { useTranslation } from 'react-i18next';
import { inscriptionsCoachService } from '@/api-service/coach-service/inscriptions-service/inscriptionsCoachService';
import { StatutInscription } from '@/models/inscriptions';

const { width } = Dimensions.get('window');

const mockClientsData: Record<string, any> = {
  '1': { name: 'Alex Dubois', status: 'En progression', avatar: 'A', progress: 75, programName: 'Prise de Masse Pro', programId: '1', isShared: false, totalSessions: 16, completedSessions: 12 },
  '2': { name: 'Sophie Martin', status: 'À relancer', avatar: 'S', progress: 40, programName: 'Summer Body', programId: '2', isShared: true, totalSessions: 10, completedSessions: 4 },
  '3': { name: 'Lucas Bernard', status: 'Objectif atteint', avatar: 'L', progress: 100, programName: 'Sèche Extreme', programId: '3', isShared: false, totalSessions: 20, completedSessions: 20 },
  '4': { name: 'Camille Leroy', status: 'En progression', avatar: 'C', progress: 60, programName: 'Full Body Débutant', programId: '4', isShared: true, totalSessions: 12, completedSessions: 7 },
  '5': { name: 'Thomas Petit', status: 'À relancer', avatar: 'T', progress: 20, programName: 'Force 5x5', programId: '5', isShared: false, totalSessions: 15, completedSessions: 3 },
};

const MENU_ITEMS = [
  { id: 'program', icon: 'clipboard-text-outline' as const, title: 'Programme Actuel', subtitle: 'Gérer et modifier son programme', route: '/(coach)/programme/program-detail' },
  { id: 'history', icon: 'time-outline' as const, title: 'Historique des séances', subtitle: 'Voir toutes les séances effectuées', route: '/(coach)/client/history' },
  { id: 'analytics', icon: 'analytics-outline' as const, title: 'Analyse détaillée', subtitle: 'Statistiques et évolution', route: '/(coach)/client/analytics' },
  { id: 'notes', icon: 'document-text-outline' as const, title: 'Notes du coach', subtitle: 'Vos observations personnelles', route: '/(coach)/client/notes' },
];

export default function ClientDetailScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const { colors } = useTheme();
  const { t } = useTranslation();
  const styles = makeStyles(colors);
  const [activeChartTab, setActiveChartTab] = useState('Completion');
  
  const [client, setClient] = useState<any>(mockClientsData[id as string] || mockClientsData['1']);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadClientData = async () => {
      try {
        setLoading(true);
        const list = await inscriptionsCoachService.getInscriptionsRecues();
        const found = list.find(i => String(i.id) === String(id) || String(i.sportifId) === String(id));
        if (found) {
          const seances = found.seancesPlanifiees || [];
          const totalSessions = seances.length || 12;
          const completedSessions = seances.filter(s => s.estValidee).length;
          const progress = totalSessions > 0 ? Math.round((completedSessions / totalSessions) * 100) : 0;
          
          setClient({
            id: found.id,
            sportifId: found.sportifId,
            name: found.sportifNomComplet || 'Sportif Inconnu',
            status: found.statut === StatutInscription.ACTIVE ? 'En progression' : found.statut === StatutInscription.TERMINEE ? 'Objectif atteint' : 'À relancer',
            avatar: (found.sportifNomComplet || 'S').charAt(0).toUpperCase(),
            progress: progress,
            programName: found.programmeTitre || 'Programme Sportif',
            programId: found.programmeId,
            isShared: false,
            totalSessions: totalSessions,
            completedSessions: completedSessions,
            raw: found
          });
        } else {
          const fallback = mockClientsData[id as string] || mockClientsData['1'];
          setClient(fallback);
        }
      } catch (err) {
        console.error("Erreur chargement client detail:", err);
        const fallback = mockClientsData[id as string] || mockClientsData['1'];
        setClient(fallback);
      } finally {
        setLoading(false);
      }
    };
    loadClientData();
  }, [id]);

  const avatarUrl = `https://ui-avatars.com/api/?name=${encodeURIComponent(client.name || 'S')}&background=00FF8820&color=00FF88&size=150`;

  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/(coach)/(coach-tabs)/clients');
    }
  };

  const chartData = React.useMemo(() => {
    switch (activeChartTab) {
      case 'Completion':
        return {
          labels: ['Sem 1', 'Sem 2', 'Sem 3', 'Sem 4', 'Sem 5'],
          data: [10, 25, 40, 55, client.progress || 75],
          title: `${client.progress || 75}%`,
          subtitle: 'Taux de complétion',
        };
      case 'Volume':
        return {
          labels: ['Sem 1', 'Sem 2', 'Sem 3', 'Sem 4', 'Sem 5'],
          data: [12000, 13500, 11000, 15000, 16200],
          title: '16.2t',
          subtitle: 'Volume total soulevé',
        };
      case 'Workouts':
        return {
          labels: ['Sem 1', 'Sem 2', 'Sem 3', 'Sem 4', 'Sem 5'],
          data: [2, 3, 2, 4, Math.max(1, Math.round((client.completedSessions || 12) / 4))],
          title: `${client.completedSessions || 14} Séances`,
          subtitle: 'Total du mois',
        };
      default:
        return { labels: [], data: [], title: '', subtitle: '' };
    }
  }, [activeChartTab, client]);

  const chartHtml = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
      <script src="https://cdn.jsdelivr.net/npm/chart.js"></script>
      <style>
        body { margin: 0; padding: 0; background-color: transparent; display: flex; justify-content: center; align-items: flex-end; height: 100vh; overflow: hidden; }
        canvas { width: 100% !important; height: 100% !important; }
      </style>
    </head>
    <body>
      <canvas id="myChart"></canvas>
      <script>
        const ctx = document.getElementById('myChart').getContext('2d');
        const gradient = ctx.createLinearGradient(0, 0, 0, 400);
        gradient.addColorStop(0, '${colors.primary}50');
        gradient.addColorStop(1, '${colors.primary}00');

        new Chart(ctx, {
          type: 'line',
          data: {
            labels: ${JSON.stringify(chartData.labels)},
            datasets: [{
              data: ${JSON.stringify(chartData.data)},
              borderColor: '${colors.primary}',
              backgroundColor: gradient,
              borderWidth: 3,
              pointBackgroundColor: '${colors.background}',
              pointBorderColor: '${colors.primary}',
              pointBorderWidth: 2,
              pointRadius: 4,
              pointHoverRadius: 6,
              fill: true,
              tension: 0.4
            }]
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
              legend: { display: false },
              tooltip: {
                backgroundColor: '${colors.card}',
                titleColor: '#888',
                bodyColor: '${colors.text}',
                borderColor: '${colors.border}',
                borderWidth: 1,
                displayColors: false,
                padding: 10,
                cornerRadius: 8,
              }
            },
            scales: {
              x: { display: false },
              y: { display: false, beginAtZero: true }
            },
            layout: {
              padding: { top: 10, bottom: 10, left: 10, right: 10 }
            }
          }
        });
      </script>
    </body>
    </html>
  `;

  return (
    <View style={styles.container}>
      <View style={styles.bgDecor}>
        <View style={styles.circle1} />
        <View style={styles.circle2} />
      </View>

      <SafeAreaView style={styles.safeArea} edges={['top']}>
        {/* Top Bar */}
        <Animated.View entering={FadeInDown.delay(100).duration(400)} style={styles.topBar}>
          <TouchableOpacity style={styles.backIcon} onPress={handleBack}>
            <Ionicons name="chevron-back" size={28} color={colors.text} />
          </TouchableOpacity>
          {loading && <ActivityIndicator size="small" color={colors.primary} style={{ marginLeft: 10 }} />}
        </Animated.View>

        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>

          {/* Header Section */}
          <Animated.View entering={FadeInDown.delay(200).duration(400)} style={styles.headerSection}>
            <View style={styles.avatarContainer}>
              <Image source={{ uri: avatarUrl }} style={styles.avatar} contentFit="cover" />
            </View>

            <Text style={[styles.profileName, { color: colors.text }]}>{client.name}</Text>
            <Text style={[styles.profileStatus, { color: colors.primary }]}>{client.status}</Text>

            {/* Stats Row */}
            <View style={styles.statsRow}>
              <View style={styles.statItem}>
                <Text style={[styles.statNumber, { color: colors.text }]}>{client.completedSessions}/{client.totalSessions}</Text>
                <Text style={styles.statLabel}>Séances</Text>
              </View>
              <View style={[styles.statDivider, { backgroundColor: colors.border }]} />
              <View style={styles.statItem}>
                <Text style={[styles.statNumber, { color: colors.text }]}>{client.progress}%</Text>
                <Text style={styles.statLabel}>Progression</Text>
              </View>
              <View style={[styles.statDivider, { backgroundColor: colors.border }]} />
              <View style={styles.statItem}>
                <Text style={[styles.statNumber, { color: colors.text, fontSize: 13 }]}>{client.isShared ? 'Partagé' : 'Perso'}</Text>
                <Text style={styles.statLabel}>Type</Text>
              </View>
            </View>

            {/* Action Buttons */}
            <View style={styles.actionsRow}>
              <TouchableOpacity 
                style={[styles.actionButton, { backgroundColor: colors.primary }]} 
                onPress={() => router.push({ pathname: '/(coach)/chat/[id]', params: { id: client.sportifId || id, clientName: client.name } } as any)}
              >
                <Text style={[styles.actionButtonText, { color: '#0D1317' }]}>Message</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={[styles.actionButton, { backgroundColor: colors.backgroundSecondary, borderColor: colors.border }]} 
                onPress={() => router.push({ pathname: '/(coach)/agenda/', params: { sportifId: client.sportifId, inscriptionId: client.id } } as any)}
              >
                <Text style={[styles.actionButtonText, { color: colors.text }]}>Planifier</Text>
              </TouchableOpacity>
            </View>
          </Animated.View>

          <Animated.View entering={FadeInDown.delay(300).duration(400)} style={[styles.sectionDivider, { backgroundColor: colors.border }]} />

          {/* Chart Section */}
          <Animated.View entering={FadeInDown.delay(400).duration(400)} style={styles.chartSection}>
            <Text style={styles.chartSectionSubtitle}>{chartData.subtitle}</Text>
            <Text style={[styles.chartSectionTitle, { color: colors.text }]}>{chartData.title}</Text>

            <View style={styles.chartContainer}>
              <WebView
                originWhitelist={['*']}
                source={{ html: chartHtml }}
                style={{ backgroundColor: 'transparent' }}
                scrollEnabled={false}
                showsHorizontalScrollIndicator={false}
                showsVerticalScrollIndicator={false}
              />
            </View>

            {/* Chart Tabs */}
            <View style={styles.chartTabsRow}>
              <TouchableOpacity
                style={[styles.chartTabPill, activeChartTab === 'Completion' && styles.chartTabPillActive, { borderColor: activeChartTab === 'Completion' ? colors.primary : colors.border, backgroundColor: activeChartTab === 'Completion' ? '#00FF8815' : colors.backgroundSecondary }]}
                onPress={() => setActiveChartTab('Completion')}
              >
                <Ionicons name="checkmark-circle-outline" size={16} color={activeChartTab === 'Completion' ? colors.primary : colors.textMuted} />
                <Text style={[styles.chartTabText, activeChartTab === 'Completion' && styles.chartTabTextActive, { color: activeChartTab === 'Completion' ? colors.primary : colors.textMuted }]}>
                  Complétion
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.chartTabPill, activeChartTab === 'Volume' && styles.chartTabPillActive, { borderColor: activeChartTab === 'Volume' ? colors.primary : colors.border, backgroundColor: activeChartTab === 'Volume' ? '#00FF8815' : colors.backgroundSecondary }]}
                onPress={() => setActiveChartTab('Volume')}
              >
                <Ionicons name="bar-chart-outline" size={16} color={activeChartTab === 'Volume' ? colors.primary : colors.textMuted} />
                <Text style={[styles.chartTabText, activeChartTab === 'Volume' && styles.chartTabTextActive, { color: activeChartTab === 'Volume' ? colors.primary : colors.textMuted }]}>
                  Volume
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.chartTabPill, activeChartTab === 'Workouts' && styles.chartTabPillActive, { borderColor: activeChartTab === 'Workouts' ? colors.primary : colors.border, backgroundColor: activeChartTab === 'Workouts' ? '#00FF8815' : colors.backgroundSecondary }]}
                onPress={() => setActiveChartTab('Workouts')}
              >
                <Ionicons name="analytics-outline" size={16} color={activeChartTab === 'Workouts' ? colors.primary : colors.textMuted} />
                <Text style={[styles.chartTabText, activeChartTab === 'Workouts' && styles.chartTabTextActive, { color: activeChartTab === 'Workouts' ? colors.primary : colors.textMuted }]}>
                  Séances
                </Text>
              </TouchableOpacity>
            </View>
          </Animated.View>

          <Animated.View entering={FadeInDown.delay(500).duration(400)} style={[styles.sectionDivider, { backgroundColor: colors.border }]} />

          {/* List Items */}
          <Animated.View entering={FadeInDown.delay(600).duration(400)} style={styles.listSection}>
            <View style={{ marginBottom: 8, paddingHorizontal: 4 }}>
               <Text style={{ fontFamily: Fonts.bold, fontSize: 18, color: colors.text }}>Menu du client</Text>
            </View>
            {MENU_ITEMS.map((item, index) => (
              <TouchableOpacity
                key={item.id}
                onPress={() => {
                  if (item.id === 'program') {
                    router.push({ pathname: '/(coach)/programme/program-detail', params: { id: String(client.programId || '1') } } as any);
                  } else if (item.id === 'history') {
                    router.push({ pathname: '/(coach)/client/history', params: { clientId: client.id } } as any);
                  } else {
                    router.push({ pathname: item.route as any, params: { clientId: client.id } } as any);
                  }
                }}
                style={[styles.listItem, { backgroundColor: colors.backgroundSecondary, borderColor: colors.border }]}
              >
                <View style={styles.listIconContainer}>
                  <Ionicons name={item.icon as any} size={24} color={colors.text} />
                </View>
                <View style={styles.listTextContainer}>
                  <Text style={[styles.listTitle, { color: colors.text }]}>{index === 0 ? client.programName : item.title}</Text>
                  <Text style={styles.listSubtitle}>{item.subtitle}</Text>
                </View>
                <Ionicons name="chevron-forward" size={20} color={colors.textMuted} />
              </TouchableOpacity>
            ))}
          </Animated.View>

          {/* Archive Client */}
          <Animated.View entering={FadeInDown.delay(700).duration(400)}>
            <TouchableOpacity style={styles.archiveButton} onPress={() => console.log('Archiver', id)}>
              <MaterialCommunityIcons name="account-remove-outline" size={20} color="#FF6B6B" />
              <Text style={styles.archiveText}>Archiver le client</Text>
            </TouchableOpacity>
          </Animated.View>

        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

function makeStyles(colors: ReturnType<typeof useTheme>['colors']) {
  return StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },
    bgDecor: { ...StyleSheet.absoluteFillObject, zIndex: 0, overflow: 'hidden' },
    circle1: { position: 'absolute', width: 300, height: 300, borderRadius: 150, top: -100, left: -100, backgroundColor: '#00ff8808' },
    circle2: { position: 'absolute', width: 250, height: 250, borderRadius: 125, bottom: 200, right: -100, backgroundColor: '#00ff8808' },
    safeArea: { flex: 1, zIndex: 1 },

    topBar: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, paddingTop: 10 },
    backIcon: { padding: 5, marginLeft: -5 },
    scrollContent: { paddingBottom: 40 },

    headerSection: { alignItems: 'center', paddingHorizontal: 20, marginTop: 10 },
    avatarContainer: { width: 96, height: 96, borderRadius: 48, overflow: 'hidden', marginBottom: 16, borderWidth: 2, borderColor: colors.primary },
    avatar: { width: '100%', height: '100%' },
    profileName: { fontFamily: Fonts.bold, fontSize: 24, marginBottom: 4 },
    profileStatus: { fontFamily: Fonts.semiBold, fontSize: 14, marginBottom: 20 },
    
    statsRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 24 },
    statItem: { alignItems: 'center', paddingHorizontal: 20 },
    statNumber: { fontFamily: Fonts.bold, fontSize: 18, marginBottom: 4 },
    statLabel: { color: colors.textMuted, fontFamily: Fonts.medium, fontSize: 13 },
    statDivider: { width: 1, height: 28 },
    
    actionsRow: { flexDirection: 'row', gap: 12, marginBottom: 10 },
    actionButton: { paddingHorizontal: 24, paddingVertical: 12, borderRadius: 20, borderWidth: 1, borderColor: 'transparent' },
    actionButtonText: { fontFamily: Fonts.semiBold, fontSize: 14 },
    
    sectionDivider: { height: 1, marginVertical: 24 },
    
    chartSection: { paddingHorizontal: 20 },
    chartSectionSubtitle: { color: colors.textMuted, fontFamily: Fonts.semiBold, fontSize: 13 },
    chartSectionTitle: { fontFamily: Fonts.bold, fontSize: 28, marginTop: 4, marginBottom: 24 },
    chartContainer: { height: 120, justifyContent: 'flex-end', marginBottom: 24 },
    
    chartTabsRow: { flexDirection: 'row', gap: 10 },
    chartTabPill: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 10, borderRadius: 20, borderWidth: 1, gap: 6 },
    chartTabPillActive: {},
    chartTabText: { fontFamily: Fonts.medium, fontSize: 13 },
    chartTabTextActive: { fontFamily: Fonts.bold },

    listSection: { paddingHorizontal: 20, gap: 12 },
    listItem: { flexDirection: 'row', alignItems: 'center', padding: 16, borderRadius: 16, borderWidth: 1 },
    listIconContainer: { width: 44, height: 44, borderRadius: 12, backgroundColor: 'rgba(255,255,255,0.05)', alignItems: 'center', justifyContent: 'center', marginRight: 16 },
    listTextContainer: { flex: 1 },
    listTitle: { fontFamily: Fonts.bold, fontSize: 15, marginBottom: 4 },
    listSubtitle: { color: colors.textMuted, fontFamily: Fonts.regular, fontSize: 13 },

    archiveButton: { marginHorizontal: 20, marginTop: 30, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingVertical: 16, backgroundColor: 'rgba(255, 107, 107, 0.1)', borderRadius: 16, borderWidth: 1, borderColor: 'rgba(255, 107, 107, 0.2)' },
    archiveText: { color: '#FF6B6B', fontSize: 15, fontFamily: Fonts.bold },
  });
}
