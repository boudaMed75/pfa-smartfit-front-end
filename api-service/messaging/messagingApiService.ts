import { authApi } from '../apiClient';
import {
  ChatMessageDto,
  ConversationSummaryDto,
  PageDto,
  UploadAudioResponseDto,
} from './messaging.types';
import { normalizeMediaUrl, normalizeMessageMediaUrls } from './messagingUrl';

const CHAT_PREFIX = '/api/v1/chat';
const MEDIA_PREFIX = '/api/v1/media';

export const messagingApiService = {
  async getConversations(): Promise<ConversationSummaryDto[]> {
    const response = await authApi.get<ConversationSummaryDto[]>(`${CHAT_PREFIX}/conversations`);
    return response.data;
  },

  async getHistory(
    otherUserId: string,
    page: number = 0,
    size: number = 20
  ): Promise<PageDto<ChatMessageDto>> {
    const response = await authApi.get<PageDto<ChatMessageDto>>(`${CHAT_PREFIX}/history/${otherUserId}`, {
      params: { page, size },
    });
    return {
      ...response.data,
      content: response.data.content.map(normalizeMessageMediaUrls),
    };
  },

  async markAsRead(conversationId: string): Promise<void> {
    await authApi.put(`${CHAT_PREFIX}/read/${conversationId}`);
  },

  async sendMessage(dto: Partial<ChatMessageDto>): Promise<ChatMessageDto> {
    const response = await authApi.post<ChatMessageDto>(`${CHAT_PREFIX}/send`, dto);
    return normalizeMessageMediaUrls(response.data);
  },

  async uploadAudio(
    fileUri: string,
    fileName: string = 'voice_message.mp4',
    mimeType: string = 'audio/mp4'
  ): Promise<UploadAudioResponseDto> {
    const formData = new FormData();

    formData.append('file', {
      uri: fileUri,
      name: fileName,
      type: mimeType,
    } as unknown as Blob);

    const response = await authApi.post<UploadAudioResponseDto>(`${MEDIA_PREFIX}/audio/upload`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });

    return {
      ...response.data,
      audioUrl: normalizeMediaUrl(response.data.audioUrl) || response.data.audioUrl,
    };
  },
};

export default messagingApiService;
