import { Colors } from '@/constants/theme';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import React from 'react';
import {
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

const mockClients = [
  { id: '1', name: 'Alex Dubois', status: 'En progression', avatar: 'A', progress: 75, lastActive: 'Aujourd\'hui' },
  { id: '2', name: 'Sophie Martin', status: 'À relancer', avatar: 'S', progress: 40, lastActive: 'Il y a 3 jours' },
  { id: '3', name: 'Lucas Bernard', status: 'Objectif atteint', avatar: 'L', progress: 100, lastActive: 'Hier' },
];

export default function ClientsScreen() {
  return (
    <View style={styles.container}>
      <View style={styles.backgroundContainer}>
        <View style={[styles.circle, styles.circle1]} />
        <View style={[styles.glow, styles.glowRight]} />
      </View>

      <SafeAreaView style={styles.safeArea}>
        <View style={styles.header}>
          <Text style={styles.title}>Mes Clients</Text>
          <Text style={styles.subtitle}>Suivi et programmes personnalisés</Text>
        </View>

        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {mockClients.map(client => (
            <TouchableOpacity key={client.id} style={styles.clientCard} activeOpacity={0.7}>
              <View style={styles.clientHeader}>
                <View style={styles.avatarContainer}>
                  <Text style={styles.avatarText}>{client.avatar}</Text>
                </View>
                <View style={styles.clientInfo}>
                  <Text style={styles.clientName}>{client.name}</Text>
                  <Text style={styles.clientLastActive}>Dernière activité: {client.lastActive}</Text>
                </View>
                <MaterialCommunityIcons name="dots-vertical" size={24} color={Colors.dark.textSecondary} />
              </View>

              <View style={styles.progressContainer}>
                <View style={styles.progressHeader}>
                  <Text style={styles.progressLabel}>{client.status}</Text>
                  <Text style={styles.progressValue}>{client.progress}%</Text>
                </View>
                <View style={styles.progressBarBg}>
                  <View style={[styles.progressBarFill, { width: `${client.progress}%`, backgroundColor: client.progress === 100 ? '#00ff88' : client.progress > 50 ? Colors.dark.primary : '#ff4444' }]} />
                </View>
              </View>

              <View style={styles.actionsContainer}>
                <TouchableOpacity style={styles.actionButton}>
                  <MaterialCommunityIcons name="clipboard-text" size={20} color={Colors.dark.primary} />
                  <Text style={styles.actionText}>Programme</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.actionButton}>
                  <MaterialCommunityIcons name="chart-line" size={20} color={Colors.dark.primary} />
                  <Text style={styles.actionText}>Progression</Text>
                </TouchableOpacity>
              </View>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.dark.background,
  },
  backgroundContainer: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 0,
  },
  circle: {
    position: 'absolute',
    borderRadius: 999,
  },
  circle1: {
    width: 250,
    height: 250,
    top: -50,
    left: -50,
    borderWidth: 2,
    borderColor: '#00ff8815',
    opacity: 0.3,
  },
  glow: {
    position: 'absolute',
    borderRadius: 999,
  },
  glowRight: {
    width: 200,
    height: 200,
    bottom: 50,
    right: -50,
    backgroundColor: '#00ff8808',
    shadowColor: '#00ff88',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.2,
    shadowRadius: 40,
    elevation: 10,
  },
  safeArea: {
    flex: 1,
    zIndex: 1,
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: '900',
    color: Colors.dark.text,
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
    color: Colors.dark.textSecondary,
    fontWeight: '500',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingBottom: 100, // padding for tabs
    gap: 16,
  },
  clientCard: {
    backgroundColor: Colors.dark.backgroundSecondary,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: Colors.dark.glassBorder,
  },
  clientHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  avatarContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#00ff8820',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  avatarText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#00ff88',
  },
  clientInfo: {
    flex: 1,
  },
  clientName: {
    fontSize: 18,
    fontWeight: '700',
    color: Colors.dark.text,
    marginBottom: 2,
  },
  clientLastActive: {
    fontSize: 12,
    color: Colors.dark.textSecondary,
  },
  progressContainer: {
    marginBottom: 16,
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  progressLabel: {
    fontSize: 13,
    color: Colors.dark.text,
    fontWeight: '500',
  },
  progressValue: {
    fontSize: 13,
    color: Colors.dark.textSecondary,
    fontWeight: 'bold',
  },
  progressBarBg: {
    height: 8,
    backgroundColor: Colors.dark.glassBg,
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    borderRadius: 4,
  },
  actionsContainer: {
    flexDirection: 'row',
    borderTopWidth: 1,
    borderTopColor: Colors.dark.glassBorder,
    paddingTop: 16,
    gap: 12,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.dark.glassBg,
    paddingVertical: 10,
    borderRadius: 10,
    gap: 6,
  },
  actionText: {
    color: Colors.dark.text,
    fontSize: 13,
    fontWeight: '600',
  },
});
