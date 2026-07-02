const fs = require('fs');
const path = require('path');

const targetFile = path.join(__dirname, '../app/(coach)/chat/[id].tsx');
let content = fs.readFileSync(targetFile, 'utf8');

// 1. Imports
content = content.replace(
  "import { Fonts } from '@/constants/theme';",
  "import { Fonts } from '@/constants/theme';\nimport { Audio } from 'expo-av';\nimport * as ImagePicker from 'expo-image-picker';\nimport { Image } from 'expo-image';"
);

// 2. Types
content = content.replace(
  "type MsgType    = 'text' | 'voice';",
  "type MsgType    = 'text' | 'voice' | 'image';"
);

content = content.replace(
  "  voiceDuration?: string;\n  sender: 'coach' | 'client';",
  "  voiceDuration?: string;\n  uri?: string;\n  sender: 'coach' | 'client';"
);

// 3. VoiceBubble
const voiceBubbleTarget = `function VoiceBubble({ msg }: { msg: Message }) {
  const [playing, setPlaying] = useState(false);
  const isCoach = msg.sender === 'coach';
  return (
    <View style={[s.bubble, isCoach ? s.sentBubble : s.receivedBubble, { minWidth: 200 }]}>
      {msg.forwarded && (
        <View style={s.forwardedTag}>
          <MaterialCommunityIcons name="share" size={11} color={C.sub} />
          <Text style={s.forwardedText}>Transféré</Text>
        </View>
      )}
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
        <TouchableOpacity
          onPress={() => setPlaying((p) => !p)}
          style={[s.playBtn, { backgroundColor: isCoach ? C.accent : C.sub }]}
        >
          <MaterialCommunityIcons name={playing ? 'pause' : 'play'} size={18} color="#fff" />
        </TouchableOpacity>
        <View style={{ flex: 1 }}>
          <Waveform played={playing} color={isCoach ? C.accent : '#aaa'} />
        </View>
        <Text style={s.voiceDuration}>{msg.voiceDuration}</Text>
      </View>
      <View style={s.timeLine}>
        <Text style={s.timeText}>{msg.time}</Text>
        {isCoach && <StatusIcon status={msg.status} />}
      </View>
    </View>
  );
}`;

const voiceBubbleReplacement = `function VoiceBubble({ msg }: { msg: Message }) {
  const [playing, setPlaying] = useState(false);
  const [sound, setSound] = useState<Audio.Sound | null>(null);
  const isCoach = msg.sender === 'coach';

  useEffect(() => {
    return sound ? () => { sound.unloadAsync(); } : undefined;
  }, [sound]);

  const togglePlay = async () => {
    if (!msg.uri) {
      setPlaying((p) => !p);
      return;
    }
    try {
      if (sound) {
        if (playing) {
          await sound.pauseAsync();
          setPlaying(false);
        } else {
          await sound.playAsync();
          setPlaying(true);
        }
      } else {
        const { sound: newSound } = await Audio.Sound.createAsync({ uri: msg.uri }, { shouldPlay: true });
        setSound(newSound);
        setPlaying(true);
        newSound.setOnPlaybackStatusUpdate((status) => {
          if (status.isLoaded && status.didJustFinish) {
            setPlaying(false);
            newSound.unloadAsync();
            setSound(null);
          }
        });
      }
    } catch (e) {
      console.log('Error playing sound:', e);
    }
  };

  return (
    <View style={[s.bubble, isCoach ? s.sentBubble : s.receivedBubble, { minWidth: 200 }]}>
      {msg.forwarded && (
        <View style={s.forwardedTag}>
          <MaterialCommunityIcons name="share" size={11} color={C.sub} />
          <Text style={s.forwardedText}>Transféré</Text>
        </View>
      )}
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
        <TouchableOpacity
          onPress={togglePlay}
          style={[s.playBtn, { backgroundColor: isCoach ? C.accent : C.sub }]}
        >
          <MaterialCommunityIcons name={playing ? 'pause' : 'play'} size={18} color="#fff" />
        </TouchableOpacity>
        <View style={{ flex: 1 }}>
          <Waveform played={playing} color={isCoach ? C.accent : '#aaa'} />
        </View>
        <Text style={s.voiceDuration}>{msg.voiceDuration}</Text>
      </View>
      <View style={s.timeLine}>
        <Text style={s.timeText}>{msg.time}</Text>
        {isCoach && <StatusIcon status={msg.status} />}
      </View>
    </View>
  );
}

// ─── Image Bubble ─────────────────────────────────────────────────────────────
function ImageBubble({ msg, onImagePress }: { msg: Message; onImagePress: (uri: string) => void }) {
  const isCoach = msg.sender === 'coach';
  return (
    <View style={[s.bubble, isCoach ? s.sentBubble : s.receivedBubble, { padding: 4 }]}>
      {msg.forwarded && (
        <View style={[s.forwardedTag, { paddingHorizontal: 6, paddingTop: 4 }]}>
          <MaterialCommunityIcons name="share" size={11} color={C.sub} />
          <Text style={s.forwardedText}>Transféré</Text>
        </View>
      )}
      <TouchableOpacity onPress={() => msg.uri && onImagePress(msg.uri)}>
        <Image
          source={{ uri: msg.uri }}
          style={s.imageBubble}
          contentFit="cover"
        />
      </TouchableOpacity>
      <View style={[s.timeLine, { paddingRight: 6, paddingTop: 4 }]}>
        <Text style={s.timeText}>{msg.time}</Text>
        {isCoach && <StatusIcon status={msg.status} />}
      </View>
    </View>
  );
}`;

