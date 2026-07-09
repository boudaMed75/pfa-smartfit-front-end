import React, { useState, useEffect } from 'react';
import { 
  StyleSheet, 
  View, 
  Text, 
  ScrollView, 
  TouchableOpacity,
  Dimensions,
  Platform,
  ActivityIndicator,
  Linking
} from 'react-native';
import { exerciceService } from '@/api-service/shared/exerciceService';
import { ExerciceDetailDto } from '@/models/exercice';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { useVideoPlayer, VideoView } from 'expo-video';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Colors, Fonts } from '@/constants/theme';
import { useTheme } from '@/context/theme';
import Animated, { FadeInDown } from 'react-native-reanimated';
import * as Speech from 'expo-speech';
import Body from 'react-native-body-highlighter';

const mapMuscleToSlug = (name: string | null): string => {
  if (!name) return 'chest';
  const n = name.toLowerCase();
  if (n.includes('chest') || n.includes('pect')) return 'chest';
  if (n.includes('bicep')) return 'biceps';
  if (n.includes('tricep')) return 'triceps';
  if (n.includes('lower back') || n.includes('lomb')) return 'lower-back';
  if (n.includes('upper back') || n.includes('dos') || n.includes('lat')) return 'upper-back';
  if (n.includes('back')) return 'upper-back';
  if (n.includes('shoulder') || n.includes('deltoid') || n.includes('épaul')) return 'deltoids';
  if (n.includes('ab') || n.includes('core')) return 'abs';
  if (n.includes('quad') || n.includes('jambe') || n.includes('leg')) return 'quadriceps';
  if (n.includes('hamstring') || n.includes('ischio')) return 'hamstrings';
  if (n.includes('glute') || n.includes('fess')) return 'gluteal';
  if (n.includes('calv') || n.includes('mollet')) return 'calves';
  if (n.includes('forearm') || n.includes('avant')) return 'forearm';
  if (n.includes('neck') || n.includes('cou')) return 'neck';
  if (n.includes('trapezius') || n.includes('trap')) return 'trapezius';
  if (n.includes('oblique')) return 'obliques';
  if (n.includes('adductor')) return 'adductors';
  return 'chest';
};

const TABS = ['About', 'History', 'Progress'];

const ACTIONS = [
  { id: 'posture', label: 'AI Posture', icon: 'scan-outline' },
  { id: 'fav', label: 'Favorites', icon: 'bookmark-outline' },
  { id: 'yt', label: 'YouTube', icon: 'logo-youtube' },
  { id: 'share', label: 'Share', icon: 'arrow-redo-outline' },
  { id: 'howto', label: 'How to...', icon: 'bulb-outline' },
];

