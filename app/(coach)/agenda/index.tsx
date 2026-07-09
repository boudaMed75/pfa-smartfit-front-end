import React, { useState, useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Dimensions, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { MaterialCommunityIcons, Ionicons } from '@expo/vector-icons';
import { Fonts } from '@/constants/theme';
import { useTheme } from '@/context/theme';
import Animated, { FadeInDown, FadeInRight } from 'react-native-reanimated';
import { Image } from 'expo-image';
import { inscriptionsCoachService } from '@/api-service/coach-service/inscriptions-service/inscriptionsCoachService';

const { width } = Dimensions.get('window');

const generateDays = (numDays: number = 14) => {
  const days = [];
  const today = new Date();
  const dayNames = ['Dim', 'Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam'];
  const monthNames = ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Juin', 'Juil', 'Aoû', 'Sep', 'Oct', 'Nov', 'Déc'];

  for (let i = -2; i < numDays - 2; i++) {
    const d = new Date(today);
    d.setDate(today.getDate() + i);
    days.push({
      dateObj: d,
      dayName: dayNames[d.getDay()],
      dateNumber: d.getDate(),
      monthName: monthNames[d.getMonth()],
      isToday: i === 0,
    });
  }
  return days;
};

const DAY_OF_WEEK_MAP: Record<number, string> = {
  0: 'SUNDAY',
  1: 'MONDAY',
  2: 'TUESDAY',
  3: 'WEDNESDAY',
  4: 'THURSDAY',
  5: 'FRIDAY',
  6: 'SATURDAY'
};

const mockSessions: Record<number, any[]> = {
  [new Date().getDate()]: [
    { id: '1', client: 'Alice Dubois', type: 'Musculation', timeStart: '10:00', timeEnd: '11:00', status: 'completed', avatar: 'https://ui-avatars.com/api/?name=Alice+Dubois&background=00FF8820&color=00FF88' },
    { id: '2', client: 'Thomas Lemaire', type: 'Cardio HIIT', timeStart: '14:30', timeEnd: '15:30', status: 'upcoming', avatar: 'https://ui-avatars.com/api/?name=Thomas+Lemaire&background=00FF8820&color=00FF88' },
    { id: '3', client: 'Julie Martin', type: 'Yoga / Mobilité', timeStart: '17:00', timeEnd: '18:00', status: 'upcoming', avatar: 'https://ui-avatars.com/api/?name=Julie+Martin&background=00FF8820&color=00FF88' },
  ],
};

export default function AgendaScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const styles = makeStyles(colors);
  const { t } = useTranslation();
  
  const [days, setDays] = useState(generateDays(14));
  const [selectedDateObj, setSelectedDateObj] = useState(days.find(d => d.isToday)?.dateObj || new Date());
  const scrollViewRef = useRef<ScrollView>(null);

  const [inscriptions, setInscriptions] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setTimeout(() => {
      scrollViewRef.current?.scrollTo({ x: 120, animated: true });
    }, 500);

    const fetchAgenda = async () => {
      try {
        setLoading(true);
        const data = await inscriptionsCoachService.getInscriptionsRecues();
        if (Array.isArray(data)) {
          setInscriptions(data);
        }
      } catch (err) {
        console.log("Erreur chargement agenda coach", err);
      } finally {
        setLoading(false);
      }
    };
    fetchAgenda();
  }, []);

  const activeDayNumber = selectedDateObj.getDate();
  const dayOfWeekStr = DAY_OF_WEEK_MAP[selectedDateObj.getDay()];

  const apiSessions = React.useMemo(() => {
    const list: any[] = [];
    inscriptions.forEach(inc => {
      const seances = inc.seancesPlanifiees || [];
      seances.forEach((s: any) => {
        if (s.jourSemaine === dayOfWeekStr) {
          list.push({
            id: s.id || Math.random().toString(),
            client: s.sportifNomComplet || inc.sportifNomComplet || 'Sportif Inconnu',
            type: s.seanceTitre || inc.programmeTitre || 'Entraînement',
            timeStart: (s.heurePrevue || '10:00:00').substring(0, 5),
            timeEnd: '11:00',
            status: (s.estValidee || s.estCompletee) ? 'completed' : 'upcoming',
            avatar: `https://ui-avatars.com/api/?name=${encodeURIComponent(s.sportifNomComplet || inc.sportifNomComplet || 'S')}&background=00FF8820&color=00FF88`
          });
        }
      });
    });
    return list;
  }, [inscriptions, dayOfWeekStr]);

  const currentSessions = apiSessions.length > 0 ? apiSessions : (mockSessions[activeDayNumber] || []);

  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/(coach)/(coach-tabs)');
    }
  };

  return (
    <SafeAreaView style={styles.root} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <TouchableOpacity onPress={handleBack} style={styles.iconBtn}>
            <Ionicons name="chevron-back" size={28} color={colors.text} />
          </TouchableOpacity>
          <View>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <Text style={styles.headerTitle}>{t('coach.agenda.title', 'Mon Agenda')}</Text>
              {loading && <ActivityIndicator size="small" color={colors.primary} />}
            </View>
            <Text style={styles.headerSubtitle}>{selectedDateObj.toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' })}</Text>
          </View>
        </View>
        <View style={styles.headerRight}>
          <TouchableOpacity style={styles.iconBtn}>
            <Ionicons name="search-outline" size={24} color={colors.text} />
          </TouchableOpacity>
          <TouchableOpacity style={styles.iconBtn}>
            <Ionicons name="calendar-outline" size={24} color={colors.text} />
          </TouchableOpacity>
        </View>
      </View>

      {/* Horizontal Calendar Strip */}
      <View style={styles.calendarContainer}>
        <ScrollView 
          ref={scrollViewRef}
          horizontal 
          showsHorizontalScrollIndicator={false} 
          contentContainerStyle={styles.calendarScroll}
        >
          {days.map((d, index) => {
            const isSelected = selectedDateObj.getDate() === d.dateNumber && selectedDateObj.getMonth() === d.dateObj.getMonth();
            return (
              <TouchableOpacity
                key={index}
                style={[styles.dayCard, isSelected && { backgroundColor: colors.primary, borderColor: colors.primary }]}
                onPress={() => setSelectedDateObj(d.dateObj)}
                activeOpacity={0.7}
              >
                <Text style={[styles.dayName, isSelected && { color: colors.background }]}>{d.dayName}</Text>
                <Text style={[styles.dayNumber, isSelected && { color: colors.background }]}>{d.dateNumber}</Text>
                {d.isToday && !isSelected && <View style={[styles.todayDot, { backgroundColor: colors.primary }]} />}
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {/* Sessions Timeline */}
      <ScrollView style={styles.sessionsWrapper} contentContainerStyle={{ paddingBottom: 120 }}>
        {currentSessions.length > 0 ? (
          currentSessions.map((session, index) => (
            <Animated.View 
              entering={FadeInRight.delay(index * 100).duration(400)} 
              key={session.id} 
              style={styles.timelineRow}
            >
              {/* Left Time Column */}
              <View style={styles.timeColumn}>
                <Text style={styles.timeText}>{session.timeStart}</Text>
                <View style={styles.timelineLine}>
                  <View style={[styles.timelineDot, session.status === 'completed' && { backgroundColor: colors.primary, borderColor: colors.primary }]} />
                </View>
                <Text style={styles.timeTextMuted}>{session.timeEnd}</Text>
              </View>

              {/* Right Card Column */}
              <TouchableOpacity 
                style={styles.sessionCard}
                onPress={() => router.push(`/seance/${session.id}` as any)}
                activeOpacity={0.8}
              >
                <View style={styles.cardHeader}>
                  <View style={styles.clientInfo}>
                    <Image source={{ uri: session.avatar }} style={styles.clientAvatar} />
                    <View>
                      <Text style={styles.clientName}>{session.client}</Text>
                      <Text style={styles.sessionType}>{session.type}</Text>
                    </View>
                  </View>
                  <TouchableOpacity style={styles.moreBtn}>
                    <Ionicons name="ellipsis-horizontal" size={20} color={colors.textMuted} />
                  </TouchableOpacity>
                </View>

                <View style={styles.cardFooter}>
                  <View style={[styles.statusBadge, session.status === 'completed' && { backgroundColor: 'rgba(0,255,136,0.1)' }]}>
                    <Text style={[styles.statusText, session.status === 'completed' && { color: colors.primary }]}>
                      {session.status === 'completed' ? t('coach.agenda.completed', 'Terminée') : t('coach.agenda.upcoming', 'À venir')}
                    </Text>
                  </View>
                  <MaterialCommunityIcons name="chevron-right" size={22} color={colors.textMuted} />
                </View>
              </TouchableOpacity>
            </Animated.View>
          ))
        ) : (
          <Animated.View entering={FadeInDown.duration(400)} style={styles.emptyState}>
            <View style={styles.emptyIconContainer}>
              <Ionicons name="calendar-clear-outline" size={48} color={colors.textMuted} />
            </View>
            <Text style={styles.emptyStateTitle}>{t('coach.agenda.emptyTitle', 'Aucune séance')}</Text>
            <Text style={styles.emptyStateText}>{t('coach.agenda.emptyText', 'Vous n\'avez pas de séance prévue pour ce jour. Profitez-en pour vous reposer ou planifier de nouvelles séances.')}</Text>
            
            <TouchableOpacity style={styles.emptyStateBtn} onPress={() => router.push('/seance/create' as any)}>
              <Text style={styles.emptyStateBtnText}>{t('coach.agenda.planBtn', 'Planifier une séance')}</Text>
            </TouchableOpacity>
          </Animated.View>
        )}
      </ScrollView>

      {/* FAB - Add Session */}
      <TouchableOpacity 
        style={styles.fab}
        onPress={() => router.push('/seance/create' as any)}
        activeOpacity={0.8}
      >
        <MaterialCommunityIcons name="plus" size={28} color={colors.background} />
      </TouchableOpacity>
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
    paddingHorizontal: 10,
    paddingVertical: 10,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  iconBtn: {
    padding: 8,
  },
  headerTitle: {
    fontSize: 22,
    fontFamily: Fonts.bold,
    color: colors.text,
  },
  headerSubtitle: {
    fontSize: 13,
    fontFamily: Fonts.medium,
    color: colors.textMuted,
    textTransform: 'capitalize',
  },
  calendarContainer: {
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: colors.sectionDivider || colors.border,
    backgroundColor: colors.background,
  },
  calendarScroll: {
    paddingHorizontal: 20,
    gap: 12,
  },
  dayCard: {
    alignItems: 'center',
    justifyContent: 'center',
    width: 62,
    height: 85,
    borderRadius: 20,
    backgroundColor: colors.backgroundSecondary,
    borderWidth: 1,
    borderColor: colors.border,
  },
  dayName: {
    fontSize: 13,
    fontFamily: Fonts.medium,
    color: colors.textMuted,
    marginBottom: 4,
  },
  dayNumber: {
    fontSize: 22,
    fontFamily: Fonts.bold,
    color: colors.text,
  },
  todayDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    position: 'absolute',
    bottom: 8,
  },
  sessionsWrapper: {
    flex: 1,
    paddingTop: 20,
  },
  timelineRow: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    marginBottom: 25,
  },
  timeColumn: {
    width: 65,
    alignItems: 'center',
  },
  timeText: {
    fontSize: 14,
    fontFamily: Fonts.bold,
    color: colors.text,
  },
  timeTextMuted: {
    fontSize: 13,
    fontFamily: Fonts.medium,
    color: colors.textMuted,
  },
  timelineLine: {
    flex: 1,
    width: 2,
    backgroundColor: colors.border,
    marginVertical: 6,
    alignItems: 'center',
  },
  timelineDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: colors.background,
    borderWidth: 2,
    borderColor: colors.border,
    marginTop: 4,
  },
  sessionCard: {
    flex: 1,
    backgroundColor: colors.backgroundSecondary,
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: colors.border,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  clientInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  clientAvatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.border,
  },
  clientName: {
    fontSize: 16,
    fontFamily: Fonts.bold,
    color: colors.text,
  },
  sessionType: {
    fontSize: 13,
    fontFamily: Fonts.medium,
    color: colors.textMuted,
  },
  moreBtn: {
    padding: 4,
  },
  cardFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 153, 0, 0.1)',
  },
  statusText: {
    fontSize: 12,
    fontFamily: Fonts.bold,
    color: '#FF9900',
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 40,
    paddingTop: 40,
  },
  emptyIconContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: colors.backgroundSecondary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
    borderWidth: 1,
    borderColor: colors.border,
  },
  emptyStateTitle: {
    fontSize: 20,
    fontFamily: Fonts.bold,
    color: colors.text,
    marginBottom: 8,
  },
  emptyStateText: {
    fontSize: 14,
    fontFamily: Fonts.regular,
    color: colors.textMuted,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 24,
  },
  emptyStateBtn: {
    backgroundColor: colors.primary,
    paddingHorizontal: 24,
    paddingVertical: 14,
    borderRadius: 20,
  },
  emptyStateBtnText: {
    color: '#0D1317',
    fontFamily: Fonts.bold,
    fontSize: 15,
  },
  fab: {
    position: 'absolute',
    bottom: 30,
    right: 20,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
});