content = content.replace(voiceBubbleTarget, voiceBubbleReplacement);

// 4. MessageRow
const messageRowTarget = `function MessageRow({
  msg,
  onLongPress,
  onReact,
}: {
  msg: Message;
  onLongPress: (m: Message) => void;
  onReact: (msgId: string, emoji: string) => void;
}) {
  const isCoach = msg.sender === 'coach';
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const handleLongPress = () => {
    Animated.sequence([
      Animated.timing(scaleAnim, { toValue: 0.96, duration: 80, useNativeDriver: true }),
      Animated.timing(scaleAnim, { toValue: 1, duration: 80, useNativeDriver: true }),
    ]).start();
    onLongPress(msg);
  };

  return (
    <Pressable
      onLongPress={handleLongPress}
      delayLongPress={300}
      style={[s.msgRow, isCoach ? s.msgRowRight : s.msgRowLeft]}
    >
      <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
        {msg.type === 'voice' ? <VoiceBubble msg={msg} /> : <TextBubble msg={msg} />}
        {msg.reactions && msg.reactions.length > 0 && (
          <ReactionStrip reactions={msg.reactions} />
        )}
      </Animated.View>
    </Pressable>
  );
}`;

const messageRowReplacement = `function MessageRow({
  msg,
  onLongPress,
  onReact,
  onImagePress,
}: {
  msg: Message;
  onLongPress: (m: Message) => void;
  onReact: (msgId: string, emoji: string) => void;
  onImagePress: (uri: string) => void;
}) {
  const isCoach = msg.sender === 'coach';
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const handleLongPress = () => {
    Animated.sequence([
      Animated.timing(scaleAnim, { toValue: 0.96, duration: 80, useNativeDriver: true }),
      Animated.timing(scaleAnim, { toValue: 1, duration: 80, useNativeDriver: true }),
    ]).start();
    onLongPress(msg);
  };

  return (
    <Pressable
      onLongPress={handleLongPress}
      delayLongPress={300}
      style={[s.msgRow, isCoach ? s.msgRowRight : s.msgRowLeft]}
    >
      <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
        {msg.type === 'voice' ? <VoiceBubble msg={msg} /> : msg.type === 'image' ? <ImageBubble msg={msg} onImagePress={onImagePress} /> : <TextBubble msg={msg} />}
        {msg.reactions && msg.reactions.length > 0 && (
          <ReactionStrip reactions={msg.reactions} />
        )}
      </Animated.View>
    </Pressable>
  );
}`;

