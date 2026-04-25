import React from 'react';
import { StyleSheet, View, Text, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Colors } from '@/constants/theme';
import { useAuth } from '@/context/auth';
import { useRouter } from 'expo-router';

const MENU_ITEMS = [
  { icon: 'target' as const, label: 'Objectifs', badge: null, route: '/goals' },
  { icon: 'chart-timeline-variant' as const, label: 'Historique', badge: null, route: '/history' },
  { icon: 'bell-outline' as const, label: 'Notifications', badge: '3', route: null },
  { icon: 'cog-outline' as const, label: 'Paramètres', badge: null, route: null },
  { icon: 'shield-check-outline' as const, label: 'Confidentialité', badge: null, route: null },
  { icon: 'help-circle-outline' as const, label: 'Aide', badge: null, route: null },
];

export default function ProfileScreen() {
  const { signOut } = useAuth();
  const router = useRouter();

  return (
    <SafeAreaView style={styles.root} edges={['top']}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 120 }}>
        <Text style={styles.pageTitle}>Profil</Text>

        {/* Profile Card */}
        <View style={styles.profileCard}>
          <View style={styles.avatarLarge}>
            <MaterialCommunityIcons name="account" size={48} color={Colors.dark.primary} />
          </View>
          <Text style={styles.profileName}>Wiam</Text>
          <Text style={styles.profileEmail}>wiam@gmail.com</Text>

          <View style={styles.badgeContainer}>
            <View style={styles.streakBadge}>
              <MaterialCommunityIcons name="fire" size={20} color="#FF6B6B" />
              <Text style={styles.streakText}>5 Jours</Text>
            </View>
            <View style={styles.xpBadge}>
              <MaterialCommunityIcons name="star" size={20} color="#FFD700" />
              <Text style={styles.xpText}>Lvl 12</Text>
            </View>
          </View>

          <View style={styles.profileStatsRow}>
            <View style={styles.profileStat}>
              <Text style={styles.profileStatValue}>24</Text>
              <Text style={styles.profileStatLabel}>Séances</Text>
            </View>
            <View style={styles.profileStatDivider} />
            <View style={styles.profileStat}>
              <Text style={styles.profileStatValue}>87</Text>
              <Text style={styles.profileStatLabel}>Score</Text>
            </View>
            <View style={styles.profileStatDivider} />
            <View style={styles.profileStat}>
              <Text style={styles.profileStatValue}>12</Text>
              <Text style={styles.profileStatLabel}>Semaines</Text>
            </View>
          </View>
        </View>

        {/* Body Stats */}
        <View style={styles.bodyStatsCard}>
          <Text style={styles.sectionTitle}>Mes mesures</Text>
          <View style={styles.bodyRow}>
            <View style={styles.bodyStat}>
              <MaterialCommunityIcons name="human-male-height" size={22} color={Colors.dark.primary} />
              <Text style={styles.bodyValue}>175 cm</Text>
              <Text style={styles.bodyLabel}>Taille</Text>
            </View>
            <View style={styles.bodyStat}>
              <MaterialCommunityIcons name="weight-kilogram" size={22} color={Colors.dark.primary} />
              <Text style={styles.bodyValue}>72 kg</Text>
              <Text style={styles.bodyLabel}>Poids</Text>
            </View>
            <View style={styles.bodyStat}>
              <MaterialCommunityIcons name="percent" size={22} color={Colors.dark.primary} />
              <Text style={styles.bodyValue}>18%</Text>
              <Text style={styles.bodyLabel}>Graisse</Text>
            </View>
          </View>
        </View>

        {/* Menu */}
        <View style={styles.menuCard}>
          {MENU_ITEMS.map((item, i) => (
            <TouchableOpacity 
              key={i} 
              style={styles.menuItem}
              onPress={() => item.route && router.push(item.route as any)}
            >
              <MaterialCommunityIcons name={item.icon} size={22} color={Colors.dark.textSecondary} />
              <Text style={styles.menuLabel}>{item.label}</Text>
              <View style={{ flex: 1 }} />
              {item.badge && (
                <View style={styles.badge}>
                  <Text style={styles.badgeText}>{item.badge}</Text>
                </View>
              )}
              <MaterialCommunityIcons name="chevron-right" size={22} color={Colors.dark.textSecondary} />
            </TouchableOpacity>
          ))}
        </View>

        {/* Logout */}
        <TouchableOpacity style={styles.logoutButton} onPress={signOut}>
          <MaterialCommunityIcons name="logout" size={20} color="#FF6B6B" />
          <Text style={styles.logoutText}>Déconnexion</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: Colors.dark.background,
  },
  pageTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: Colors.dark.text,
    paddingHorizontal: 20,
    paddingTop: 16,
    marginBottom: 20,
  },
  profileCard: {
    marginHorizontal: 20,
    backgroundColor: Colors.dark.glassBg,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: Colors.dark.glassBorder,
    padding: 24,
    alignItems: 'center',
    marginBottom: 20,
  },
  avatarLarge: {
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: 'rgba(0, 255, 136, 0.15)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
    borderWidth: 2,
    borderColor: Colors.dark.primary,
  },
  profileName: {
    fontSize: 22,
    fontWeight: 'bold',
    color: Colors.dark.text,
  },
  profileEmail: {
    fontSize: 14,
    color: Colors.dark.textSecondary,
    marginTop: 4,
    marginBottom: 16,
  },
  badgeContainer: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 24,
  },
  streakBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 107, 107, 0.15)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 107, 107, 0.3)',
    gap: 4,
  },
  streakText: {
    color: '#FF6B6B',
    fontWeight: 'bold',
    fontSize: 14,
  },
  xpBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 215, 0, 0.15)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 215, 0, 0.3)',
    gap: 4,
  },
  xpText: {
    color: '#FFD700',
    fontWeight: 'bold',
    fontSize: 14,
  },
  profileStatsRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  profileStat: {
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  profileStatValue: {
    fontSize: 22,
    fontWeight: 'bold',
    color: Colors.dark.primary,
  },
  profileStatLabel: {
    fontSize: 12,
    color: Colors.dark.textSecondary,
    marginTop: 2,
  },
  profileStatDivider: {
    width: 1,
    height: 30,
    backgroundColor: Colors.dark.glassBorder,
  },
  bodyStatsCard: {
    marginHorizontal: 20,
    backgroundColor: Colors.dark.glassBg,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: Colors.dark.glassBorder,
    padding: 20,
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: Colors.dark.text,
    marginBottom: 16,
  },
  bodyRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  bodyStat: {
    alignItems: 'center',
  },
  bodyValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: Colors.dark.text,
    marginTop: 8,
  },
  bodyLabel: {
    fontSize: 12,
    color: Colors.dark.textSecondary,
    marginTop: 2,
  },
  menuCard: {
    marginHorizontal: 20,
    backgroundColor: Colors.dark.glassBg,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: Colors.dark.glassBorder,
    overflow: 'hidden',
    marginBottom: 20,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.03)',
    gap: 14,
  },
  menuLabel: {
    fontSize: 15,
    color: Colors.dark.text,
  },
  badge: {
    backgroundColor: Colors.dark.primary,
    borderRadius: 10,
    paddingHorizontal: 8,
    paddingVertical: 2,
    marginRight: 8,
  },
  badgeText: {
    color: '#0D1317',
    fontSize: 12,
    fontWeight: 'bold',
  },
  logoutButton: {
    marginHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 16,
    backgroundColor: 'rgba(255, 107, 107, 0.1)',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 107, 107, 0.2)',
  },
  logoutText: {
    color: '#FF6B6B',
    fontSize: 15,
    fontWeight: '600',
  },
});
