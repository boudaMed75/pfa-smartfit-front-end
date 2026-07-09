import { authApi } from '../apiClient';
import { CallSignalDto } from '../messaging/messaging.types';

export interface AgoraTokenResponse {
  token: string;
  channelName: string;
  appId: string;
  expiresIn: string;
  mode: 'live' | 'simulation';
}

class AgoraApiService {
  async getToken(channelName?: string): Promise<AgoraTokenResponse> {
    try {
      const response = await authApi.get<AgoraTokenResponse>('/api/v1/agora/token', {
        params: channelName ? { channelName } : undefined,
      });
      return response.data;
    } catch (error) {
      console.error('[AgoraApiService] Erreur lors de la récupération du token:', error);
      throw error;
    }
  }

  async initiateCall(signal: CallSignalDto): Promise<CallSignalDto> {
    try {
      const response = await authApi.post<CallSignalDto>('/api/v1/agora/call/initiate', signal);
      return response.data;
    } catch (error) {
      console.error('[AgoraApiService] Erreur lors de l\'initiation de l\'appel:', error);
      throw error;
    }
  }

  async sendSignal(signal: CallSignalDto): Promise<CallSignalDto> {
    try {
      const response = await authApi.post<CallSignalDto>('/api/v1/agora/call/signal', signal);
      return response.data;
    } catch (error) {
      console.error('[AgoraApiService] Erreur lors de l\'envoi du signal d\'appel:', error);
      throw error;
    }
  }
}

export const agoraApiService = new AgoraApiService();
export default agoraApiService;