content = content.replace(messageRowTarget, messageRowReplacement);

// 5. AttachmentMenu
const attachmentMenuTarget = `function AttachmentMenu({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  return (
    <Modal visible={visible} transparent animationType="slide" statusBarTranslucent>
      <TouchableWithoutFeedback onPress={onClose}>
        <View style={s.modalOverlay} />
      </TouchableWithoutFeedback>
      <View style={[s.sheet, { paddingBottom: 32 }]}>
        <View style={s.sheetHandle} />
        <View style={s.attachGrid}>
          {ATTACHMENTS.map((item) => (
            <TouchableOpacity
              key={item.id}
              style={s.attachItem}
              onPress={() => { Alert.alert(item.label); onClose(); }}
            >
              <View style={[s.attachIcon, { backgroundColor: item.color + '22', borderColor: item.color + '55' }]}>
                <MaterialCommunityIcons name={item.icon as any} size={26} color={item.color} />
              </View>
              <Text style={s.attachLabel}>{item.label}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>
    </Modal>
  );
}`;

const attachmentMenuReplacement = `function AttachmentMenu({ visible, onClose, onPickImage }: { visible: boolean; onClose: () => void; onPickImage: () => void }) {
  return (
    <Modal visible={visible} transparent animationType="slide" statusBarTranslucent>
      <TouchableWithoutFeedback onPress={onClose}>
        <View style={s.modalOverlay} />
      </TouchableWithoutFeedback>
      <View style={[s.sheet, { paddingBottom: 32 }]}>
        <View style={s.sheetHandle} />
        <View style={s.attachGrid}>
          {ATTACHMENTS.map((item) => (
            <TouchableOpacity
              key={item.id}
              style={s.attachItem}
              onPress={() => {
                if (item.id === 'gallery') {
                  onPickImage();
                } else {
                  Alert.alert(item.label);
                  onClose();
                }
              }}
            >
              <View style={[s.attachIcon, { backgroundColor: item.color + '22', borderColor: item.color + '55' }]}>
                <MaterialCommunityIcons name={item.icon as any} size={26} color={item.color} />
              </View>
              <Text style={s.attachLabel}>{item.label}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>
    </Modal>
  );
}`;

content = content.replace(attachmentMenuTarget, attachmentMenuReplacement);

// 6. renderItem
const renderItemTarget = `  const renderItem = useCallback(({ item }: { item: ListItem }) => {
    if (item.kind === 'separator') return <DateSeparator date={item.date} />;
    return (
      <MessageRow
        msg={item.message}
        onLongPress={handleLongPress}
        onReact={handleReact}
      />
    );
  }, [handleLongPress, handleReact]);`;

const renderItemReplacement = `  const renderItem = useCallback(({ item }: { item: ListItem }) => {
    if (item.kind === 'separator') return <DateSeparator date={item.date} />;
    return (
      <MessageRow
        msg={item.message}
        onLongPress={handleLongPress}
        onReact={handleReact}
        onImagePress={(uri) => setFullScreenImage(uri)}
      />
    );
  }, [handleLongPress, handleReact]);`;

content = content.replace(renderItemTarget, renderItemReplacement);

// 7. Main Screen State and Actions
const mainScreenStateTarget = `  const [replyTo, setReplyTo]       = useState<{ id: string; text: string; sender: string } | null>(null);
  const [contextMsg, setContextMsg] = useState<Message | null>(null);
  const [showContext, setShowContext] = useState(false);

  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);`;

const mainScreenStateReplacement = `  const [replyTo, setReplyTo]       = useState<{ id: string; text: string; sender: string } | null>(null);
  const [contextMsg, setContextMsg] = useState<Message | null>(null);
  const [showContext, setShowContext] = useState(false);
  const [fullScreenImage, setFullScreenImage] = useState<string | null>(null);
  const [recordingInstance, setRecordingInstance] = useState<Audio.Recording | null>(null);

  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);`;

content = content.replace(mainScreenStateTarget, mainScreenStateReplacement);

