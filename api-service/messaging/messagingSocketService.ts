import { Client, IMessage, StompSubscription } from '@stomp/stompjs';
import { TextDecoder, TextEncoder } from 'text-encoding';
import { sessionService } from '@/services/sessionService';
import { resolveWebSocketUrl } from '../networkConfig';
import {
  ChatMessageDto,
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
  private subscription: StompSubscription | null = null;
  private pendingQueue: ChatMessageDto[] = [];
  private isConnected = false;
  private intentionalDisconnect = false;

  async connect(options: MessagingSocketConnectOptions): Promise<void> {
    // If already connected with same config, skip
    if (this.client?.active && this.isConnected) {
      console.log('[STOMP] Already connected, skipping reconnect.');
      return;
    }

    // Deactivate old client cleanly before creating a new one
    if (this.client) {
      this.subscription?.unsubscribe();
      this.subscription = null;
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
        return new WebSocket(WS_URL, [], {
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

        const destination = options.subscribeDestination || DEFAULT_PRIVATE_QUEUE;
        this.subscription = this.client?.subscribe(destination, (message: IMessage) => {
          if (!message.body) return;
          try {
            const parsed = JSON.parse(message.body) as ChatMessageDto;
            options.onMessageReceived(normalizeMessageMediaUrls(parsed));
          } catch (e) {
            console.error('[STOMP] Failed to parse message body', e);
          }
        }) || null;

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
        this.subscription = null;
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

  disconnect(): void {
    this.intentionalDisconnect = true;
    this.subscription?.unsubscribe();
    this.subscription = null;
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
}

// Singleton — one shared instance across the whole app
export const messagingSocketService = new MessagingSocketService();
export default messagingSocketService;
