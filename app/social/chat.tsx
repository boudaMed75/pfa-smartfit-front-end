import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Modal,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';

import CoachClientService from '@/api-service/coachClientService';
import {
  audioMessageService,
  ChatMessageDto,
  CallSignalDto,
  MessageType,
  messagingApiService,
  messagingSocketService,
  normalizeMediaUrl,
  RecordedAudioDto,
} from '@/api-service/messaging';
import { Fonts } from '@/constants/theme';
import { useAuth } from '@/context/auth';
import { useTheme } from '@/context/theme';
import { CoachSummaryDto } from '@/models/coachClient';
import SimulatedCallModal from '@/components/messages/SimulatedCallModal';
import WhatsAppChatScreen from '@/components/messages/WhatsAppChatUI/WhatsAppChatScreen';

type ChatParams = {
  coachId?: string;
  recipientId?: string;
  otherUserId?: string;
  conversationId?: string;
  coachName?: string;
  coachAvatar?: string;
  openModal?: string;
};

const fallbackAvatar = 'https://ui-avatars.com/api/?name=Coach&background=1A6BFF&color=fff';

function getCoachAvatar(coach?: CoachSummaryDto | null, paramAvatar?: string): string {
  if (coach?.image) return coach.image;
  if (paramAvatar) return paramAvatar;
  const name = coach?.name || 'Coach';
  return `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=1A6BFF&color=fff`;
}

