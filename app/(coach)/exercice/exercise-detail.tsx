import React, { useState } from 'react';
import { 
  StyleSheet, 
  View, 
  Text, 
  ScrollView, 
  TouchableOpacity,
  Dimensions,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { useVideoPlayer, VideoView } from 'expo-video';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Fonts } from '@/constants/theme';
import { useTheme } from '@/context/theme';
import Animated, { FadeInDown } from 'react-native-reanimated';

export default function CoachExerciseDetailScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const title = typeof params.title === 'string' ? params.title : 'Bench Press';
  
  const [isPlaying, setIsPlaying] = useState(true);
  const { colors } = useTheme();

  const FIXED_VIDEO_URL = 'https://apilyfta.com/static/GymvisualMP4/02411201-Cable-Triceps-Pushdown-(V-bar-attachment)_Upper-Arms.mp4';

  const player = useVideoPlayer(FIXED_VIDEO_URL, player => {
    player.loop = true;
    player.play();
  });

  const togglePlayPause = () => {
    if (isPlaying) player.pause();
    else player.play();
    setIsPlaying(!isPlaying);
  };

  const exerciseDetails = {
    name: title,
    equipment: 'Barbell',
    bodyPart: 'Upper Body',
    target: 'Chest',
    instructions: [
      'Lie back on a flat bench. Using a medium width grip, lift the bar from the rack and hold it straight over you.',
      'From the starting position, breathe in and begin coming down slowly until the bar touches your middle chest.',
      'After a brief pause, push the bar back to the starting position as you breathe out.'
    ]
  };

  return (
    <SafeAreaView style={[styles.root, { backgroundColor: colors.background }]} edges={['top', 'bottom']}>
      {/* Header */}
      <Animated.View entering={FadeInDown.delay(100).duration(400)} style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.headerIcon}>
          <Ionicons name="arrow-back" size={28} color={colors.text} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: colors.text }]} numberOfLines={1}>
          {exerciseDetails.name}
        </Text>
        <View style={styles.headerRight}>
          <TouchableOpacity style={styles.headerIcon}>
            <MaterialCommunityIcons name="pencil-outline" size={24} color={colors.text} />
          </TouchableOpacity>
          <TouchableOpacity style={styles.headerIcon}>
            <MaterialCommunityIcons name="delete-outline" size={24} color="#ff4444" />
          </TouchableOpacity>
        </View>
      </Animated.View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        
        {/* Main Video Container */}
        <Animated.View entering={FadeInDown.delay(200).duration(400)} style={[styles.mediaContainer, { backgroundColor: colors.backgroundSecondary }]}>
          <VideoView style={styles.mainImage} player={player} nativeControls={false} contentFit="contain" />
          <TouchableOpacity style={[styles.pauseButton, { backgroundColor: colors.text, borderColor: colors.border }]} onPress={togglePlayPause}>
            <Ionicons name={isPlaying ? 'pause-outline' : 'play-outline'} size={20} color={colors.background} />
          </TouchableOpacity>
        </Animated.View>

        {/* Details Info Row */}
        <Animated.View entering={FadeInDown.delay(300).duration(400)} style={styles.infoRow}>
          <View style={[styles.infoBadge, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.infoBadgeLabel, { color: colors.textMuted }]}>Équipement</Text>
            <Text style={[styles.infoBadgeValue, { color: colors.text }]}>{exerciseDetails.equipment}</Text>
          </View>
          <View style={[styles.infoBadge, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.infoBadgeLabel, { color: colors.textMuted }]}>Muscle (Partie)</Text>
            <Text style={[styles.infoBadgeValue, { color: colors.text }]}>{exerciseDetails.bodyPart}</Text>
          </View>
        </Animated.View>

        {/* Instructions Section */}
        <Animated.View entering={FadeInDown.delay(400).duration(400)} style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Instructions</Text>
          {exerciseDetails.instructions.map((step, index) => (
            <View key={index} style={styles.instructionStep}>
              <Text style={[styles.stepNumber, { backgroundColor: colors.primary, color: colors.background }]}>{index + 1}</Text>
              <Text style={[styles.stepText, { color: colors.text }]}>{step}</Text>
            </View>
          ))}
        </Animated.View>

        {/* Target Muscles Section */}
        <Animated.View entering={FadeInDown.delay(500).duration(400)} style={[styles.section, { marginTop: 20 }]}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Muscles Ciblés ({exerciseDetails.target})</Text>
          <View style={styles.musclesImagesContainer}>
            <View style={styles.bodyImageWrapper}>
              <Image source={{ uri: 'https://my.lyfta.app/icons/muscles/ic_chip_chest_b.svg' }} style={styles.bodyImage} contentFit="contain" />
            </View>
          </View>
        </Animated.View>

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 15, paddingVertical: 15 },
  headerIcon: { padding: 5, marginLeft: 5 },
  headerTitle: { fontSize: 20, fontFamily: Fonts.bold, flex: 1, marginLeft: 15 },
  headerRight: { flexDirection: 'row', gap: 5 },
  scrollContent: { paddingBottom: 40 },
  mediaContainer: { margin: 15, borderRadius: 20, height: 350, position: 'relative', justifyContent: 'center', alignItems: 'center', overflow: 'hidden' },
  mainImage: { width: '80%', height: '80%' },
  pauseButton: { position: 'absolute', top: 15, right: 15, width: 36, height: 36, borderRadius: 18, borderWidth: 1, justifyContent: 'center', alignItems: 'center' },
  infoRow: { flexDirection: 'row', paddingHorizontal: 20, gap: 15, marginBottom: 25 },
  infoBadge: { flex: 1, padding: 12, borderRadius: 12, borderWidth: 1 },
  infoBadgeLabel: { fontSize: 12, fontFamily: Fonts.regular, marginBottom: 4 },
  infoBadgeValue: { fontSize: 14, fontFamily: Fonts.semiBold, textTransform: 'capitalize' },
  section: { paddingHorizontal: 20 },
  sectionTitle: { fontSize: 18, fontFamily: Fonts.bold, marginBottom: 15 },
  instructionStep: { flexDirection: 'row', marginBottom: 12, paddingRight: 20 },
  stepNumber: { width: 24, height: 24, borderRadius: 12, textAlign: 'center', lineHeight: 24, fontSize: 12, fontFamily: Fonts.bold, marginRight: 12, marginTop: 2, overflow: 'hidden' },
  stepText: { flex: 1, fontSize: 15, fontFamily: Fonts.regular, lineHeight: 22 },
  musclesImagesContainer: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center' },
  bodyImageWrapper: { height: 300, width: 200, alignItems: 'center', justifyContent: 'center' },
  bodyImage: { width: '100%', height: '100%' },
});
