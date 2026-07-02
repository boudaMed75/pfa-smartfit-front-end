import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View, Animated } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import Reanimated, { FadeInDown } from 'react-native-reanimated';
import { ChatMessageDto, MessageType } from '@/api-service/messaging';
import { Fonts } from '@/constants/theme';

interface Props {
  msg: ChatMessageDto;
  fromMe: boolean;
  playingAudioUrl: string | null;
  playbackProgress: number;
  onPlayAudio: (url: string) => void;
  index: number;
  onLongPress: (msg: ChatMessageDto) => void;
}

const C = {
  bg:        '#0B1014',
  sent:      '#005C4B', // WhatsApp Dark green
  received:  '#202C33', // WhatsApp Dark grey
  accent:    '#00A884',
  text:      '#E9EDEF',
  sub:       '#8696A0',
  readColor: '#53BDEB',
};

const WAVE = [3, 6, 4, 9, 5, 11, 7, 4, 10, 6, 3, 8, 5, 9, 4, 7, 11, 5, 8, 3, 9, 4, 7, 10, 5];

function Waveform({ progress = 0, color = C.accent }: { progress?: number; color?: string }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', height: 22, gap: 2 }}>
      {WAVE.map((h, i) => {
        const isPlayed = progress > (i / WAVE.length);
        return (
          <View
            key={i}
            style={{
              width: 3,
              height: h * 2,
              borderRadius: 2,
              backgroundColor: isPlayed ? color : C.sub,
            }}
          />
        );
      })}
    </View>
  );
}

function formatTime(value?: string) {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return `${date.getHours().toString().padStart(2, '0')}:${date.getMinutes().toString().padStart(2, '0')}`;
}

export default function WhatsAppMessageBubble({ msg, fromMe, playingAudioUrl, playbackProgress, onPlayAudio, index, onLongPress }: Props) {
  const isAudio = msg.type === MessageType.AUDIO && !!msg.audioUrl;
  const isPlaying = playingAudioUrl === msg.audioUrl;
  const currentProgress = isPlaying ? playbackProgress : 0;

  return (
    <Reanimated.View
      entering={FadeInDown.delay(index < 3 ? index * 50 : 0).duration(250)}
      style={[
        styles.row,
        fromMe ? styles.rowRight : styles.rowLeft,
      ]}
    >
      <TouchableOpacity
        activeOpacity={0.8}
        onLongPress={() => onLongPress(msg)}
        style={[
          styles.bubble,
          fromMe ? styles.sentBubble : styles.receivedBubble,
          isAudio && { minWidth: 200 },
        ]}
      >
        {/* Tail (Optional, but gives the WhatsApp feel) */}
        <View style={[styles.tail, fromMe ? styles.tailRight : styles.tailLeft]} />

        {isAudio ? (
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            <TouchableOpacity
              onPress={() => msg.audioUrl && onPlayAudio(msg.audioUrl)}
              style={styles.playBtn}
            >
              <MaterialCommunityIcons name={isPlaying ? 'pause' : 'play'} size={24} color={C.sub} />
            </TouchableOpacity>
            <View style={{ flex: 1 }}>
              <Waveform progress={currentProgress} color={fromMe ? C.accent : '#53BDEB'} />
            </View>
            <Text style={styles.voiceDuration}>{msg.audioDurationSecs ? `${msg.audioDurationSecs}s` : ''}</Text>
          </View>
        ) : (
          <Text style={styles.msgText}>{msg.content}</Text>
        )}

        <View style={styles.timeLine}>
          <Text style={styles.timeText}>{formatTime(msg.timestamp)}</Text>
          {fromMe && (
            <MaterialCommunityIcons
              name="check-all"
              size={15}
              color={msg.read ? C.readColor : C.sub}
              style={{ marginLeft: 4 }}
            />
          )}
        </View>
      </TouchableOpacity>
    </Reanimated.View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    marginBottom: 6,
    paddingHorizontal: 16,
  },
  rowRight: {
    justifyContent: 'flex-end',
  },
  rowLeft: {
    justifyContent: 'flex-start',
  },
  bubble: {
    maxWidth: '80%',
    paddingHorizontal: 10,
    paddingTop: 6,
    paddingBottom: 6,
    borderRadius: 12,
    position: 'relative',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.15,
    shadowRadius: 1,
    elevation: 1,
  },
  sentBubble: {
    backgroundColor: C.sent,
    borderTopRightRadius: 0,
  },
  receivedBubble: {
    backgroundColor: C.received,
    borderTopLeftRadius: 0,
  },
  tail: {
    position: 'absolute',
    top: 0,
    width: 0,
    height: 0,
    borderTopWidth: 12,
    borderBottomWidth: 12,
    borderTopColor: 'transparent',
    borderBottomColor: 'transparent',
  },
  tailRight: {
    right: -8,
    borderLeftWidth: 10,
    borderLeftColor: C.sent,
  },
  tailLeft: {
    left: -8,
    borderRightWidth: 10,
    borderRightColor: C.received,
  },
  msgText: {
    fontSize: 15,
    color: C.text,
    fontFamily: Fonts.regular,
    lineHeight: 20,
    paddingRight: 10,
  },
  timeLine: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    alignSelf: 'flex-end',
    marginTop: 2,
  },
  timeText: {
    fontSize: 11,
    color: 'rgba(255,255,255,0.6)',
    fontFamily: Fonts.regular,
  },
  playBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  voiceDuration: {
    fontSize: 11,
    color: 'rgba(255,255,255,0.6)',
    fontFamily: Fonts.regular,
  },
});