// 8. Recording and Image Logic
const recordingLogicTarget = `  // Voice recording timer
  const startRecording = () => {
    setRecording(true);
    setElapsed(0);
    timerRef.current = setInterval(() => setElapsed((e) => e + 1), 1000);
  };

  const stopRecording = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    setRecording(false);
    setElapsed(0);
  };

  const sendVoice = () => {
    const dur = elapsed;
    stopRecording();
    const mm = String(Math.floor(dur / 60)).padStart(2, '0');
    const ss = String(dur % 60).padStart(2, '0');
    setMessages((prev) => [
      ...prev,
      {
        id: Date.now().toString(),
        type: 'voice',
        voiceDuration: \`\${mm}:\${ss}\`,
        sender: 'coach',
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        date: "Aujourd'hui",
        status: 'sent',
      },
    ]);
  };`;

const recordingLogicReplacement = `  // Image picking
  const sendImage = (uri: string) => {
    setMessages((prev) => [
      ...prev,
      {
        id: Date.now().toString(),
        type: 'image',
        uri,
        sender: 'coach',
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        date: "Aujourd'hui",
        status: 'sent',
      },
    ]);
  };

  const handlePickImage = async () => {
    setShowAttach(false);
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (permission.status !== 'granted') {
      Alert.alert('Permission requise', "L'accès à la galerie est nécessaire pour envoyer des photos.");
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      quality: 1,
    });
    if (!result.canceled && result.assets?.length > 0) {
      sendImage(result.assets[0].uri);
    }
  };

  const handleTakePhoto = async () => {
    const permission = await ImagePicker.requestCameraPermissionsAsync();
    if (permission.status !== 'granted') {
      Alert.alert('Permission requise', "L'accès à la caméra est nécessaire pour prendre des photos.");
      return;
    }
    const result = await ImagePicker.launchCameraAsync({
      quality: 1,
    });
    if (!result.canceled && result.assets?.length > 0) {
      sendImage(result.assets[0].uri);
    }
  };

  // Voice recording
  const startRecording = async () => {
    try {
      const permission = await Audio.requestPermissionsAsync();
      if (permission.status !== 'granted') {
        Alert.alert('Permission requise', 'Accès au microphone refusé.');
        return;
      }
      await Audio.setAudioModeAsync({
        allowsRecordingIOS: true,
        playsInSilentModeIOS: true,
      });
      const { recording } = await Audio.Recording.createAsync(
        Audio.RecordingOptionsPresets.HIGH_QUALITY
      );
      setRecordingInstance(recording);
      setRecording(true);
      setElapsed(0);
      timerRef.current = setInterval(() => setElapsed((e) => e + 1), 1000);
    } catch (err) {
      console.error('Failed to start recording', err);
    }
  };

  const stopRecording = async () => {
    if (timerRef.current) clearInterval(timerRef.current);
    setRecording(false);
    setElapsed(0);
    if (recordingInstance) {
      await recordingInstance.stopAndUnloadAsync();
      await Audio.setAudioModeAsync({ allowsRecordingIOS: false });
    }
    setRecordingInstance(null);
  };

  const sendVoice = async () => {
    const dur = elapsed;
    let uri: string | undefined;
    if (recordingInstance) {
      uri = recordingInstance.getURI() ?? undefined;
    }
    await stopRecording();
    
    const mm = String(Math.floor(dur / 60)).padStart(2, '0');
    const ss = String(dur % 60).padStart(2, '0');
    setMessages((prev) => [
      ...prev,
      {
        id: Date.now().toString(),
        type: 'voice',
        voiceDuration: \`\${mm}:\${ss}\`,
        uri,
        sender: 'coach',
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        date: "Aujourd'hui",
        status: 'sent',
      },
    ]);
  };`;

content = content.replace(recordingLogicTarget, recordingLogicReplacement);