export default function ChatScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<ChatParams>();
  const { user } = useAuth();
  const { colors } = useTheme();
  const styles = makeStyles(colors);

  const initialRecipientId = params.coachId || params.recipientId || params.otherUserId || '';
  const [recipientId, setRecipientId] = useState(initialRecipientId);
  const [coachName, setCoachName] = useState(params.coachName || 'Coach');
  const [coachAvatar, setCoachAvatar] = useState(params.coachAvatar || fallbackAvatar);
  
  const [messages, setMessages] = useState<ChatMessageDto[]>([]);
  const [coaches, setCoaches] = useState<CoachSummaryDto[]>([]);
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [loadingCoaches, setLoadingCoaches] = useState(false);
  const [coachModalVisible, setCoachModalVisible] = useState(params.openModal === 'true');
  
  const [recording, setRecording] = useState(false);
  const [sendingAudio, setSendingAudio] = useState(false);
  const [playingAudioUrl, setPlayingAudioUrl] = useState<string | null>(null);
  const [playbackProgress, setPlaybackProgress] = useState<number>(0);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  
  const [callVisible, setCallVisible] = useState(false);
  const [callType, setCallType] = useState<'audio' | 'video'>('audio');
  const [incomingCall, setIncomingCall] = useState<CallSignalDto | null>(null);

  useEffect(() => {
    const removeCallListener = messagingSocketService.addCallListener((signal) => {
      if (signal.type === 'INITIATE') {
        setIncomingCall(signal);
        if (signal.callType) setCallType(signal.callType);
        setCallVisible(true);
      } else if (signal.type === 'END' || signal.type === 'REJECT') {
        setIncomingCall(null);
        setCallVisible(false);
      }
    });
    return () => removeCallListener();
  }, []);

  const currentUserId = user?.id;

  const sortedMessages = useMemo(
    () =>
      [...messages].sort((a, b) => {
        const left = a.timestamp ? new Date(a.timestamp).getTime() : 0;
        const right = b.timestamp ? new Date(b.timestamp).getTime() : 0;
        return left - right;
      }),
    [messages]
  );

  const appendOrReplaceMessage = useCallback((incoming: ChatMessageDto) => {
    setMessages((previous) => {
      if (incoming.id && previous.some((item) => item.id === incoming.id)) {
        return previous.map((item) => (item.id === incoming.id ? incoming : item));
      }
      if (incoming.id && !incoming.id.startsWith('local-')) {
        const localMatchIndex = previous.findIndex(
          (item) =>
            item.id &&
            item.id.startsWith('local-') &&
            item.senderId === incoming.senderId &&
            item.recipientId === incoming.recipientId &&
            item.type === incoming.type &&
            (incoming.type === MessageType.AUDIO
              ? item.audioUrl === incoming.audioUrl || !incoming.content
              : item.content === incoming.content)
        );
        if (localMatchIndex !== -1) {
          const next = [...previous];
          next[localMatchIndex] = incoming;
          return next;
        }
      }
      return [...previous, incoming];
    });
  }, []);

  const loadCoaches = useCallback(async () => {
    setLoadingCoaches(true);
    try {
      const response = await CoachClientService.getAllCoaches(0, 50);
      setCoaches(response.content || []);
    } catch (error) {
      console.error('Failed to load coaches', error);
      setErrorMessage('Impossible de charger les coachs.');
    } finally {
      setLoadingCoaches(false);
    }
  }, []);

  useEffect(() => {
    if (params.openModal === 'true' && coaches.length === 0 && !loadingCoaches) {
      void loadCoaches();
    }
  }, [params.openModal]);

  const selectCoach = useCallback((coach: CoachSummaryDto) => {
    setRecipientId(coach.id);
    setCoachName(coach.name);
    setCoachAvatar(getCoachAvatar(coach));
    setMessages([]);
    setCoachModalVisible(false);
  }, []);

  useEffect(() => {
    if (!recipientId || !currentUserId) return;

    const loadHistory = async () => {
      setLoadingHistory(true);
      setErrorMessage(null);
      try {
        const page = await messagingApiService.getHistory(recipientId, 0, 30);
        setMessages(page.content || []);
        if (params.conversationId) {
          await messagingApiService.markAsRead(params.conversationId);
        }
      } catch (error) {
        console.error('Failed to load chat history', error);
        setErrorMessage("Impossible de charger l'historique.");
      } finally {
        setLoadingHistory(false);
      }
    };

    void loadHistory();
  }, [currentUserId, params.conversationId, recipientId]);

  const recipientIdRef = useRef(recipientId);
  useEffect(() => {
    recipientIdRef.current = recipientId;
  }, [recipientId]);

  useEffect(() => {
    if (!currentUserId) return;

    const handleMessageReceived = (message: ChatMessageDto) => {
      const currentRecipient = recipientIdRef.current;
      const isCurrentConversation =
        (message.senderId === currentRecipient && message.recipientId === currentUserId) ||
        (message.senderId === currentUserId && message.recipientId === currentRecipient);

      if (isCurrentConversation) {
        appendOrReplaceMessage(message);
      }
    };

    void messagingSocketService.connect({
      currentUserId,
      onMessageReceived: handleMessageReceived,
      onConnected: () => {
        setErrorMessage(null);
      },
      onError: (error) => {
        setErrorMessage('Connexion temps réel indisponible.');
      },
      onDisconnected: () => {},
      subscribeDestination: '/user/queue/messages',
    });

    return () => {
      messagingSocketService.disconnect(handleMessageReceived);
    };
  }, [appendOrReplaceMessage, currentUserId]);

  const sendTextMessage = useCallback(async (content: string) => {
    if (!content || !currentUserId || !recipientId) return;

    const optimisticMessage: ChatMessageDto = {
      id: `local-${Date.now()}`,
      senderId: currentUserId,
      recipientId,
      content,
      type: MessageType.TEXT,
      timestamp: new Date().toISOString(),
    };

    appendOrReplaceMessage(optimisticMessage);

    try {
      const saved = await messagingApiService.sendMessage({
        senderId: currentUserId,
        recipientId,
        content,
        type: MessageType.TEXT,
      });
      appendOrReplaceMessage(saved);
    } catch (error) {
      try {
        messagingSocketService.sendTextMessage(currentUserId, recipientId, content);
      } catch (e) {
        setErrorMessage('Message non envoyé. Vérifiez la connexion.');
      }
    }
  }, [appendOrReplaceMessage, currentUserId, recipientId]);

  const startRecording = useCallback(async () => {
    try {
      setErrorMessage(null);
      await audioMessageService.startRecording();
      setRecording(true);
    } catch (error: any) {
      Alert.alert('Audio', error?.message || "Impossible de démarrer l'enregistrement.");
    }
  }, []);

  const stopAndSendRecording = useCallback(async () => {
    if (!currentUserId || !recipientId) return;

    let recordedAudio: RecordedAudioDto | null = null;
    setSendingAudio(true);

    try {
      recordedAudio = await audioMessageService.stopRecording();
      setRecording(false);

      const uploaded = await messagingApiService.uploadAudio(
        recordedAudio.uri,
        recordedAudio.fileName,
        recordedAudio.mimeType
      );
      const durationSecs = uploaded.durationSecs || recordedAudio.durationSecs;

      const optimisticMessage: ChatMessageDto = {
        id: `local-audio-${Date.now()}`,
        senderId: currentUserId,
        recipientId,
        audioUrl: uploaded.audioUrl,
        audioDurationSecs: durationSecs,
        type: MessageType.AUDIO,
        timestamp: new Date().toISOString(),
      };

      appendOrReplaceMessage(optimisticMessage);
      try {
        const saved = await messagingApiService.sendMessage({
          senderId: currentUserId,
          recipientId,
          audioUrl: uploaded.audioUrl,
          audioDurationSecs: durationSecs,
          type: MessageType.AUDIO,
        });
        appendOrReplaceMessage(saved);
      } catch (err) {
        messagingSocketService.sendAudioMessage(currentUserId, recipientId, uploaded.audioUrl, durationSecs);
      }
    } catch (error) {
      Alert.alert('Audio', "Impossible d'envoyer le message vocal.");
    } finally {
      setSendingAudio(false);
      if (!recordedAudio) setRecording(false);
    }
  }, [appendOrReplaceMessage, currentUserId, recipientId]);

  const playAudio = useCallback(async (url: string) => {
    try {
      const playableUrl = normalizeMediaUrl(url) || url;

      if (playingAudioUrl === url) {
        await audioMessageService.stopPlayback();
        setPlayingAudioUrl(null);
        setPlaybackProgress(0);
        return;
      }

      setPlayingAudioUrl(url);
      setPlaybackProgress(0);
      await audioMessageService.play(playableUrl, (status) => {
        if ('positionMillis' in status && status.durationMillis) {
          setPlaybackProgress(status.positionMillis / status.durationMillis);
        }
        if ('didJustFinish' in status && status.didJustFinish) {
          setPlayingAudioUrl(null);
          setPlaybackProgress(0);
        }
      });
    } catch (error) {
      setPlayingAudioUrl(null);
      setPlaybackProgress(0);
    }
  }, [playingAudioUrl]);

  // If no recipient is selected, show the default empty state
  if (!recipientId) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={24} color={colors.text} />
          </TouchableOpacity>
        </View>
        <View style={styles.emptyContainer}>
          <Ionicons name="person-add-outline" size={48} color={colors.textMuted} />
          <Text style={styles.emptyText}>Sélectionnez un coach pour démarrer</Text>
          <TouchableOpacity 
            onPress={() => {
              setCoachModalVisible(true);
              if (coaches.length === 0) loadCoaches();
            }}
            style={styles.newChatBtn}
          >
            <Text style={styles.newChatBtnText}>Nouveau Chat</Text>
          </TouchableOpacity>
        </View>

        {/* Coach Selection Modal */}
        <Modal visible={coachModalVisible} transparent animationType="slide" onRequestClose={() => setCoachModalVisible(false)}>
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>Nouveau Chat</Text>
                <TouchableOpacity onPress={() => setCoachModalVisible(false)}>
                  <Ionicons name="close" size={24} color={colors.text} />
                </TouchableOpacity>
              </View>
              {loadingCoaches ? (
                <ActivityIndicator style={{ marginTop: 20 }} color={colors.primary} />
              ) : (
                <FlatList
                  data={coaches}
                  keyExtractor={item => item.id}
                  renderItem={({ item }) => (
                    <TouchableOpacity 
                      onPress={() => selectCoach(item)}
                      style={styles.coachRow}
                    >
                      <Image source={{ uri: getCoachAvatar(item) }} style={styles.coachRowAvatar} />
                      <Text style={styles.coachRowName}>{item.name}</Text>
                      <Ionicons name="chevron-forward" size={20} color={colors.textMuted} />
                    </TouchableOpacity>
                  )}
                />
              )}
            </View>
          </View>
        </Modal>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#0B1014' }} edges={['bottom', 'left', 'right']}>
      <WhatsAppChatScreen
        currentUserId={currentUserId!}
        recipientName={coachName}
        recipientAvatar={coachAvatar}
        online={true}
        messages={sortedMessages}
        loading={loadingHistory}
        errorMessage={errorMessage}
        onClearError={() => setErrorMessage(null)}
        onSendText={sendTextMessage}
        onStartRecording={startRecording}
        onStopAndSendRecording={stopAndSendRecording}
        recordingState={recording}
        sendingAudio={sendingAudio}
        playingAudioUrl={playingAudioUrl}
        playbackProgress={playbackProgress}
        onPlayAudio={playAudio}
        onBack={() => router.back()}
        onVideoCall={() => { setCallType('video'); setCallVisible(true); }}
        onAudioCall={() => { setCallType('audio'); setCallVisible(true); }}
      />

      <SimulatedCallModal
        visible={callVisible}
        onClose={() => { setCallVisible(false); setIncomingCall(null); }}
        coachName={incomingCall ? (incomingCall.callerName || coachName) : coachName}
        coachAvatar={incomingCall ? (incomingCall.callerAvatar || coachAvatar) : coachAvatar}
        callType={callType}
        channelName={incomingCall?.channelName}
        recipientId={incomingCall ? incomingCall.callerId : recipientId}
        isIncoming={!!incomingCall}
      />
    </SafeAreaView>
  );
}

const makeStyles = (colors: any) => StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 16,
  },
  emptyText: {
    color: colors.textMuted,
    fontFamily: Fonts.regular,
    fontSize: 14,
  },
  newChatBtn: {
    backgroundColor: colors.primary,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
  },
  newChatBtnText: {
    color: colors.primaryText,
    fontFamily: Fonts.bold,
    fontSize: 14,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    height: '75%',
    backgroundColor: colors.background,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  modalTitle: {
    color: colors.text,
    fontSize: 18,
    fontFamily: Fonts.bold,
  },
  coachRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    gap: 12,
  },
  coachRowAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
  },
  coachRowName: {
    flex: 1,
    color: colors.text,
    fontSize: 16,
    fontFamily: Fonts.regular,
  },
});
