import React, { useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useTheme } from '@/context/theme';
import { Fonts } from '@/constants/theme';

type Notification = {
  id: string;
  title: string;
  description: string;
  time: string;
  isRead: boolean;
  icon: string;
  color: string;
};

const mockNotifications: Notification[] = [
  {
    id: '1',
    title: 'Nouveau record !',
    description: 'Félicitations, vous avez soulevé 100kg au développé couché aujourd\'hui.',
    time: 'Il y a 2 heures',
    isRead: false,
    icon: 'trophy-outline',
    color: '#FFD93D'
  },
  {
    id: '2',
    title: 'Mise à jour du programme',
    description: 'Votre coach a ajouté de nouveaux exercices pour votre séance de demain.',
    time: 'Il y a 4 heures',
    isRead: false,
    icon: 'clipboard-text-outline',
    color: '#44AAFF'
  },
  {
    id: '3',
    title: 'Rappel de séance',
    description: 'N\'oubliez pas votre séance "Leg Day" prévue ce soir à 18h00.',
    time: 'Il y a 1 jour',
    isRead: false,
    icon: 'calendar-clock-outline',
    color: '#FF6B6B'
  },
  {
    id: '4',
    title: 'Objectif hebdomadaire atteint',
    description: 'Vous avez complété 4 séances cette semaine. Continuez comme ça !',
    time: 'Il y a 2 jours',
    isRead: true,
    icon: 'star-outline',
    color: '#00FF88'
  },
  {
    id: '5',
    title: 'Bienvenue sur Lyfta !',
    description: 'Votre compte a été configuré avec succès. Prêt à transpirer ?',
    time: 'Il y a 1 semaine',
    isRead: true,
    icon: 'hand-wave-outline',
    color: '#A020F0'
  },
];

export default function NotificationsScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const styles = makeStyles(colors);
  
  const [activeFilter, setActiveFilter] = useState<'All' | 'Unread'>('All');
  
  const filteredNotifications = mockNotifications.filter(
    (notif) => activeFilter === 'All' || !notif.isRead
  );

  return (
    <View style={styles.container}>
      {/* Background Decorations */}
      <View style={styles.bgDecor}>
        <View style={styles.circle1} />
        <View style={styles.circle2} />
      </View>

      <SafeAreaView style={styles.safeArea} edges={['top']}>
        {/* Header */}
        <Animated.View entering={FadeInDown.delay(100).duration(400)} style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <MaterialCommunityIcons name="arrow-left" size={24} color={colors.text} />
          </TouchableOpacity>
          <View style={styles.headerTextContainer}>
            <Text style={styles.title}>Notifications</Text>
            <TouchableOpacity>
              <Text style={styles.markAllRead}>Tout marquer lu</Text>
            </TouchableOpacity>
          </View>
        </Animated.View>

        {/* Filters */}
        <Animated.View entering={FadeInDown.delay(200).duration(400)} style={styles.filtersContainer}>
          <TouchableOpacity
            style={[styles.filterButton, activeFilter === 'All' && { backgroundColor: colors.primary }]}
            onPress={() => setActiveFilter('All')}
          >
            <Text style={[styles.filterText, activeFilter === 'All' ? { color: colors.background } : { color: colors.textMuted }]}>
              Toutes
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.filterButton, activeFilter === 'Unread' && { backgroundColor: colors.primary }]}
            onPress={() => setActiveFilter('Unread')}
          >
            <Text style={[styles.filterText, activeFilter === 'Unread' ? { color: colors.background } : { color: colors.textMuted }]}>
              Non lues
            </Text>
            {mockNotifications.filter(n => !n.isRead).length > 0 && (
              <View style={[styles.badge, activeFilter === 'Unread' ? { backgroundColor: colors.background } : { backgroundColor: colors.primary }]}>
                <Text style={[styles.badgeText, activeFilter === 'Unread' ? { color: colors.primary } : { color: colors.background }]}>
                  {mockNotifications.filter(n => !n.isRead).length}
                </Text>
              </View>
            )}
          </TouchableOpacity>
        </Animated.View>

        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
          {filteredNotifications.length === 0 ? (
            <Animated.View entering={FadeInDown.delay(300).duration(400)} style={styles.emptyState}>
              <MaterialCommunityIcons name="bell-sleep-outline" size={64} color={colors.textMuted} />
              <Text style={styles.emptyStateTitle}>Aucune notification</Text>
              <Text style={styles.emptyStateSubtitle}>Vous êtes à jour !</Text>
            </Animated.View>
          ) : (
            filteredNotifications.map((notification, index) => (
              <Animated.View 
                key={notification.id}
                entering={FadeInDown.delay(300 + index * 100).duration(400)}
                style={[
                  styles.notificationCard,
                  !notification.isRead && { backgroundColor: colors.backgroundSecondary, borderColor: colors.primary + '40' }
                ]}
              >
                <View style={[styles.iconWrap, { backgroundColor: `${notification.color}20` }]}>
                  <MaterialCommunityIcons name={notification.icon as any} size={24} color={notification.color} />
                </View>
                
                <View style={styles.contentWrap}>
                  <View style={styles.cardHeader}>
                    <Text style={[styles.cardTitle, !notification.isRead && { fontFamily: Fonts.bold }]}>
                      {notification.title}
                    </Text>
                    <Text style={styles.cardTime}>{notification.time}</Text>
                  </View>
                  
                  <Text style={styles.cardDescription} numberOfLines={2}>
                    {notification.description}
                  </Text>
                </View>

                {!notification.isRead && (
                  <View style={[styles.unreadDot, { backgroundColor: colors.primary }]} />
                )}
              </Animated.View>
            ))
          )}
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

