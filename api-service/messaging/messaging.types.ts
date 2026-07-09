export enum MessageType {
  TEXT = 'TEXT',
  AUDIO = 'AUDIO',
  IMAGE = 'IMAGE',
}

export interface ChatMessageDto {
  id?: string;
  conversationId?: string;
  senderId: string;
  recipientId: string;
  content?: string;
  type: MessageType;
  audioUrl?: string;
  audioDurationSecs?: number;
  imageUrl?: string;
  timestamp?: string;
  read?: boolean;
}

export interface SendTextMessageDto {
  recipientId: string;
  content: string;
}

export interface SendAudioMessageDto {
  recipientId: string;
  audioUrl: string;
  audioDurationSecs: number;
}

export interface ConversationSummaryDto {
  conversationId: string;
  otherUserId: string;
  otherUserName: string;
  otherUserAvatar?: string;
  otherUserRole?: string;
  lastMessage: string;
  lastMessageAt: string;
  unreadCount: number;
}

export interface UploadAudioResponseDto {
  audioUrl: string;
  durationSecs?: number;
}

export interface PageDto<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  size: number;
  number: number;
  first: boolean;
  last: boolean;
  empty: boolean;
}

export interface RecordedAudioDto {
  uri: string;
  durationMillis: number;
  durationSecs: number;
  mimeType: 'audio/mp4';
  fileName: string;
}

export interface CallSignalDto {
  type: 'INITIATE' | 'ANSWER' | 'REJECT' | 'END';
  callerId?: string;
  callerName?: string;
  callerAvatar?: string;
  recipientId?: string;
  callType?: 'audio' | 'video';
  channelName?: string;
  token?: string;
  appId?: string;
}

export type MessageReceivedHandler = (message: ChatMessageDto) => void;
export type CallSignalHandler = (signal: CallSignalDto) => void;
export type MessagingConnectionHandler = () => void;
export type MessagingErrorHandler = (error: unknown) => void;
