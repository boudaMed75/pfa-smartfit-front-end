import React, { useState } from 'react';
import {
  StyleSheet,
  View,
  Text,
  ScrollView,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Colors } from '@/constants/theme';

const MESSAGES = [
  { id: '1', sender: 'coach', text: 'Salut ! Comment s\'est passée ta séance aujourd\'hui ?', time: '10:30' },
  { id: '2', sender: 'user', text: 'Super ! J\'ai pu augmenter mes charges sur le squat.', time: '10:32' },
  { id: '3', sender: 'coach', text: 'Excellent ! Continue comme ça 💪 N\'oublie pas de bien t\'étirer après la séance.', time: '10:33' },
  { id: '4', sender: 'user', text: 'D\'accord, merci coach !', time: '10:35' },
  { id: '5', sender: 'coach', text: 'Je t\'ai préparé un nouveau programme pour la semaine prochaine. Tu veux le voir ?', time: '10:40' },
];

export default function ChatScreen() {
  const [messageText, setMessageText] = useState('');

  return (
    <SafeAreaView style={styles.root} edges={['top']}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={90}
      >
        {/* Header */}
        <View style={styles.chatHeader}>
          <View style={styles.coachAvatar}>
            <MaterialCommunityIcons name="account" size={26} color={Colors.dark.primary} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.coachName}>Coach Thomas</Text>
            <View style={styles.statusRow}>
              <View style={styles.statusDot} />
              <Text style={styles.statusText}>En ligne</Text>
            </View>
          </View>
          <TouchableOpacity>
            <MaterialCommunityIcons name="phone-outline" size={24} color={Colors.dark.textSecondary} />
          </TouchableOpacity>
          <TouchableOpacity style={{ marginLeft: 16 }}>
            <MaterialCommunityIcons name="dots-vertical" size={24} color={Colors.dark.textSecondary} />
          </TouchableOpacity>
        </View>

        {/* Messages */}
        <ScrollView style={styles.messagesContainer} contentContainerStyle={{ paddingBottom: 20, paddingTop: 10 }}>
          {MESSAGES.map((msg) => (
            <View
              key={msg.id}
              style={[
                styles.messageBubble,
                msg.sender === 'user' ? styles.userBubble : styles.coachBubble,
              ]}
            >
              <Text style={[styles.messageText, msg.sender === 'user' && styles.userMessageText]}>
                {msg.text}
              </Text>
              <Text style={[styles.messageTime, msg.sender === 'user' && styles.userTime]}>{msg.time}</Text>
            </View>
          ))}
        </ScrollView>

        {/* Input Area */}
        <View style={styles.inputArea}>
          <TouchableOpacity style={styles.attachBtn}>
            <MaterialCommunityIcons name="attachment" size={24} color={Colors.dark.textSecondary} />
          </TouchableOpacity>
          <TextInput
            style={styles.textInput}
            placeholder="Écrivez votre message..."
            placeholderTextColor={Colors.dark.textSecondary}
            value={messageText}
            onChangeText={setMessageText}
          />
          <TouchableOpacity style={styles.sendBtn}>
            <MaterialCommunityIcons name="send" size={22} color="#0D1317" />
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: Colors.dark.background,
  },
  chatHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: Colors.dark.backgroundSecondary,
    borderBottomWidth: 1,
    borderBottomColor: Colors.dark.glassBorder,
  },
  coachAvatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(0, 255, 136, 0.15)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  coachName: {
    fontSize: 17,
    fontWeight: 'bold',
    color: Colors.dark.text,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 2,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.dark.primary,
    marginRight: 6,
  },
  statusText: {
    fontSize: 12,
    color: Colors.dark.primary,
  },
  messagesContainer: {
    flex: 1,
    paddingHorizontal: 16,
  },
  messageBubble: {
    maxWidth: '80%',
    padding: 14,
    borderRadius: 18,
    marginBottom: 10,
  },
  coachBubble: {
    alignSelf: 'flex-start',
    backgroundColor: Colors.dark.glassBg,
    borderWidth: 1,
    borderColor: Colors.dark.glassBorder,
    borderBottomLeftRadius: 4,
  },
  userBubble: {
    alignSelf: 'flex-end',
    backgroundColor: Colors.dark.primary,
    borderBottomRightRadius: 4,
  },
  messageText: {
    fontSize: 15,
    color: Colors.dark.text,
    lineHeight: 22,
  },
  userMessageText: {
    color: '#0D1317',
  },
  messageTime: {
    fontSize: 11,
    color: Colors.dark.textSecondary,
    marginTop: 6,
    alignSelf: 'flex-end',
  },
  userTime: {
    color: 'rgba(13, 19, 23, 0.6)',
  },
  inputArea: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    paddingBottom: 100,
    backgroundColor: Colors.dark.backgroundSecondary,
    borderTopWidth: 1,
    borderTopColor: Colors.dark.glassBorder,
  },
  attachBtn: {
    padding: 8,
  },
  textInput: {
    flex: 1,
    backgroundColor: Colors.dark.glassBg,
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 10,
    color: Colors.dark.text,
    fontSize: 15,
    marginHorizontal: 10,
    borderWidth: 1,
    borderColor: Colors.dark.glassBorder,
  },
  sendBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.dark.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
