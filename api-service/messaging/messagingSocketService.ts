import { Client, IMessage, StompSubscription } from '@stomp/stompjs';
import { TextDecoder, TextEncoder } from 'text-encoding';
import { sessionService } from '@/services/sessionService';
import { resolveWebSocketUrl } from '../networkConfig';
import {
  ChatMessageDto,
  CallSignalDto,
  CallSignalHandler,
  MessageReceivedHandler,
  MessageType,
  MessagingConnectionHandler,
  MessagingErrorHandler,
} from './messaging.types';
import { normalizeMessageMediaUrls } from './messagingUrl';

Object.assign(globalThis as unknown as Record<string, unknown>, {
  TextEncoder,
  TextDecoder,
});

const SEND_DESTINATION = '/app/chat.private';
const DEFAULT_PRIVATE_QUEUE = '/user/queue/messages';

export interface MessagingSocketConnectOptions {
  currentUserId: string;
  onMessageReceived: MessageReceivedHandler;
  onConnected?: MessagingConnectionHandler;
  onDisconnected?: MessagingConnectionHandler;
  onError?: MessagingErrorHandler;
  subscribeDestination?: string;
}

class MessagingSocketService {
  private client: Client | null = null;
  private subscriptions: StompSubscription[] = [];
  private listeners: Set<MessageReceivedHandler> = new Set();
  private callListeners: Set<CallSignalHandler> = new Set();
  private pendingQueue: ChatMessageDto[] = [];
  private isConnected = false;
  private intentionalDisconnect = false;

