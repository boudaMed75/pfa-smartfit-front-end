import { BASE_URL } from '../apiClient';
import { ChatMessageDto } from './messaging.types';

const localhostPattern = /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?/i;

export function normalizeMediaUrl(url?: string): string | undefined {
  if (!url) return url;

  if (url.startsWith('/')) {
    return `${BASE_URL}${url}`;
  }

  if (!localhostPattern.test(url)) {
    return url;
  }

  try {
    const mediaUrl = new URL(url);
    const apiUrl = new URL(BASE_URL);
    mediaUrl.protocol = apiUrl.protocol;
    mediaUrl.hostname = apiUrl.hostname;
    mediaUrl.port = apiUrl.port;
    return mediaUrl.toString();
  } catch {
    return url.replace(localhostPattern, BASE_URL);
  }
}

export function normalizeMessageMediaUrls(message: ChatMessageDto): ChatMessageDto {
  return {
    ...message,
    audioUrl: normalizeMediaUrl(message.audioUrl),
    imageUrl: normalizeMediaUrl(message.imageUrl),
  };
}