// 9. InputArea and Modals update
const renderTarget = `      {/* ── Input Area ── */}
      <View style={[s.inputArea, { paddingBottom: insets.bottom > 0 ? insets.bottom : 8 }]}>
        <InputBar
          value={text}
          onChange={setText}
          onSend={handleSend}
          onEmoji={() => setShowEmoji(true)}
          onAttach={() => setShowAttach(true)}
          onCamera={() => Alert.alert('Caméra', 'Ouvrir la caméra')}
          onVoice={startRecording}
          recording={recording}
          elapsed={elapsed}
          onCancelRecord={stopRecording}
          onSendRecord={sendVoice}
          replyTo={replyTo}
          onCancelReply={() => setReplyTo(null)}
        />
      </View>

      {/* ── Modals ── */}
      <EmojiPicker
        visible={showEmoji}
        onClose={() => setShowEmoji(false)}
        onSelect={(e) => setText((t) => t + e)}
      />
      <AttachmentMenu visible={showAttach} onClose={() => setShowAttach(false)} />
      <ContextMenu
        visible={showContext}
        msg={contextMsg}
        onClose={() => setShowContext(false)}
        onReply={() => { handleReply(); setShowContext(false); }}
        onCopy={() => Alert.alert('Copié !')}
        onForward={() => { handleForward(); setShowContext(false); }}
        onDelete={() => { handleDelete(); setShowContext(false); }}
        onReact={handleContextReact}
      />
    </KeyboardAvoidingView>`;

const renderReplacement = `      {/* ── Input Area ── */}
      <View style={[s.inputArea, { paddingBottom: insets.bottom > 0 ? insets.bottom : 8 }]}>
        <InputBar
          value={text}
          onChange={setText}
          onSend={handleSend}
          onEmoji={() => setShowEmoji(true)}
          onAttach={() => setShowAttach(true)}
          onCamera={handleTakePhoto}
          onVoice={startRecording}
          recording={recording}
          elapsed={elapsed}
          onCancelRecord={stopRecording}
          onSendRecord={sendVoice}
          replyTo={replyTo}
          onCancelReply={() => setReplyTo(null)}
        />
      </View>

      {/* ── Modals ── */}
      <EmojiPicker
        visible={showEmoji}
        onClose={() => setShowEmoji(false)}
        onSelect={(e) => setText((t) => t + e)}
      />
      <AttachmentMenu visible={showAttach} onClose={() => setShowAttach(false)} onPickImage={handlePickImage} />
      <ContextMenu
        visible={showContext}
        msg={contextMsg}
        onClose={() => setShowContext(false)}
        onReply={() => { handleReply(); setShowContext(false); }}
        onCopy={() => Alert.alert('Copié !')}
        onForward={() => { handleForward(); setShowContext(false); }}
        onDelete={() => { handleDelete(); setShowContext(false); }}
        onReact={handleContextReact}
      />
      <Modal visible={!!fullScreenImage} transparent animationType="fade" onRequestClose={() => setFullScreenImage(null)}>
        <View style={s.imageViewerContainer}>
          <TouchableOpacity style={s.closeImageViewer} onPress={() => setFullScreenImage(null)}>
            <MaterialCommunityIcons name="close" size={30} color="#fff" />
          </TouchableOpacity>
          {fullScreenImage && (
            <Image source={{ uri: fullScreenImage }} style={s.fullScreenImage} contentFit="contain" />
          )}
        </View>
      </Modal>
    </KeyboardAvoidingView>`;

content = content.replace(renderTarget, renderReplacement);

// 10. Append new Styles
content = content.replace(
  "  contextActionText: { color: C.text, fontSize: 16, fontFamily: Fonts.regular },\n});",
  "  contextActionText: { color: C.text, fontSize: 16, fontFamily: Fonts.regular },\n\n  // Images\n  imageBubble: { width: SW * 0.65, height: SW * 0.65, borderRadius: 8 },\n  imageViewerContainer: { flex: 1, backgroundColor: 'rgba(0,0,0,0.9)', justifyContent: 'center' },\n  fullScreenImage: { width: '100%', height: '80%' },\n  closeImageViewer: { position: 'absolute', top: 50, right: 20, zIndex: 10, padding: 8 },\n});"
);

fs.writeFileSync(targetFile, content);
console.log('Successfully updated chat file.');
