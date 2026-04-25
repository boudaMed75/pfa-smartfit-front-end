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

const mockMessages = [
  { id: '1', name: 'Alex Dubois', message: 'La séance d\'hier était super, mais j\'ai ressenti une petite douleur au genou.', time: '10:30', unread: true },
  { id: '2', name: 'Sophie Martin', message: 'Comment je devrais adapter mon alimentation ce weekend ?', time: 'Hier', unread: false },
  { id: '3', name: 'Lucas Bernard', message: 'Objectif atteint ! Merci pour le programme !', time: 'Hier', unread: false },
];

export default function FeedbackScreen() {
  return (
    <View style={styles.container}>
      <View style={styles.backgroundContainer}>
        <View style={[styles.circle, styles.circle1]} />
      </View>

      <SafeAreaView style={styles.safeArea}>
        <View style={styles.header}>
          <Text style={styles.title}>Messages</Text>
          <Text style={styles.subtitle}>Feedback et retours</Text>
        </View>

        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {mockMessages.map(msg => (
            <TouchableOpacity key={msg.id} style={styles.messageCard} activeOpacity={0.7}>
              <View style={styles.avatarContainer}>
                <MaterialCommunityIcons name="account" size={28} color={Colors.dark.primary} />
                {msg.unread && <View style={styles.unreadDot} />}
              </View>
              
              <View style={styles.messageContent}>
                <View style={styles.messageHeader}>
                  <Text style={[styles.senderName, msg.unread && styles.textBold]}>{msg.name}</Text>
                  <Text style={[styles.timeText, msg.unread && styles.textBold]}>{msg.time}</Text>
                </View>
                <Text style={[styles.messagePreview, msg.unread && styles.textBold]} numberOfLines={2}>
                  {msg.message}
                </Text>
              </View>
            </TouchableOpacity>
          ))}
        </ScrollView>
        
        {/* Floating Action Button */}
        <TouchableOpacity style={styles.fab} activeOpacity={0.8}>
          <MaterialCommunityIcons name="pencil-plus" size={28} color="#0a0e27" />
        </TouchableOpacity>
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
    width: 200,
    height: 200,
    top: -50,
    right: -50,
    borderWidth: 2,
    borderColor: '#00ff8815',
    opacity: 0.3,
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
  },
  messageCard: {
    flexDirection: 'row',
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: Colors.dark.glassBorder,
    alignItems: 'center',
  },
  avatarContainer: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: Colors.dark.backgroundSecondary,
    borderWidth: 1,
    borderColor: Colors.dark.glassBorder,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
    position: 'relative',
  },
  unreadDot: {
    position: 'absolute',
    top: 2,
    right: 2,
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#00ff88',
    borderWidth: 2,
    borderColor: Colors.dark.background,
  },
  messageContent: {
    flex: 1,
  },
  messageHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  senderName: {
    fontSize: 16,
    color: Colors.dark.text,
  },
  timeText: {
    fontSize: 12,
    color: Colors.dark.textSecondary,
  },
  messagePreview: {
    fontSize: 14,
    color: Colors.dark.textSecondary,
    lineHeight: 20,
  },
  textBold: {
    fontWeight: 'bold',
    color: Colors.dark.text,
  },
  fab: {
    position: 'absolute',
    bottom: 100, // Above tabs
    right: 20,
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#00ff88',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#00ff88',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 8,
  },
});
