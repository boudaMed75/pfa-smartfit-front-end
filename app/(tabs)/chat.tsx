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
  Modal,
  TouchableWithoutFeedback,
  Alert,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { MaterialCommunityIcons, Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/context/theme';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';

const INITIAL_MESSAGES = [
  { id: '1', sender: 'coach', text: 'Bonjour ! Je suis ton Coach IA. Prêt pour ta séance aujourd\'hui ?', time: '10:30' },
  { id: '2', sender: 'user', text: 'Oui, mais j\'ai un peu mal aux épaules.', time: '10:32' },
  { id: '3', sender: 'coach', text: 'Noté. Je vais adapter ton programme pour éviter de trop solliciter tes épaules. On va faire une séance ciblée sur le bas du corps.', time: '10:33' },
];

export default function ChatScreen() {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const styles = makeStyles(colors);
  
  const [messages, setMessages] = useState(INITIAL_MESSAGES);
  const [messageText, setMessageText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [isMenuVisible, setIsMenuVisible] = useState(false);

  const handlePin = () => {
    setIsMenuVisible(false);
    Alert.alert(t('tabs.chat.pin'), t('tabs.chat.pinAlert'));
  };

  const handleMute = () => {
    setIsMenuVisible(false);
    Alert.alert(t('tabs.chat.mute'), t('tabs.chat.muteAlert'));
  };

  const handleClear = () => {
    setIsMenuVisible(false);
    Alert.alert(
      t('tabs.chat.clearTitle'),
      t('tabs.chat.clearMessage'),
      [
        { text: t('tabs.chat.cancel'), style: "cancel" },
        { text: t('tabs.chat.clear'), style: "destructive", onPress: () => console.log('Historique vidé') }
      ]
    );
  };

  const handleDelete = () => {
    setIsMenuVisible(false);
    Alert.alert(
      t('tabs.chat.deleteTitle'),
      t('tabs.chat.deleteMessage'),
      [
        { text: t('tabs.chat.cancel'), style: "cancel" },
        { text: t('tabs.chat.delete'), style: "destructive", onPress: () => console.log('Conversation supprimée') }
      ]
    );
  };

  const handleSend = async () => {
    if (!messageText.trim()) return;
    
    const newMsg = {
      id: Date.now().toString(),
      sender: 'user',
      text: messageText.trim(),
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    
    setMessages(prev => [...prev, newMsg]);
    setMessageText('');
    setIsTyping(true);
    
    try {
      const chatHistory = messages.map(m => ({
        role: m.sender === 'user' ? 'user' : 'assistant',
        content: m.text
      }));

      const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${process.env.EXPO_PUBLIC_OPENROUTER_API_KEY || ''}`,
          'HTTP-Referer': 'http://localhost:8081', // Facultatif mais recommandé par OpenRouter
          'X-Title': 'SmartFit App'
        },
        body: JSON.stringify({
          model: 'openai/gpt-oss-120b',
          messages: [
            { role: 'system', content: 'Tu es un Coach Sportif IA expert, bienveillant, motivant et direct. Tu réponds en français de façon concise et adaptée à une messagerie instantanée.' },
            ...chatHistory,
            { role: 'user', content: newMsg.text }
          ]
        })
      });

      const data = await response.json();
      
      if (data.error) {
        console.error('OpenAI Error Details:', data.error);
        throw new Error(data.error.message || 'Erreur API OpenAI');
      }

      if (data.choices && data.choices.length > 0) {
        const replyText = data.choices[0].message.content;
        const reply = {
          id: (Date.now() + 1).toString(),
          sender: 'coach',
          text: replyText.trim(),
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        };
        setMessages(prev => [...prev, reply]);
      } else {
        throw new Error('Pas de réponse valide de l\'API');
      }
    } catch (error: any) {
      console.error('Catch Error:', error);
      const errorReply = {
        id: (Date.now() + 1).toString(),
        sender: 'coach',
        text: `Erreur API : ${error.message || 'Problème de réseau'}`,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages(prev => [...prev, errorReply]);
    } finally {
      setIsTyping(false);
    }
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
          <TouchableOpacity onPress={() => router.back()} style={{ marginRight: 12, padding: 4 }}>
            <Ionicons name="arrow-back" size={24} color={colors.text} />
          </TouchableOpacity>
          <View style={styles.coachAvatar}>
            <MaterialCommunityIcons name="account" size={26} color={colors.primary} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.coachName}>{t('tabs.chat.coachName')}</Text>
            <View style={styles.statusRow}>
              <View style={styles.statusDot} />
              <Text style={styles.statusText}>{t('tabs.chat.online')}</Text>
            </View>
          </View>
          <TouchableOpacity>
            <MaterialCommunityIcons name="phone-outline" size={24} color={colors.textMuted || '#8e8e93'} />
          </TouchableOpacity>
          <TouchableOpacity style={{ marginLeft: 16 }} onPress={() => setIsMenuVisible(true)}>
            <MaterialCommunityIcons name="dots-vertical" size={24} color={colors.textMuted || '#8e8e93'} />
          </TouchableOpacity>
        </View>

        {/* Options Menu Modal */}
        <Modal
          visible={isMenuVisible}
          transparent={true}
          animationType="fade"
          onRequestClose={() => setIsMenuVisible(false)}
        >
          <TouchableWithoutFeedback onPress={() => setIsMenuVisible(false)}>
            <View style={styles.modalOverlay}>
              <TouchableWithoutFeedback>
                <View style={styles.dropdownMenu}>
                  <TouchableOpacity style={styles.menuItem} onPress={handlePin}>
                    <MaterialCommunityIcons name="pin-outline" size={20} color={colors.text} />
                    <Text style={styles.menuItemText}>{t('tabs.chat.pin')}</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.menuItem} onPress={handleMute}>
                    <MaterialCommunityIcons name="bell-off-outline" size={20} color={colors.text} />
                    <Text style={styles.menuItemText}>{t('tabs.chat.mute')}</Text>
                  </TouchableOpacity>
                  <View style={styles.menuDivider} />
                  <TouchableOpacity style={styles.menuItem} onPress={handleClear}>
                    <MaterialCommunityIcons name="history" size={20} color={colors.text} />
                    <Text style={styles.menuItemText}>{t('tabs.chat.clearHistory')}</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.menuItem} onPress={handleDelete}>
                    <MaterialCommunityIcons name="trash-can-outline" size={20} color="#FF3B30" />
                    <Text style={[styles.menuItemText, { color: '#FF3B30' }]}>{t('tabs.chat.delete')}</Text>
                  </TouchableOpacity>
                </View>
              </TouchableWithoutFeedback>
            </View>
          </TouchableWithoutFeedback>
        </Modal>

        {/* Messages */}
        <ScrollView style={styles.messagesContainer} contentContainerStyle={{ paddingBottom: 20, paddingTop: 10 }}>
          {messages.map((msg) => (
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
              <MaterialCommunityIcons name="dots-horizontal" size={24} color={colors.primary} />
            </View>
          )}
        </ScrollView>

        {/* Input Area */}
        <View style={[styles.inputArea, { paddingBottom: Math.max(insets.bottom, 12) }]}>
          <TouchableOpacity style={styles.attachBtn}>
            <MaterialCommunityIcons name="attachment" size={24} color={colors.textMuted || '#8e8e93'} />
          </TouchableOpacity>
          <TextInput
            style={styles.textInput}
            placeholder={t('tabs.chat.placeholder')}
            placeholderTextColor={colors.textMuted || '#8e8e93'}
            value={messageText}
            onChangeText={setMessageText}
            multiline={true}
          />
          <TouchableOpacity style={styles.sendBtn} onPress={handleSend}>
            <MaterialCommunityIcons name="send" size={22} color={colors.background} />
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const makeStyles = (colors: any) => StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.background,
  },
  chatHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: colors.card,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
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
    color: colors.text,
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
    backgroundColor: colors.primary,
    marginRight: 6,
  },
  statusText: {
    fontSize: 12,
    color: colors.primary,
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
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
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
    backgroundColor: colors.primary,
    borderBottomRightRadius: 4,
  },
  messageText: {
    fontSize: 15,
    color: colors.text,
    lineHeight: 22,
  },
  userMessageText: {
    color: colors.background,
  },
  messageTime: {
    fontSize: 11,
    color: colors.textMuted || '#8e8e93',
    marginTop: 6,
    alignSelf: 'flex-end',
  },
  userTime: {
    color: 'rgba(0, 0, 0, 0.6)',
  },
  inputArea: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    paddingHorizontal: 16,
    paddingTop: 12,
    backgroundColor: colors.card,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  attachBtn: {
    padding: 8,
    marginBottom: 2,
  },
  textInput: {
    flex: 1,
    backgroundColor: colors.background,
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingTop: Platform.OS === 'ios' ? 10 : 8,
    paddingBottom: Platform.OS === 'ios' ? 10 : 8,
    color: colors.text,
    fontSize: 15,
    marginHorizontal: 10,
    borderWidth: 1,
    borderColor: colors.border,
    minHeight: 40,
    maxHeight: 100,
  },
  sendBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 2,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.3)',
  },
  dropdownMenu: {
    position: 'absolute',
    top: Platform.OS === 'ios' ? 100 : 70, // Approximate header height offset
    right: 16,
    backgroundColor: colors.card,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
    width: 220,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 10,
    elevation: 8,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 16,
  },
  menuItemText: {
    color: colors.text,
    fontSize: 16,
    marginLeft: 12,
    fontWeight: '500',
  },
  menuDivider: {
    height: 1,
    backgroundColor: colors.border,
    marginHorizontal: 16,
  },
});
