import { Audio, AVPlaybackStatus } from 'expo-av';
import { RecordedAudioDto } from './messaging.types';

class AudioMessageService {
  private recording: Audio.Recording | null = null;
  private sound: Audio.Sound | null = null;

  async requestMicrophonePermission(): Promise<boolean> {
    const permission = await Audio.requestPermissionsAsync();
    return permission.granted;
  }

  async startRecording(): Promise<void> {
    const hasPermission = await this.requestMicrophonePermission();

    if (!hasPermission) {
      throw new Error('Permission microphone refusee.');
    }

    if (this.recording) {
      try {
        await this.recording.stopAndUnloadAsync();
      } catch (e) {}
      this.recording = null;
    }

    await Audio.setAudioModeAsync({
      allowsRecordingIOS: true,
      playsInSilentModeIOS: true,
      shouldDuckAndroid: true,
      playThroughEarpieceAndroid: false,
      staysActiveInBackground: false,
    });

    const { recording } = await Audio.Recording.createAsync(Audio.RecordingOptionsPresets.HIGH_QUALITY);
    this.recording = recording;
  }

  async stopRecording(): Promise<RecordedAudioDto> {
    if (!this.recording) {
      throw new Error('Aucun enregistrement audio en cours.');
    }

    const activeRecording = this.recording;
    this.recording = null;

    await activeRecording.stopAndUnloadAsync();
    const uri = activeRecording.getURI();
    const status = await activeRecording.getStatusAsync();

    await Audio.setAudioModeAsync({
      allowsRecordingIOS: false,
      playsInSilentModeIOS: true,
    });

    if (!uri) {
      throw new Error("Impossible de recuperer le fichier audio enregistre.");
    }

    const durationMillis = status.durationMillis ?? 0;

    return {
      uri,
      durationMillis,
      durationSecs: Math.ceil(durationMillis / 1000),
      mimeType: 'audio/mp4',
      fileName: `voice_message_${Date.now()}.mp4`,
    };
  }

  async play(uri: string, onStatusUpdate?: (status: AVPlaybackStatus) => void): Promise<void> {
    await this.stopPlayback();

    const { sound } = await Audio.Sound.createAsync(
      { uri },
      { shouldPlay: true, progressUpdateIntervalMillis: 50 },
      onStatusUpdate
    );

    this.sound = sound;
  }

  async pause(): Promise<void> {
    await this.sound?.pauseAsync();
  }

  async resume(): Promise<void> {
    await this.sound?.playAsync();
  }

  async stopPlayback(): Promise<void> {
    if (!this.sound) {
      return;
    }

    await this.sound.stopAsync();
    await this.sound.unloadAsync();
    this.sound = null;
  }
}

export const audioMessageService = new AudioMessageService();
export default audioMessageService;
