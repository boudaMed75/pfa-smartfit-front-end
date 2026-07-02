import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
  Dimensions,
  Platform,
} from 'react-native';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import Reanimated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  withSequence,
  Easing,
  FadeIn,
  FadeOut,
  SlideInDown,
  SlideOutDown,
  ZoomIn,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Fonts } from '@/constants/theme';

const { width, height } = Dimensions.get('window');

type SimulatedCallModalProps = {
  visible: boolean;
  onClose: () => void;
  coachName: string;
  coachAvatar: string;
  callType: 'audio' | 'video';
};

export default function SimulatedCallModal({
  visible,
  onClose,
  coachName,
  coachAvatar,
  callType,
}: SimulatedCallModalProps) {
  const insets = useSafeAreaInsets();
  const [callState, setCallState] = useState<'ringing' | 'connected'>('ringing');
  const [duration, setDuration] = useState(0);
  const [isMuted, setIsMuted] = useState(false);
  const [isSpeaker, setIsSpeaker] = useState(false);
  const [isVideoOff, setIsVideoOff] = useState(false);

  // Pulse animation
  const pulseScale = useSharedValue(1);
  const dotOpacity = useSharedValue(1);

  // Ringing timeout
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    if (visible) {
      setDuration(0);
      setCallState('ringing');
      
      // Simulate ringing for 3 seconds before connecting
      timer = setTimeout(() => {
        setCallState('connected');
      }, 3000);
    }
    return () => clearTimeout(timer);
  }, [visible]);

  // Duration timer
  useEffect(() => {
    let timer: ReturnType<typeof setInterval>;
    if (callState === 'connected') {
      timer = setInterval(() => {
        setDuration((prev) => prev + 1);
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [callState]);

  // Animations
  useEffect(() => {
    if (visible) {
      pulseScale.value = withRepeat(
        withSequence(
          withTiming(1.15, { duration: 1500, easing: Easing.inOut(Easing.ease) }),
          withTiming(1, { duration: 1500, easing: Easing.inOut(Easing.ease) })
        ),
        -1,
        true
      );
      
      dotOpacity.value = withRepeat(
        withSequence(
          withTiming(0.3, { duration: 800 }),
          withTiming(1, { duration: 800 })
        ),
        -1,
        true
      );
    } else {
      pulseScale.value = 1;
      dotOpacity.value = 1;
    }
  }, [visible, pulseScale, dotOpacity]);

  const pulseStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pulseScale.value }],
  }));

  const dotStyle = useAnimatedStyle(() => ({
    opacity: dotOpacity.value,
  }));

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  if (!visible) return null;

  const isRinging = callState === 'ringing';

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <Reanimated.View style={styles.container} entering={FadeIn} exiting={FadeOut}>
        {callType === 'audio' ? (
          // --- AUDIO CALL UI ---
          <View style={styles.absoluteFill}>
            <Image
              source={{ uri: coachAvatar }}
              style={styles.absoluteFill}
              blurRadius={50}
              contentFit="cover"
            />
            <LinearGradient
              colors={['rgba(11, 16, 20, 0.6)', 'rgba(11, 16, 20, 0.95)']}
              style={styles.absoluteFill}
            />

            <View style={[styles.content, { paddingTop: insets.top + 60 }]}>
              <View style={styles.avatarContainer}>
                <Reanimated.View style={[styles.pulseRing, pulseStyle]} />
                <Reanimated.View style={[styles.pulseRingInner, pulseStyle]} />
                <Image source={{ uri: coachAvatar }} style={styles.avatar} />
              </View>

              <View style={styles.textContainer}>
                <Text style={styles.nameText}>{coachName}</Text>
                {isRinging ? (
                  <Reanimated.Text style={[styles.callStateText, dotStyle]}>
                    Appel sortant...
                  </Reanimated.Text>
                ) : (
                  <Text style={styles.durationText}>{formatTime(duration)}</Text>
                )}
              </View>
            </View>

            <Reanimated.View
              entering={SlideInDown.delay(200).springify()}
              exiting={SlideOutDown}
              style={[styles.controlsContainer, { paddingBottom: insets.bottom + 40 }]}
            >
              <BlurView intensity={20} tint="dark" style={styles.glassBackground}>
                <TouchableOpacity
                  style={[styles.controlBtn, isSpeaker && styles.controlBtnActive]}
                  onPress={() => setIsSpeaker(!isSpeaker)}
                >
                  <Ionicons name={isSpeaker ? 'volume-high' : 'volume-medium'} size={26} color="#FFF" />
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.controlBtn, isMuted && styles.controlBtnActive]}
                  onPress={() => setIsMuted(!isMuted)}
                >
                  <Ionicons name={isMuted ? 'mic-off' : 'mic'} size={26} color="#FFF" />
                </TouchableOpacity>

                <TouchableOpacity style={styles.endCallBtn} onPress={onClose}>
                  <Ionicons name="call" size={32} color="#FFF" style={{ transform: [{ rotate: '135deg' }] }} />
                </TouchableOpacity>
              </BlurView>
            </Reanimated.View>
          </View>
        ) : (
          // --- VIDEO CALL UI ---
          <View style={styles.absoluteFill}>
            {/* Coach's simulated video feed */}
            <Image
              source={{ uri: coachAvatar }}
              style={styles.absoluteFill}
              blurRadius={isRinging ? 20 : 0}
              contentFit="cover"
            />
            
            {/* Darken if ringing */}
            {isRinging && (
               <View style={[styles.absoluteFill, { backgroundColor: 'rgba(0,0,0,0.5)' }]} />
            )}

            {/* Top overlay */}
            <LinearGradient
              colors={['rgba(0,0,0,0.8)', 'transparent']}
              style={[styles.videoTopOverlay, { paddingTop: insets.top + 20 }]}
            >
              <Text style={styles.nameText}>{coachName}</Text>
              {isRinging ? (
                <Reanimated.Text style={[styles.callStateText, dotStyle]}>
                  Sonnerie en cours...
                </Reanimated.Text>
              ) : (
                <Text style={styles.durationText}>{formatTime(duration)}</Text>
              )}
            </LinearGradient>

            {/* Simulated User PiP (Picture in Picture) */}
            {!isRinging && (
              <Reanimated.View entering={ZoomIn.delay(300).springify()} style={styles.pipContainer}>
                {isVideoOff ? (
                  <View style={styles.pipMuted}>
                    <Ionicons name="person" size={40} color="#8696A0" />
                  </View>
                ) : (
                  <Image
                    source={{ uri: 'https://ui-avatars.com/api/?name=You&background=333&color=fff' }}
                    style={styles.pipImage}
                  />
                )}
              </Reanimated.View>
            )}

            {/* Bottom Controls */}
            <Reanimated.View
              entering={SlideInDown.delay(200).springify()}
              exiting={SlideOutDown}
              style={[styles.controlsContainer, { paddingBottom: insets.bottom + 40 }]}
            >
              <BlurView intensity={30} tint="dark" style={styles.glassBackground}>
                <TouchableOpacity
                  style={[styles.controlBtn, isVideoOff && styles.controlBtnActive]}
                  onPress={() => setIsVideoOff(!isVideoOff)}
                >
                  <Ionicons name={isVideoOff ? 'videocam-off' : 'videocam'} size={26} color="#FFF" />
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.controlBtn, isMuted && styles.controlBtnActive]}
                  onPress={() => setIsMuted(!isMuted)}
                >
                  <Ionicons name={isMuted ? 'mic-off' : 'mic'} size={26} color="#FFF" />
                </TouchableOpacity>

                <TouchableOpacity style={styles.endCallBtn} onPress={onClose}>
                  <Ionicons name="call" size={32} color="#FFF" style={{ transform: [{ rotate: '135deg' }] }} />
                </TouchableOpacity>
              </BlurView>
            </Reanimated.View>
          </View>
        )}
      </Reanimated.View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  absoluteFill: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#0B1014',
  },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  textContainer: {
    alignItems: 'center',
    marginTop: 60,
    height: 100, // Fixed height to prevent layout shift
  },
  callStateText: {
    color: '#00A884',
    fontFamily: Fonts?.medium,
    fontSize: 16,
    letterSpacing: 0.5,
  },
  nameText: {
    color: '#FFFFFF',
    fontFamily: Fonts?.bold,
    fontSize: 32,
    marginBottom: 8,
    textShadowColor: 'rgba(0, 0, 0, 0.3)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
  durationText: {
    color: '#00A884',
    fontFamily: Fonts?.medium,
    fontSize: 20,
    letterSpacing: 1,
  },
  avatarContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatar: {
    width: 150,
    height: 150,
    borderRadius: 75,
    borderWidth: 4,
    borderColor: '#00A884',
    backgroundColor: '#1E2D2F',
    zIndex: 10,
  },
  pulseRing: {
    position: 'absolute',
    width: 240,
    height: 240,
    borderRadius: 120,
    backgroundColor: 'rgba(0, 168, 132, 0.15)',
  },
  pulseRingInner: {
    position: 'absolute',
    width: 190,
    height: 190,
    borderRadius: 95,
    backgroundColor: 'rgba(0, 168, 132, 0.3)',
  },
  controlsContainer: {
    position: 'absolute',
    bottom: 0,
    width: '100%',
    alignItems: 'center',
  },
  glassBackground: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 25,
    paddingVertical: 15,
    paddingHorizontal: 25,
    borderRadius: 40,
    overflow: 'hidden',
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.15)',
  },
  controlBtn: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: 'rgba(255,255,255,0.1)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  controlBtnActive: {
    backgroundColor: 'rgba(255,255,255,0.25)',
  },
  endCallBtn: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#EF4444',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#EF4444',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 8,
    marginLeft: 10,
  },
  videoTopOverlay: {
    position: 'absolute',
    top: 0,
    width: '100%',
    alignItems: 'center',
    paddingBottom: 40,
    zIndex: 10,
  },
  pipContainer: {
    position: 'absolute',
    bottom: 160,
    right: 20,
    width: 120,
    height: 170,
    borderRadius: 16,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.4)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.5,
    shadowRadius: 15,
    elevation: 12,
    backgroundColor: '#1E2D2F',
  },
  pipImage: {
    width: '100%',
    height: '100%',
  },
  pipMuted: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#0B1014',
  },
});
