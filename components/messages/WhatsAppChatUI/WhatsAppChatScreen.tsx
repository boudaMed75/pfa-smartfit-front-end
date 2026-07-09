import React, { useRef, useState, useEffect } from 'react';
import {
  ActivityIndicator,
  FlatList,
  KeyboardAvoidingView,
  Modal,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View,
  Animated,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Image, ImageBackground } from 'expo-image';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import Reanimated, { FadeInUp } from 'react-native-reanimated';

import { ChatMessageDto } from '@/api-service/messaging';
import { Fonts } from '@/constants/theme';
import WhatsAppMessageBubble from './WhatsAppMessageBubble';

interface Props {
  currentUserId: string;
  recipientName: string;
  recipientAvatar: string;
  online?: boolean;
  messages: ChatMessageDto[];
  loading?: boolean;
  errorMessage?: string | null;
  onClearError?: () => void;
  onSendText: (text: string) => void;
  onStartRecording: () => void;
  onStopAndSendRecording: () => Promise<void>;
  recordingState: boolean;
  sendingAudio: boolean;
  playingAudioUrl: string | null;
  playbackProgress?: number;
  onPlayAudio: (url: string) => void;
  onBack: () => void;
  onVideoCall?: () => void;
  onAudioCall?: () => void;
}

const C = {
  bg:        '#0B1014', // Very dark background
  surface:   '#1E2D2F',
  header:    '#1F2C34', // WhatsApp dark header
  text:      '#E9EDEF', // WhatsApp dark text
  sub:       '#8696A0', // WhatsApp muted text
  accent:    '#00A884', // WhatsApp teal accent
  inputBg:   '#2A3942', // WhatsApp input bg
  danger:    '#F15C6D',
  overlay:   'rgba(11,16,20,0.8)',
};

const ATTACHMENTS = [
  { id: 'gallery',  label: 'Galerie',   icon: 'image',          color: '#007DFC' },
  { id: 'camera',   label: 'Caméra',    icon: 'camera',         color: '#F15C6D' },
  { id: 'location', label: 'Position',  icon: 'map-marker',     color: '#00A884' },
  { id: 'contact',  label: 'Contact',   icon: 'account',        color: '#00A884' },
  { id: 'document', label: 'Document',  icon: 'file-document',  color: '#7B68EE' },
  { id: 'audio',    label: 'Audio',     icon: 'headphones',     color: '#F08B27' },
];