  async connect(options: MessagingSocketConnectOptions): Promise<void> {
    // Add listener to the set
    if (options.onMessageReceived) {
      this.listeners.add(options.onMessageReceived);
    }

    // If already connected with same config, skip reconnecting
    if (this.client?.active && this.isConnected) {
      console.log('[STOMP] Already connected, listener added.');
      options.onConnected?.();
      return;
    }

    // Deactivate old client cleanly before creating a new one
    if (this.client) {
      this.subscriptions.forEach((sub) => sub.unsubscribe());
      this.subscriptions = [];
      this.intentionalDisconnect = true;
      await this.client.deactivate();
      this.client = null;
      this.isConnected = false;
    }

    const token = await sessionService.getToken();

    if (!token) {
      console.error('[STOMP] No JWT token found, cannot connect.');
      options.onError?.({ message: 'No auth token' });
      return;
    }

    // Si Spring Boot utilise `.withSockJS()`, le véritable endpoint WebSocket brut est sous `/websocket`
    const WS_URL = resolveWebSocketUrl('/ws-messaging/websocket');
    console.log(`[STOMP] Connecting to ${WS_URL} …`);
    this.intentionalDisconnect = false;

    this.client = new Client({
      webSocketFactory: () => {
        // En React Native (mobile), on peut passer des headers HTTP personnalisés au WebSocket.
        // Sur le web, cela n'est pas supporté par l'API standard WebSocket, on passe donc juste l'URL.
        const { Platform } = require('react-native');
        if (Platform.OS === 'web') {
          return new WebSocket(WS_URL);
        }
        return new (WebSocket as any)(WS_URL, [], {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
      },
      connectHeaders: { Authorization: `Bearer ${token}` },
      reconnectDelay: 5000,
      heartbeatIncoming: 20000,
      heartbeatOutgoing: 20000,
      forceBinaryWSFrames: true,
      appendMissingNULLonIncoming: true,
      debug: (message) => {
        if (__DEV__) {
          console.log('[STOMP]', message);
        }
      },
      onConnect: () => {
        console.log('[STOMP] ✅ Connected!');
        this.isConnected = true;

        const handleMsg = (message: IMessage) => {
          if (!message.body) return;
          try {
            const parsed = JSON.parse(message.body) as ChatMessageDto;
            const normalized = normalizeMessageMediaUrls(parsed);
            this.listeners.forEach((listener) => listener(normalized));
          } catch (e) {
            console.error('[STOMP] Failed to parse message body', e);
          }
        };

        const handleCallSignal = (message: IMessage) => {
          if (!message.body) return;
          try {
            const parsed = JSON.parse(message.body) as CallSignalDto;
            this.callListeners.forEach((listener) => listener(parsed));
          } catch (e) {
            console.error('[STOMP] Failed to parse call signal body', e);
          }
        };

        // Subscribe to incoming messages, sent confirmations, and call signals
        this.subscriptions = [
          this.client?.subscribe('/user/queue/messages', handleMsg),
          this.client?.subscribe('/user/queue/messages/sent', handleMsg),
          this.client?.subscribe('/user/queue/calls', handleCallSignal),
        ].filter(Boolean) as StompSubscription[];

        options.onConnected?.();

        // Drain the pending queue
        if (this.pendingQueue.length > 0) {
          console.log(`[STOMP] Draining ${this.pendingQueue.length} pending message(s)…`);
          const toSend = [...this.pendingQueue];
          this.pendingQueue = [];
          toSend.forEach((payload) => this.publishPayload(payload));
        }
      },
      onDisconnect: () => {
        console.warn('[STOMP] ⚠️ Disconnected.');
        this.isConnected = false;
        this.subscriptions = [];
        options.onDisconnected?.();
      },
      onStompError: (frame) => {
        console.error('[STOMP] ❌ STOMP Error:', frame.headers['message'], frame.body);
        this.isConnected = false;
        options.onError?.(frame);
      },
      onWebSocketError: (event) => {
        console.error('[STOMP] ❌ WebSocket Error:', event);
        this.isConnected = false;
        if (!this.intentionalDisconnect) {
          options.onError?.(event);
        }
      },
      onWebSocketClose: (event) => {
        console.warn('[STOMP] ⚠️ WebSocket Closed — code:', event.code, 'reason:', event.reason, 'clean:', event.wasClean);
        this.isConnected = false;
        if (!this.intentionalDisconnect) {
          options.onError?.({
            type: 'websocket-close',
            code: event.code,
            reason: event.reason,
            wasClean: event.wasClean,
            url: WS_URL,
          });
        }
      },
    });

    this.client.activate();
  }

  disconnect(handler?: MessageReceivedHandler): void {
    if (handler) {
      this.listeners.delete(handler);
      if (this.listeners.size > 0) {
        console.log(`[STOMP] Listener removed. Still ${this.listeners.size} active listener(s).`);
        return;
      }
    } else {
      this.listeners.clear();
    }

    this.intentionalDisconnect = true;
    this.subscriptions.forEach((sub) => sub.unsubscribe());
    this.subscriptions = [];
    this.isConnected = false;

    if (this.client) {
      void this.client.deactivate();
      this.client = null;
    }

    this.pendingQueue = [];
  }

  sendTextMessage(senderId: string, recipientId: string, content: string): void {
    this.publishPayload({
      senderId,
      recipientId,
      content,
      type: MessageType.TEXT,
    });
  }

  sendAudioMessage(
    senderId: string,
    recipientId: string,
    audioUrl: string,
    audioDurationSecs: number
  ): void {
    this.publishPayload({
      senderId,
      recipientId,
      audioUrl,
      audioDurationSecs,
      type: MessageType.AUDIO,
    });
  }

  private publishPayload(payload: ChatMessageDto): void {
    if (this.client?.connected && this.isConnected) {
      this.client.publish({
        destination: SEND_DESTINATION,
        body: JSON.stringify(payload),
      });
    } else {
      // Not yet connected → queue the message, it will be sent on onConnect
      console.warn('[STOMP] Not connected yet, queuing message:', payload.type);
      this.pendingQueue.push(payload);
    }
  }

  addCallListener(handler: CallSignalHandler): () => void {
    this.callListeners.add(handler);
    return () => {
      this.removeCallListener(handler);
    };
  }

  removeCallListener(handler: CallSignalHandler): void {
    this.callListeners.delete(handler);
  }
}

// Singleton — one shared instance across the whole app
export const messagingSocketService = new MessagingSocketService();
export default messagingSocketService;
