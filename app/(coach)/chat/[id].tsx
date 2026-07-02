import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Alert } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';

import {
  audioMessageService,
  ChatMessageDto,
  MessageType,
  messagingApiService,
  messagingSocketService,
  normalizeMediaUrl,
  RecordedAudioDto,
} from '@/api-service/messaging';
import { useAuth } from '@/context/auth';
import SimulatedCallModal from '@/components/messages/SimulatedCallModal';
import WhatsAppChatScreen from '@/components/messages/WhatsAppChatUI/WhatsAppChatScreen';

type ChatParams = {
  id: string;
  conversationId?: string;
  clientName?: string;
  clientAvatar?: string;
};

const fallbackAvatar = 'https://ui-avatars.com/api/?name=Client&background=00A884&color=fff';

export default function CoachChatScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<ChatParams>();
  const { user } = useAuth();

  const recipientId = params.id;
  const clientName = params.clientName || 'Client';
  const clientAvatar = params.clientAvatar || fallbackAvatar;

  const [messages, setMessages] = useState<ChatMessageDto[]>([]);
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [recording, setRecording] = useState(false);
  const [sendingAudio, setSendingAudio] = useState(false);
  const [playingAudioUrl, setPlayingAudioUrl] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [callVisible, setCallVisible] = useState(false);
  const [callType, setCallType] = useState<'audio' | 'video'>('audio');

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
      const exists = incoming.id ? previous.some((item) => item.id === incoming.id) : false;
      if (exists) {
        return previous.map((item) => (item.id === incoming.id ? incoming : item));
      }
      return [...previous, incoming];
    });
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

    void messagingSocketService.connect({
      currentUserId,
      onMessageReceived: (message) => {
        const currentRecipient = recipientIdRef.current;
        const isCurrentConversation =
          message.senderId === currentRecipient ||
          message.recipientId === currentRecipient ||
          message.senderId === currentUserId;

        if (isCurrentConversation) {
          appendOrReplaceMessage(message);
        }
      },
      onConnected: () => {
        setErrorMessage(null);
      },
      onError: (error) => {
        setErrorMessage('Connexion temps réel indisponible.');
      },
      onDisconnected: () => {},
      subscribeDestination: `/user/${currentUserId}/queue/messages`,
    });

    return () => {
      messagingSocketService.disconnect();
    };
  }, [currentUserId]);

  const sendTextMessage = useCallback((content: string) => {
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
      messagingSocketService.sendTextMessage(currentUserId, recipientId, content);
    } catch (error) {
      setErrorMessage('Message non envoyé. Vérifiez la connexion.');
    }
  }, [appendOrReplaceMessage, currentUserId, recipientId]);

  const startRecording = useCallback(async () => {
    try {
      setErrorMessage(null);
      await audioMessageService.startRecording();
      setRecording(true);
    } catch (error) {
      Alert.alert('Audio', "Impossible de démarrer l'enregistrement.");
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
      messagingSocketService.sendAudioMessage(currentUserId, recipientId, uploaded.audioUrl, durationSecs);
    } catch (error) {
      Alert.alert('Audio', "Impossible d'envoyer le message vocal.");
    } finally {
      setSendingAudio(false);
      if (!recordedAudio) {
        setRecording(false);
      }
    }
  }, [appendOrReplaceMessage, currentUserId, recipientId]);

  const playAudio = useCallback(async (url: string) => {
    try {
      const playableUrl = normalizeMediaUrl(url) || url;

      if (playingAudioUrl === url) {
        await audioMessageService.stopPlayback();
        setPlayingAudioUrl(null);
        return;
      }

      setPlayingAudioUrl(url);
      await audioMessageService.play(playableUrl, (status) => {
        if ('didJustFinish' in status && status.didJustFinish) {
          setPlayingAudioUrl(null);
        }
      });
    } catch (error) {
      setPlayingAudioUrl(null);
    }
  }, [playingAudioUrl]);

  if (!currentUserId) return null;

  return (
    <>
      <WhatsAppChatScreen
        currentUserId={currentUserId}
        recipientName={clientName}
        recipientAvatar={clientAvatar}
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
        onPlayAudio={playAudio}
        onBack={() => router.back()}
        onVideoCall={() => { setCallType('video'); setCallVisible(true); }}
        onAudioCall={() => { setCallType('audio'); setCallVisible(true); }}
      />
      <SimulatedCallModal
        visible={callVisible}
        onClose={() => setCallVisible(false)}
        coachName={clientName}
        coachAvatar={clientAvatar}
        callType={callType}
      />
    </>
  );
}