function makeStyles(colors: ReturnType<typeof useTheme>['colors']) {
  return StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background,
    },
    bgDecor: { 
      ...StyleSheet.absoluteFillObject, 
      zIndex: 0, 
      overflow: 'hidden' 
    },
    circle1: { 
      position: 'absolute', 
      width: 300, 
      height: 300, 
      borderRadius: 150, 
      top: -100, 
      left: -100, 
      backgroundColor: `${colors.primary}08` 
    },
    circle2: { 
      position: 'absolute', 
      width: 250, 
      height: 250, 
      borderRadius: 125, 
      bottom: 200, 
      right: -100, 
      backgroundColor: `${colors.primary}08` 
    },
    safeArea: {
      flex: 1,
      zIndex: 1,
    },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 20,
      paddingTop: 12,
      paddingBottom: 20,
      gap: 16,
    },
    backButton: {
      width: 44,
      height: 44,
      borderRadius: 16,
      backgroundColor: colors.backgroundSecondary,
      borderWidth: 1,
      borderColor: colors.border,
      justifyContent: 'center',
      alignItems: 'center',
    },
    headerTextContainer: {
      flex: 1,
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
    },
    title: {
      fontSize: 28,
      fontFamily: Fonts.bold,
      color: colors.text,
    },
    markAllRead: {
      fontSize: 14,
      fontFamily: Fonts.semiBold,
      color: colors.primary,
    },
    filtersContainer: {
      flexDirection: 'row',
      paddingHorizontal: 20,
      marginBottom: 20,
      gap: 12,
    },
    filterButton: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 20,
      paddingVertical: 10,
      borderRadius: 20,
      backgroundColor: colors.backgroundSecondary,
      borderWidth: 1,
      borderColor: colors.border,
      gap: 8,
    },
    filterText: {
      fontFamily: Fonts.semiBold,
      fontSize: 14,
    },
    badge: {
      paddingHorizontal: 6,
      paddingVertical: 2,
      borderRadius: 10,
      justifyContent: 'center',
      alignItems: 'center',
    },
    badgeText: {
      fontSize: 11,
      fontFamily: Fonts.bold,
    },
    scrollContent: {
      paddingHorizontal: 20,
      paddingBottom: 40,
      gap: 12,
    },
    notificationCard: {
      flexDirection: 'row',
      backgroundColor: colors.background,
      padding: 16,
      borderRadius: 20,
      borderWidth: 1,
      borderColor: colors.border,
      alignItems: 'flex-start',
    },
    iconWrap: {
      width: 48,
      height: 48,
      borderRadius: 14,
      justifyContent: 'center',
      alignItems: 'center',
      marginRight: 16,
    },
    contentWrap: {
      flex: 1,
    },
    cardHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'flex-start',
      marginBottom: 6,
    },
    cardTitle: {
      flex: 1,
      fontSize: 16,
      fontFamily: Fonts.semiBold,
      color: colors.text,
      marginRight: 8,
    },
    cardTime: {
      fontSize: 12,
      fontFamily: Fonts.regular,
      color: colors.textMuted,
      marginTop: 2,
    },
    cardDescription: {
      fontSize: 14,
      fontFamily: Fonts.regular,
      color: colors.textMuted,
      lineHeight: 20,
    },
    unreadDot: {
      width: 8,
      height: 8,
      borderRadius: 4,
      marginLeft: 12,
      marginTop: 6,
    },
    emptyState: {
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: 60,
    },
    emptyStateTitle: {
      fontSize: 20,
      fontFamily: Fonts.bold,
      color: colors.text,
      marginTop: 16,
      marginBottom: 8,
    },
    emptyStateSubtitle: {
      fontSize: 15,
      fontFamily: Fonts.regular,
      color: colors.textMuted,
    },
  });
}
