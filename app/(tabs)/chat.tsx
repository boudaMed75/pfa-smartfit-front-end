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
  { id: '1', sender: 'coach', text: 'Bonjour ! Je suis ton Coach IA. Prêt pour ta séance aujourd\'hui ?', time: '10:30' },
  { id: '2', sender: 'user', text: 'Oui, mais j\'ai un peu mal aux épaules.', time: '10:32' },
  { id: '3', sender: 'coach', text: 'Noté. Je vais adapter ton programme pour éviter de trop solliciter tes épaules. On va faire une séance ciblée sur le bas du corps.', time: '10:33' },
];

export default function ChatScreen() {
  const [messageText, setMessageText] = useState('');
  const [isTyping, setIsTyping] = useState(false);

  const handleSend = () => {
    if (!messageText.trim()) return;
    setMessageText('');
    setIsTyping(true);
    setTimeout(() => {
      setIsTyping(false);
    }, 2000);
  };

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
            <Text style={styles.coachName}>Coach IA</Text>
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
          {isTyping && (
            <View style={[styles.messageBubble, styles.coachBubble, styles.typingBubble]}>
              <MaterialCommunityIcons name="dots-horizontal" size={24} color={Colors.dark.primary} />
            </View>
          )}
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
          <TouchableOpacity style={styles.sendBtn} onPress={handleSend}>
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
    backgroundColor: 'rgba(0, 255, 136, 0.05)',
    borderWidth: 1,
    borderColor: 'rgba(0, 255, 136, 0.2)',
    borderBottomLeftRadius: 4,
  },
  typingBubble: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    width: 60,
    alignItems: 'center',
    justifyContent: 'center',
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
