import React, { useEffect, useState, useRef } from 'react';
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
import { WebView } from 'react-native-webview';
import { Fonts } from '@/constants/theme';
import { agoraApiService } from '@/api-service/agora/agoraApiService';
import { messagingSocketService } from '@/api-service/messaging/messagingSocketService';
import { sessionService } from '@/services/sessionService';

const { width, height } = Dimensions.get('window');

type SimulatedCallModalProps = {
  visible: boolean;
  onClose: () => void;
  coachName: string;
  coachAvatar: string;
  callType: 'audio' | 'video';
  channelName?: string;
  recipientId?: string;
  isIncoming?: boolean;
  onAnswer?: () => void;
  onReject?: () => void;
};

export function SimulatedCallModal({
  visible,
  onClose,
  coachName,
  coachAvatar,
  callType,
  channelName,
  recipientId,
  isIncoming = false,
  onAnswer,
  onReject,
}: SimulatedCallModalProps) {
  const insets = useSafeAreaInsets();
  const [callState, setCallState] = useState<'ringing' | 'incoming' | 'connected'>('ringing');
  const [duration, setDuration] = useState(0);
  const [isMuted, setIsMuted] = useState(false);
  const [isSpeaker, setIsSpeaker] = useState(false);
  const [isVideoOff, setIsVideoOff] = useState(false);
  
  const [agoraToken, setAgoraToken] = useState<string | null>(null);
  const [agoraAppId, setAgoraAppId] = useState<string | null>(null);
  const [agoraChannel, setAgoraChannel] = useState<string | null>(null);
  const webViewRef = useRef<any>(null);

  // Pulse animation
  const pulseScale = useSharedValue(1);
  const dotOpacity = useSharedValue(1);

  // Initialize Agora Call / Token & Signaling
  useEffect(() => {
    let isMounted = true;
    if (visible) {
      setDuration(0);
      setIsMuted(false);
      setIsSpeaker(false);
      setIsVideoOff(false);

      if (isIncoming) {
        setCallState('incoming');
      } else {
        setCallState('ringing');
        const initCall = async () => {
          try {
            const user = await sessionService.getUserSession();
            const currentUserId = user?.id || 'me';
            const currentUserName = user?.prenom ? `${user.prenom} ${user.nom}` : 'Utilisateur';
            const currentUserAvatar = user?.photoProfil || 'https://ui-avatars.com/api/?name=User';
            
            const targetChannel = channelName || `call_${[currentUserId, recipientId || 'other'].sort().join('_')}`;
            if (isMounted) setAgoraChannel(targetChannel);

            const tokenRes = await agoraApiService.getToken(targetChannel);
            if (isMounted) {
              setAgoraToken(tokenRes.token);
              setAgoraAppId(tokenRes.appId);
            }

            if (recipientId) {
              await agoraApiService.initiateCall({
                type: 'INITIATE',
                recipientId,
                callerId: currentUserId,
                callerName: currentUserName,
                callerAvatar: currentUserAvatar,
                callType,
                channelName: targetChannel,
                token: tokenRes.token,
                appId: tokenRes.appId,
              });
            }
          } catch (error) {
            console.error('[SimulatedCallModal] Erreur initialisation Agora:', error);
          }
        };
        initCall();
      }
    }
    return () => {
      isMounted = false;
    };
  }, [visible, isIncoming, channelName, recipientId, callType]);

  // Listen for Call Signals (ANSWER, REJECT, END)
  useEffect(() => {
    if (!visible) return;

    const removeListener = messagingSocketService.addCallListener((signal) => {
      console.log('[SimulatedCallModal] Signal reçu via STOMP:', signal);
      if (signal.type === 'ANSWER') {
        setCallState('connected');
      } else if (signal.type === 'REJECT' || signal.type === 'END') {
        onClose();
      }
    });

    return () => {
      removeListener();
    };
  }, [visible, onClose]);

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

  const handleAnswerCall = async () => {
    try {
      if (onAnswer) onAnswer();
      setCallState('connected');
      const targetChannel = channelName || agoraChannel || 'default_channel';
      const tokenRes = await agoraApiService.getToken(targetChannel);
      setAgoraToken(tokenRes.token);
      setAgoraAppId(tokenRes.appId);
      setAgoraChannel(targetChannel);

      if (recipientId) {
        await agoraApiService.sendSignal({
          type: 'ANSWER',
          recipientId,
          channelName: targetChannel,
        });
      }
    } catch (e) {
      console.error('[SimulatedCallModal] Erreur réponse Agora:', e);
    }
  };

  const handleRejectCall = async () => {
    try {
      if (onReject) onReject();
      if (recipientId) {
        await agoraApiService.sendSignal({
          type: 'REJECT',
          recipientId,
          channelName: channelName || agoraChannel || 'default_channel',
        });
      }
    } catch (e) {}
    onClose();
  };

  const handleEndCall = async () => {
    try {
      if (webViewRef.current) {
        webViewRef.current.postMessage(JSON.stringify({ action: 'leave' }));
      }
      if (recipientId) {
        await agoraApiService.sendSignal({
          type: 'END',
          recipientId,
          channelName: channelName || agoraChannel || 'default_channel',
        });
      }
    } catch (e) {}
    onClose();
  };

  const toggleMute = () => {
    const next = !isMuted;
    setIsMuted(next);
    if (webViewRef.current) {
      webViewRef.current.postMessage(JSON.stringify({ action: 'toggleMute' }));
    }
  };

  const toggleVideo = () => {
    const next = !isVideoOff;
    setIsVideoOff(next);
    if (webViewRef.current) {
      webViewRef.current.postMessage(JSON.stringify({ action: 'toggleVideo' }));
    }
  };

  if (!visible) return null;

  const isRinging = callState === 'ringing';
  const isIncomingState = callState === 'incoming';

  // HTML content for Agora Web SDK inside WebView / iframe
  const htmlContent = `
<!DOCTYPE html>
<html>
<head>
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
  <script src="https://download.agora.io/sdk/release/AgoraRTC_N-4.22.0.js"></script>
  <style>
    body { margin: 0; padding: 0; background-color: #0B1014; overflow: hidden; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; }
    #remote-playerlist { width: 100vw; height: 100vh; position: absolute; top: 0; left: 0; display: flex; align-items: center; justify-content: center; }
    #local-player { width: 120px; height: 160px; position: absolute; bottom: 160px; right: 20px; z-index: 10; border-radius: 16px; overflow: hidden; border: 2px solid rgba(255,255,255,0.4); background: #1E2D2F; box-shadow: 0 8px 15px rgba(0,0,0,0.5); }
    .player { width: 100%; height: 100%; }
    .status { position: absolute; top: 45%; left: 50%; transform: translate(-50%, -50%); color: #00A884; font-size: 16px; font-weight: 600; text-align: center; z-index: 5; padding: 12px 24px; background: rgba(0,0,0,0.7); border-radius: 20px; border: 1px solid rgba(0,168,132,0.3); }
  </style>
</head>
<body>
  <div id="status" class="status">Connexion au salon Agora en cours...</div>
  <div id="remote-playerlist"></div>
  <div id="local-player"></div>
  <script>
    var client = AgoraRTC.createClient({ mode: "rtc", codec: "vp8" });
    var localTracks = { videoTrack: null, audioTrack: null };
    var remoteUsers = {};
    var appId = "${agoraAppId || 'MOCK_AGORA_APP_ID'}";
    var channel = "${agoraChannel || 'test_channel'}";
    var token = ${agoraToken ? '"' + agoraToken + '"' : 'null'};
    var uid = null;
    var callType = "${callType}";
    var isMuted = false;
    var isVideoOff = false;

    async function init() {
      try {
        if (appId === "MOCK_AGORA_APP_ID" || appId === "VOTRE_APP_ID" || !appId) {
          document.getElementById("status").innerHTML = "⚡ Mode Dev / Simulation Agora<br><span style='font-size:12px;color:#8696A0;'>(Clés Agora non configurées sur le serveur)</span>";
          return;
        }

        client.on("user-published", async (user, mediaType) => {
          await client.subscribe(user, mediaType);
          if (mediaType === "video") {
            document.getElementById("status").style.display = "none";
            const remoteVideoTrack = user.videoTrack;
            const playerContainer = document.createElement("div");
            playerContainer.id = "player-" + user.uid;
            playerContainer.className = "player";
            document.getElementById("remote-playerlist").appendChild(playerContainer);
            remoteVideoTrack.play(playerContainer);
          }
          if (mediaType === "audio") {
            user.audioTrack.play();
          }
        });

        client.on("user-unpublished", (user, mediaType) => {
          if (mediaType === "video") {
            const playerContainer = document.getElementById("player-" + user.uid);
            if (playerContainer) playerContainer.remove();
          }
        });

        uid = await client.join(appId, channel, token || null, null);

        if (callType === "video") {
          localTracks.audioTrack = await AgoraRTC.createMicrophoneAudioTrack();
          localTracks.videoTrack = await AgoraRTC.createCameraVideoTrack();
          document.getElementById("status").style.display = "none";
          localTracks.videoTrack.play("local-player");
          await client.publish([localTracks.audioTrack, localTracks.videoTrack]);
        } else {
          localTracks.audioTrack = await AgoraRTC.createMicrophoneAudioTrack();
          document.getElementById("status").innerHTML = "🎧 Appel Audio Agora Connecté";
          await client.publish([localTracks.audioTrack]);
        }
        window.ReactNativeWebView && window.ReactNativeWebView.postMessage(JSON.stringify({ type: 'connected', uid }));
      } catch (e) {
        console.error(e);
        document.getElementById("status").innerHTML = "⚠️ Erreur Agora: " + e.message;
        window.ReactNativeWebView && window.ReactNativeWebView.postMessage(JSON.stringify({ type: 'error', error: e.message }));
      }
    }

    window.addEventListener("message", function(event) {
      try {
        var msg = JSON.parse(event.data);
        if (msg.action === "toggleMute" && localTracks.audioTrack) {
          isMuted = !isMuted;
          localTracks.audioTrack.setEnabled(!isMuted);
        }
        if (msg.action === "toggleVideo" && localTracks.videoTrack) {
          isVideoOff = !isVideoOff;
          localTracks.videoTrack.setEnabled(!isVideoOff);
          document.getElementById("local-player").style.display = isVideoOff ? "none" : "block";
        }
        if (msg.action === "leave") {
          leave();
        }
      } catch(e) {}
    });

    async function leave() {
      for (trackName in localTracks) {
        var track = localTracks[trackName];
        if(track) { track.stop(); track.close(); localTracks[trackName] = null; }
      }
      await client.leave();
    }

    init();
  </script>
</body>
</html>
  `;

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
                ) : isIncomingState ? (
                  <Reanimated.Text style={[styles.callStateText, dotStyle]}>
                    Appel entrant...
                  </Reanimated.Text>
                ) : (
                  <Text style={styles.durationText}>{formatTime(duration)}</Text>
                )}
              </View>

              {isIncomingState && (
                <View style={styles.incomingButtonsContainer}>
                  <TouchableOpacity style={styles.rejectBtn} onPress={handleRejectCall}>
                    <Ionicons name="call" size={28} color="#FFF" style={{ transform: [{ rotate: '135deg' }] }} />
                    <Text style={styles.btnLabel}>Refuser</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.answerBtn} onPress={handleAnswerCall}>
                    <Ionicons name="call" size={28} color="#FFF" />
                    <Text style={styles.btnLabel}>Accepter</Text>
                  </TouchableOpacity>
                </View>
              )}
            </View>

            {/* Hidden WebView for Audio Agora stream when connected */}
            {callState === 'connected' && (
              <View style={{ width: 0, height: 0, overflow: 'hidden', position: 'absolute' }}>
                {Platform.OS === 'web' ? (
                  <iframe srcDoc={htmlContent} style={{ width: 0, height: 0, border: 'none' }} allow="microphone; autoplay" />
                ) : (
                  <WebView ref={webViewRef} source={{ html: htmlContent }} javaScriptEnabled={true} mediaPlaybackRequiresUserAction={false} allowsInlineMediaPlayback={true} originWhitelist={['*']} />
                )}
              </View>
            )}

            {!isIncomingState && (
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
                    onPress={toggleMute}
                  >
                    <Ionicons name={isMuted ? 'mic-off' : 'mic'} size={26} color="#FFF" />
                  </TouchableOpacity>

                  <TouchableOpacity style={styles.endCallBtn} onPress={handleEndCall}>
                    <Ionicons name="call" size={32} color="#FFF" style={{ transform: [{ rotate: '135deg' }] }} />
                  </TouchableOpacity>
                </BlurView>
              </Reanimated.View>
            )}
          </View>
        ) : (
          // --- VIDEO CALL UI ---
          <View style={styles.absoluteFill}>
            {/* When connected, show real Agora Video Feed */}
            {callState === 'connected' ? (
              <View style={styles.absoluteFill}>
                {Platform.OS === 'web' ? (
                  <iframe
                    srcDoc={htmlContent}
                    style={{ width: '100%', height: '100%', border: 'none', position: 'absolute', top: 0, left: 0 }}
                    allow="camera; microphone; autoplay"
                  />
                ) : (
                  <WebView
                    ref={webViewRef}
                    source={{ html: htmlContent }}
                    style={styles.absoluteFill}
                    javaScriptEnabled={true}
                    domStorageEnabled={true}
                    mediaPlaybackRequiresUserAction={false}
                    allowsInlineMediaPlayback={true}
                    originWhitelist={['*']}
                  />
                )}
              </View>
            ) : (
              // Background image while ringing or incoming
              <Image
                source={{ uri: coachAvatar }}
                style={styles.absoluteFill}
                blurRadius={20}
                contentFit="cover"
              />
            )}
            
            {(isRinging || isIncomingState) && (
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
              ) : isIncomingState ? (
                <Reanimated.Text style={[styles.callStateText, dotStyle]}>
                  Appel vidéo entrant...
                </Reanimated.Text>
              ) : (
                <Text style={styles.durationText}>{formatTime(duration)}</Text>
              )}
            </LinearGradient>

            {/* Incoming Call buttons */}
            {isIncomingState && (
              <View style={[styles.content, { zIndex: 20 }]}>
                <View style={styles.incomingButtonsContainer}>
                  <TouchableOpacity style={styles.rejectBtn} onPress={handleRejectCall}>
                    <Ionicons name="call" size={28} color="#FFF" style={{ transform: [{ rotate: '135deg' }] }} />
                    <Text style={styles.btnLabel}>Refuser</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.answerBtn} onPress={handleAnswerCall}>
                    <Ionicons name="call" size={28} color="#FFF" />
                    <Text style={styles.btnLabel}>Accepter</Text>
                  </TouchableOpacity>
                </View>
              </View>
            )}

            {/* User PiP (Picture in Picture) while ringing */}
            {isRinging && (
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
            {!isIncomingState && (
              <Reanimated.View
                entering={SlideInDown.delay(200).springify()}
                exiting={SlideOutDown}
                style={[styles.controlsContainer, { paddingBottom: insets.bottom + 40 }]}
              >
                <BlurView intensity={30} tint="dark" style={styles.glassBackground}>
                  <TouchableOpacity
                    style={[styles.controlBtn, isVideoOff && styles.controlBtnActive]}
                    onPress={toggleVideo}
                  >
                    <Ionicons name={isVideoOff ? 'videocam-off' : 'videocam'} size={26} color="#FFF" />
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[styles.controlBtn, isMuted && styles.controlBtnActive]}
                    onPress={toggleMute}
                  >
                    <Ionicons name={isMuted ? 'mic-off' : 'mic'} size={26} color="#FFF" />
                  </TouchableOpacity>

                  <TouchableOpacity style={styles.endCallBtn} onPress={handleEndCall}>
                    <Ionicons name="call" size={32} color="#FFF" style={{ transform: [{ rotate: '135deg' }] }} />
                  </TouchableOpacity>
                </BlurView>
              </Reanimated.View>
            )}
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
    height: 100,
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
  incomingButtonsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 40,
    marginTop: 30,
  },
  answerBtn: {
    alignItems: 'center',
    justifyContent: 'center',
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: '#00A884',
    shadowColor: '#00A884',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 8,
  },
  rejectBtn: {
    alignItems: 'center',
    justifyContent: 'center',
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: '#EF4444',
    shadowColor: '#EF4444',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 8,
  },
  btnLabel: {
    color: '#FFF',
    fontSize: 12,
    fontFamily: Fonts?.medium,
    position: 'absolute',
    bottom: -22,
  },
});

export default SimulatedCallModal;