export default function ExerciseDetailsScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const title = typeof params.title === 'string' ? params.title : 'Lateral Raise';
  const exerciseId = typeof params.exerciseId === 'string' ? params.exerciseId : null;
  
  const [activeTab, setActiveTab] = useState('About');
  const [exerciseDetails, setExerciseDetails] = useState<ExerciceDetailDto | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isSpeaking, setIsSpeaking] = useState(false);
  
  const FIXED_VIDEO_URL = 'https://apilyfta.com/static/GymvisualMP4/02411201-Cable-Triceps-Pushdown-(V-bar-attachment)_Upper-Arms.mp4';

  useEffect(() => {
    return () => {
      Speech.stop();
    };
  }, []);

  const toggleSpeech = () => {
    if (isSpeaking) {
      Speech.stop();
      setIsSpeaking(false);
    } else {
      if (exerciseDetails?.instructions && exerciseDetails.instructions.length > 0) {
        setIsSpeaking(true);
        // Clean up HTML tags if any, and join with a punctuation that forces the TTS to take a short break
        const textToRead = exerciseDetails.instructions
          .map(step => step.replace(/<[^>]+>/g, '').trim())
          .join('. ... ');
          
        Speech.speak(textToRead, {
          rate: 0.85, // Slightly slower for better comprehension and less robotic feel
          pitch: 1.0,
          onDone: () => setIsSpeaking(false),
          onStopped: () => setIsSpeaking(false),
          onError: () => setIsSpeaking(false),
        });
      }
    }
  };

  const player = useVideoPlayer(FIXED_VIDEO_URL, player => {
    player.loop = true;
    player.play();
  });

  const togglePlayPause = () => {
    if (isPlaying) {
      player.pause();
    } else {
      player.play();
    }
    setIsPlaying(!isPlaying);
  };

  const handleActionPress = async (actionId: string) => {
    if (actionId === 'posture') {
      router.push(`/workout/posture?id=${exerciseId}`);
    } else if (actionId === 'yt') {
      const queryName = exerciseDetails?.name || title;
      const url = `https://www.youtube.com/results?search_query=how+to+do+${encodeURIComponent(queryName)}`;
      
      const supported = await Linking.canOpenURL(url);
      if (supported) {
        await Linking.openURL(url);
      }
    } else {
      console.log(`Action ${actionId} clicked`);
    }
  };

  useEffect(() => {
    if (exerciseId) {
      const loadDetails = async () => {
        setIsLoading(true);
        try {
          const data = await exerciceService.getExerciceById(exerciseId);
          if (data) {
            setExerciseDetails(data);
          }
        } catch (err) {
          console.error("Failed to fetch exercise details:", err);
        }
        setIsLoading(false);
      };
      loadDetails();
    }
  }, [exerciseId]);
  const { colors } = useTheme();
  const styles = makeStyles(colors);

  return (
    <SafeAreaView style={styles.root}>
      {/* Header */}
      <Animated.View entering={FadeInDown.delay(100).duration(400)} style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.headerIcon}>
          <Ionicons name="arrow-back" size={28} color={colors.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle} numberOfLines={1}>
          {exerciseDetails?.name ? exerciseDetails.name.charAt(0).toUpperCase() + exerciseDetails.name.slice(1) : title}
        </Text>
        <TouchableOpacity style={styles.headerIcon}>
          <Ionicons name="ellipsis-vertical" size={24} color={colors.text} />
        </TouchableOpacity>
      </Animated.View>

      {/* Custom Tabs */}
      <Animated.View entering={FadeInDown.delay(200).duration(400)} style={styles.tabsContainer}>
        {TABS.map((tab) => {
          const isActive = activeTab === tab;
          return (
            <TouchableOpacity 
              key={tab} 
              onPress={() => setActiveTab(tab)}
              style={styles.tabButton}
            >
              <Text style={[styles.tabText, isActive && styles.tabTextActive]}>
                {tab}
              </Text>
              {isActive && <View style={styles.tabIndicator} />}
            </TouchableOpacity>
          );
        })}
      </Animated.View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        
        {/* Main Exercise Image Container */}
        <Animated.View entering={FadeInDown.delay(300).duration(400)} style={styles.mediaContainer}>
          {isLoading ? (
            <ActivityIndicator size="large" color={colors.primary} />
          ) : (
            <VideoView
              style={styles.mainImage}
              player={player}
              nativeControls={false}
              contentFit="contain"
            />
          )}
          <TouchableOpacity style={styles.pauseButton} onPress={togglePlayPause}>
            <Ionicons name={isPlaying ? 'pause-outline' : 'play-outline'} size={20} color={colors.background} />
          </TouchableOpacity>
          <TouchableOpacity style={styles.fullscreenButton}>
            <Ionicons name="expand-outline" size={20} color={colors.background} />
          </TouchableOpacity>
        </Animated.View>

        {/* Action Buttons Row */}
        <Animated.View entering={FadeInDown.delay(400).duration(400)} style={styles.actionsContainer}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.actionsScroll}>
            {ACTIONS.map((action) => (
              <TouchableOpacity 
                key={action.id} 
                style={styles.actionButton}
                onPress={() => handleActionPress(action.id)}
              >
                <Ionicons name={action.icon as any} size={18} color={colors.text} />
                <Text style={styles.actionText}>{action.label}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </Animated.View>

        {activeTab === 'About' && (
          <>
            {/* Details Info Row */}
            {exerciseDetails && (
              <Animated.View entering={FadeInDown.delay(450).duration(400)} style={styles.infoRow}>
                <View style={styles.infoBadge}>
                  <Text style={styles.infoBadgeLabel}>Equipment</Text>
                  <Text style={styles.infoBadgeValue}>{exerciseDetails.equipment}</Text>
                </View>
                <View style={styles.infoBadge}>
                  <Text style={styles.infoBadgeLabel}>Body Part</Text>
                  <Text style={styles.infoBadgeValue}>{exerciseDetails.bodyPart}</Text>
                </View>
              </Animated.View>
            )}

            {/* Instructions Section */}
            {exerciseDetails?.instructions && exerciseDetails.instructions.length > 0 && (
              <Animated.View entering={FadeInDown.delay(480).duration(400)} style={[styles.section, { marginBottom: 25 }]}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15 }}>
                  <Text style={[styles.sectionTitle, { marginBottom: 0 }]}>Instructions</Text>
                  <TouchableOpacity onPress={toggleSpeech} style={styles.speechButton}>
                    <Ionicons name={isSpeaking ? "stop-circle" : "volume-high"} size={28} color={colors.primary} />
                  </TouchableOpacity>
                </View>
                {exerciseDetails.instructions.map((step, index) => (
                  <View key={index} style={styles.instructionStep}>
                    <Text style={styles.stepNumber}>{index + 1}</Text>
                    <Text style={styles.stepText}>{step}</Text>
                  </View>
                ))}
              </Animated.View>
            )}

            {/* Target Muscles Section */}
            <Animated.View entering={FadeInDown.delay(500).duration(400)} style={styles.section}>
              <Text style={styles.sectionTitle}>
                Target Muscles
              </Text>
              
              {exerciseDetails && (() => {
                const mappedData = [
                  ...(exerciseDetails.target ? [{ slug: mapMuscleToSlug(exerciseDetails.target), intensity: 2 }] : []),
                  ...(exerciseDetails.secondaryMuscles ? exerciseDetails.secondaryMuscles.map(m => ({ slug: mapMuscleToSlug(m), intensity: 1 })) : [])
                ];

                return (
                  <View style={{ flexDirection: 'row', justifyContent: 'center', alignItems: 'center', marginTop: 10 }}>
                    <View style={{ alignItems: 'center', marginHorizontal: 10 }}>
                      <Body
                        data={mappedData as any}
                        gender="male"
                        side="front"
                        scale={1.2}
                        colors={['#66B2FF', colors.primary]}
                      />
                    </View>
                    <View style={{ alignItems: 'center', marginHorizontal: 10 }}>
                      <Body
                        data={mappedData as any}
                        gender="male"
                        side="back"
                        scale={1.2}
                        colors={['#66B2FF', colors.primary]}
                      />
                    </View>
                  </View>
                );
              })()}

              {/* Legends */}
              <View style={{ flexDirection: 'row', justifyContent: 'center', marginTop: 20, gap: 15 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                  <View style={{ width: 12, height: 12, borderRadius: 6, backgroundColor: colors.primary, marginRight: 6 }} />
                  <Text style={{ color: colors.text, fontSize: 12 }}>Primary</Text>
                </View>
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                  <View style={{ width: 12, height: 12, borderRadius: 6, backgroundColor: '#66B2FF', marginRight: 6 }} />
                  <Text style={{ color: colors.text, fontSize: 12 }}>Secondary</Text>
                </View>
              </View>
            </Animated.View>
          </>
        )}

      </ScrollView>
    </SafeAreaView>
  );
}

function makeStyles(colors: ReturnType<typeof useTheme>['colors']) {
  return StyleSheet.create({
    root: {
      flex: 1,
      backgroundColor: colors.background,
    },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 15,
      paddingVertical: 15,
    },
    headerIcon: {
      padding: 5,
    },
    headerTitle: {
      fontSize: 20,
      fontFamily: Fonts.bold,
      color: colors.text,
      flex: 1,
      marginLeft: 15,
    },
    tabsContainer: {
      flexDirection: 'row',
      paddingHorizontal: 20,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },
    tabButton: {
      marginRight: 25,
      paddingVertical: 10,
      position: 'relative',
    },
    tabText: {
      fontSize: 15,
      fontFamily: Fonts.regular,
      color: colors.textMuted,
    },
    tabTextActive: {
      color: colors.text,
      fontFamily: Fonts.bold,
    },
    tabIndicator: {
      position: 'absolute',
      bottom: -1,
      left: 0,
      right: 0,
      height: 3,
      backgroundColor: colors.primary,
      borderRadius: 3,
    },
    scrollContent: {
      paddingBottom: 40,
    },
    mediaContainer: {
      backgroundColor: colors.backgroundSecondary,
      margin: 15,
      borderRadius: 20,
      height: 350,
      position: 'relative',
      justifyContent: 'center',
      alignItems: 'center',
      overflow: 'hidden',
    },
    mainImage: {
      width: '80%',
      height: '80%',
    },
    pauseButton: {
      position: 'absolute',
      top: 15,
      right: 15,
      width: 36,
      height: 36,
      borderRadius: 18,
      borderWidth: 1,
      borderColor: colors.border,
      backgroundColor: colors.text,
      justifyContent: 'center',
      alignItems: 'center',
      ...Platform.select({
        ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 4 },
        android: { elevation: 3 },
      }),
    },
    fullscreenButton: {
      position: 'absolute',
      bottom: 15,
      right: 15,
      width: 36,
      height: 36,
      borderRadius: 18,
      borderWidth: 1,
      borderColor: colors.border,
      backgroundColor: colors.text,
      justifyContent: 'center',
      alignItems: 'center',
      ...Platform.select({
        ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 4 },
        android: { elevation: 3 },
      }),
    },
    actionsContainer: {
      marginBottom: 25,
    },
    actionsScroll: {
      paddingHorizontal: 15,
      gap: 10,
    },
    actionButton: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: colors.card,
      paddingHorizontal: 16,
      paddingVertical: 10,
      borderRadius: 20,
      gap: 8,
    },
    actionText: {
      color: colors.text,
      fontSize: 14,
      fontFamily: Fonts.semiBold,
    },
    section: {
      paddingHorizontal: 20,
    },
    sectionTitle: {
      fontSize: 18,
      fontFamily: Fonts.bold,
      color: colors.text,
      marginBottom: 15,
    },
    infoRow: {
      flexDirection: 'row',
      paddingHorizontal: 20,
      gap: 15,
      marginBottom: 25,
    },
    infoBadge: {
      flex: 1,
      backgroundColor: colors.card,
      padding: 12,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: colors.border,
    },
    infoBadgeLabel: {
      fontSize: 12,
      fontFamily: Fonts.regular,
      color: colors.textMuted,
      marginBottom: 4,
    },
    infoBadgeValue: {
      fontSize: 14,
      fontFamily: Fonts.semiBold,
      color: colors.text,
      textTransform: 'capitalize',
    },
    instructionStep: {
      flexDirection: 'row',
      marginBottom: 12,
      paddingRight: 20,
    },
    stepNumber: {
      width: 24,
      height: 24,
      borderRadius: 12,
      backgroundColor: colors.primary,
      color: colors.background,
      textAlign: 'center',
      lineHeight: 24,
      fontSize: 12,
      fontFamily: Fonts.bold,
      marginRight: 12,
      marginTop: 2,
      overflow: 'hidden',
    },
    stepText: {
      flex: 1,
      fontSize: 15,
      fontFamily: Fonts.regular,
      color: colors.text,
      lineHeight: 22,
    },
    musclesImagesContainer: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
    },
    bodyImageWrapper: {
      flex: 1,
      height: 300,
      alignItems: 'center',
      justifyContent: 'center',
    },
    bodyImage: {
      width: '100%',
      height: '100%',
    },
    speechButton: {
      padding: 4,
      borderRadius: 20,
      backgroundColor: 'rgba(0,255,136,0.1)',
    },
  });
}