export default function WhatsAppChatScreen(props: Props) {
  const [inputText, setInputText] = useState('');
  const [showAttach, setShowAttach] = useState(false);
  const [elapsed, setElapsed] = useState(0);

  const flatListRef = useRef<FlatList>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Auto-scroll to bottom when messages change
  useEffect(() => {
    setTimeout(() => flatListRef.current?.scrollToEnd({ animated: true }), 100);
  }, [props.messages.length]);

  // Recording timer
  useEffect(() => {
    if (props.recordingState) {
      setElapsed(0);
      timerRef.current = setInterval(() => setElapsed((e) => e + 1), 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [props.recordingState]);

  const handleSendText = () => {
    if (inputText.trim()) {
      props.onSendText(inputText.trim());
      setInputText('');
    }
  };

  const handleMicPress = () => {
    if (props.recordingState) {
      void props.onStopAndSendRecording();
    } else {
      props.onStartRecording();
    }
  };

  const hasText = inputText.trim().length > 0;

  return (
    <SafeAreaView style={styles.root} edges={['top']}>
      {/* Background Pattern Simulation */}
      <View style={StyleSheet.absoluteFillObject} pointerEvents="none">
        <View style={{ flex: 1, backgroundColor: C.bg, opacity: 0.9 }} />
      </View>

      {/* HEADER */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={props.onBack}>
          <MaterialCommunityIcons name="arrow-left" size={24} color={C.text} />
        </TouchableOpacity>

        <TouchableOpacity style={styles.headerProfile} activeOpacity={0.8}>
          <Image source={{ uri: props.recipientAvatar }} style={styles.avatar} />
          <View style={styles.headerText}>
            <Text style={styles.name} numberOfLines={1}>{props.recipientName}</Text>
            <Text style={styles.status}>{props.online ? 'en ligne' : 'hors ligne'}</Text>
          </View>
        </TouchableOpacity>

        <View style={styles.headerActions}>
          {props.onVideoCall && (
            <TouchableOpacity style={styles.headerActionBtn} onPress={props.onVideoCall}>
              <MaterialCommunityIcons name="video-outline" size={26} color={C.text} />
            </TouchableOpacity>
          )}
          {props.onAudioCall && (
            <TouchableOpacity style={styles.headerActionBtn} onPress={props.onAudioCall}>
              <MaterialCommunityIcons name="phone-outline" size={22} color={C.text} />
            </TouchableOpacity>
          )}
          <TouchableOpacity style={styles.headerActionBtn}>
            <MaterialCommunityIcons name="dots-vertical" size={24} color={C.text} />
          </TouchableOpacity>
        </View>
      </View>

      {/* ERROR BAR */}
      {!!props.errorMessage && (
        <View style={styles.errorBar}>
          <Text style={styles.errorText}>{props.errorMessage}</Text>
          <TouchableOpacity onPress={props.onClearError}>
            <MaterialCommunityIcons name="close" size={18} color={C.text} />
          </TouchableOpacity>
        </View>
      )}

      {/* CHAT AREA */}
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        {props.loading ? (
          <View style={styles.centerState}>
            <ActivityIndicator size="large" color={C.accent} />
          </View>
        ) : (
          <FlatList
            ref={flatListRef}
            data={props.messages}
            keyExtractor={(item, index) => item.id || `local-${index}`}
            contentContainerStyle={styles.messageList}
            showsVerticalScrollIndicator={false}
            onContentSizeChange={() => flatListRef.current?.scrollToEnd({ animated: false })}
            renderItem={({ item, index }) => (
              <WhatsAppMessageBubble
                msg={item}
                fromMe={item.senderId === props.currentUserId}
                playingAudioUrl={props.playingAudioUrl}
                playbackProgress={props.playbackProgress || 0}
                onPlayAudio={props.onPlayAudio}
                index={index}
                onLongPress={() => {}}
              />
            )}
            ListEmptyComponent={
              <View style={styles.centerState}>
                <View style={styles.encryptionBox}>
                  <MaterialCommunityIcons name="lock" size={12} color="#FFD02C" />
                  <Text style={styles.encryptionText}>Les messages sont chiffrés de bout en bout.</Text>
                </View>
              </View>
            }
          />
        )}

        {/* INPUT BAR */}
        <Reanimated.View entering={FadeInUp.duration(300)} style={styles.inputContainer}>
          {props.recordingState ? (
            <View style={[styles.inputBox, styles.recordingBox]}>
              <MaterialCommunityIcons name="microphone" size={24} color={C.danger} style={styles.recordingMic} />
              <Text style={styles.recordingTime}>
                {Math.floor(elapsed / 60)}:{(elapsed % 60).toString().padStart(2, '0')}
              </Text>
              <Text style={styles.recordingSlide}>Glisser pour annuler</Text>
            </View>
          ) : (
            <View style={styles.inputBox}>
              <TouchableOpacity style={styles.inputIcon}>
                <MaterialCommunityIcons name="emoticon-outline" size={24} color={C.sub} />
              </TouchableOpacity>
              
              <TextInput
                style={styles.textInput}
                value={inputText}
                onChangeText={setInputText}
                placeholder="Message"
                placeholderTextColor={C.sub}
                multiline
                maxLength={1000}
              />
              
              <TouchableOpacity style={styles.inputIcon} onPress={() => setShowAttach(true)}>
                <MaterialCommunityIcons name="paperclip" size={22} color={C.sub} />
              </TouchableOpacity>
              {!hasText && (
                <TouchableOpacity style={styles.inputIcon}>
                  <MaterialCommunityIcons name="camera" size={22} color={C.sub} />
                </TouchableOpacity>
              )}
            </View>
          )}

          <TouchableOpacity
            style={[styles.micBtn, hasText && { backgroundColor: C.accent }]}
            onPress={hasText ? handleSendText : handleMicPress}
            activeOpacity={0.8}
            disabled={props.sendingAudio}
          >
            {props.sendingAudio ? (
              <ActivityIndicator size="small" color="#FFF" />
            ) : (
              <MaterialCommunityIcons
                name={hasText ? 'send' : props.recordingState ? 'stop' : 'microphone'}
                size={22}
                color="#FFF"
              />
            )}
          </TouchableOpacity>
        </Reanimated.View>
      </KeyboardAvoidingView>

      {/* ATTACHMENT MODAL */}
      <Modal visible={showAttach} transparent animationType="fade" onRequestClose={() => setShowAttach(false)}>
        <TouchableWithoutFeedback onPress={() => setShowAttach(false)}>
          <View style={styles.modalOverlay}>
            <View style={styles.attachMenu}>
              {ATTACHMENTS.map((item) => (
                <TouchableOpacity key={item.id} style={styles.attachItem} onPress={() => setShowAttach(false)}>
                  <View style={[styles.attachIconCircle, { backgroundColor: item.color }]}>
                    <MaterialCommunityIcons name={item.icon as any} size={24} color="#FFF" />
                  </View>
                  <Text style={styles.attachLabel}>{item.label}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </TouchableWithoutFeedback>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.header },
  flex: { flex: 1, backgroundColor: 'transparent' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: C.header,
    height: 60,
    paddingHorizontal: 8,
  },
  backBtn: { padding: 8, marginRight: 2 },
  headerProfile: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  avatar: { width: 36, height: 36, borderRadius: 18 },
  headerText: { flex: 1 },
  name: { color: C.text, fontSize: 16, fontFamily: Fonts.bold },
  status: { color: C.sub, fontSize: 12, fontFamily: Fonts.regular, marginTop: 1 },
  headerActions: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  headerActionBtn: { padding: 10 },
  errorBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: C.danger,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  errorText: { flex: 1, color: '#FFF', fontSize: 13, fontFamily: Fonts.medium },
  messageList: { flexGrow: 1, paddingVertical: 12 },
  centerState: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  encryptionBox: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#FFECC715', paddingHorizontal: 12, paddingVertical: 6,
    borderRadius: 8, gap: 6,
  },
  encryptionText: { color: '#FFECC7', fontSize: 11, fontFamily: Fonts.regular },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    paddingHorizontal: 8,
    paddingVertical: 8,
    gap: 8,
    backgroundColor: 'transparent',
  },
  inputBox: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'flex-end',
    backgroundColor: C.inputBg,
    borderRadius: 24,
    paddingHorizontal: 6,
    minHeight: 48,
  },
  recordingBox: {
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingBottom: 14,
  },
  inputIcon: { padding: 10, marginBottom: 2 },
  textInput: {
    flex: 1,
    color: C.text,
    fontSize: 16,
    fontFamily: Fonts.regular,
    paddingTop: 12,
    paddingBottom: 12,
    maxHeight: 120,
  },
  recordingMic: { marginRight: 10 },
  recordingTime: { color: C.text, fontSize: 16, fontFamily: Fonts.medium },
  recordingSlide: { flex: 1, textAlign: 'right', color: C.sub, fontSize: 14, paddingRight: 10 },
  micBtn: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: C.accent,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.2)',
    justifyContent: 'flex-end',
  },
  attachMenu: {
    backgroundColor: C.inputBg,
    marginHorizontal: 16,
    marginBottom: 80,
    borderRadius: 16,
    padding: 16,
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 10,
    elevation: 5,
  },
  attachItem: {
    width: '30%',
    alignItems: 'center',
    marginBottom: 20,
  },
  attachIconCircle: {
    width: 54,
    height: 54,
    borderRadius: 27,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  attachLabel: {
    color: C.sub,
    fontSize: 12,
    fontFamily: Fonts.medium,
  },
});
