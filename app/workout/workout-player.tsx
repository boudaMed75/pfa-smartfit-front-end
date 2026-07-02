import React, { useEffect, useState } from 'react';
import { StyleSheet, View, Text, TouchableOpacity, Dimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Colors } from '@/constants/theme';
import { useRouter } from 'expo-router';
import Svg, { Circle } from 'react-native-svg';
import Animated, { 
  useSharedValue, 
  useAnimatedProps, 
  withTiming, 
  Easing,
  withSequence,
  withSpring,
  useAnimatedStyle
} from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';

const { width } = Dimensions.get('window');
const CIRCLE_RADIUS = width * 0.35;
const CIRCLE_CIRCUMFERENCE = 2 * Math.PI * CIRCLE_RADIUS;

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

export default function WorkoutPlayerScreen() {
  const router = useRouter();
  const [isPlaying, setIsPlaying] = useState(false);
  const [timeLeft, setTimeLeft] = useState(45); // 45 seconds exercise
  const totalTime = 45;
  
  const progress = useSharedValue(1);
  const scale = useSharedValue(1);

  const animatedProps = useAnimatedProps(() => {
    return {
      strokeDashoffset: CIRCLE_CIRCUMFERENCE * (1 - progress.value),
    };
  });

  const buttonStyle = useAnimatedStyle(() => {
    return {
      transform: [{ scale: scale.value }]
    };
  });

  useEffect(() => {
    let timer: ReturnType<typeof setInterval>;
    if (isPlaying && timeLeft > 0) {
      timer = setInterval(() => {
        setTimeLeft((prev) => {
          const newTime = prev - 1;
          progress.value = withTiming(newTime / totalTime, { duration: 1000, easing: Easing.linear });
          return newTime;
        });
      }, 1000);
    } else if (timeLeft === 0) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      setIsPlaying(false);
    }
    return () => clearInterval(timer);
  }, [isPlaying, timeLeft]);

  const togglePlay = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    scale.value = withSequence(
      withSpring(0.9),
      withSpring(1)
    );
    if (timeLeft === 0) {
      setTimeLeft(totalTime);
      progress.value = 1;
    }
    setIsPlaying(!isPlaying);
  };

  const skipForward = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setTimeLeft(totalTime);
    progress.value = 1;
    setIsPlaying(false);
  };

  const quitWorkout = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    router.back();
  };

  return (
    <SafeAreaView style={styles.root}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={quitWorkout} style={styles.iconButton}>
          <MaterialCommunityIcons name="close" size={28} color={Colors.dark.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Circuit Haut du Corps</Text>
        <TouchableOpacity style={styles.iconButton}>
          <MaterialCommunityIcons name="dots-horizontal" size={28} color={Colors.dark.text} />
        </TouchableOpacity>
      </View>

      {/* Video Placeholder */}
      <View style={styles.videoContainer}>
        <MaterialCommunityIcons name="play-circle-outline" size={64} color="rgba(255,255,255,0.2)" />
        <Text style={styles.videoText}>Vidéo de l'exercice</Text>
      </View>

      {/* Exercise Info */}
      <View style={styles.infoContainer}>
        <Text style={styles.exerciseName}>Pompes Déclinées</Text>
        <Text style={styles.exerciseNext}>Suivant : Tractions (dans {timeLeft}s)</Text>
      </View>

      {/* Timer Circle */}
      <View style={styles.timerContainer}>
        <Svg width={CIRCLE_RADIUS * 2 + 40} height={CIRCLE_RADIUS * 2 + 40}>
          <Circle
            cx={CIRCLE_RADIUS + 20}
            cy={CIRCLE_RADIUS + 20}
            r={CIRCLE_RADIUS}
            stroke={Colors.dark.glassBorder}
            strokeWidth={15}
            fill="none"
          />
          <AnimatedCircle
            cx={CIRCLE_RADIUS + 20}
            cy={CIRCLE_RADIUS + 20}
            r={CIRCLE_RADIUS}
            stroke={Colors.dark.primary}
            strokeWidth={15}
            fill="none"
            strokeDasharray={CIRCLE_CIRCUMFERENCE}
            animatedProps={animatedProps}
            strokeLinecap="round"
            rotation="-90"
            originX={CIRCLE_RADIUS + 20}
            originY={CIRCLE_RADIUS + 20}
          />
        </Svg>
        <View style={styles.timeTextContainer}>
          <Text style={styles.timeText}>00:{timeLeft.toString().padStart(2, '0')}</Text>
          <Text style={styles.timeSubtext}>RESTANT</Text>
        </View>
      </View>

      {/* Controls */}
      <View style={styles.controlsContainer}>
        <TouchableOpacity style={styles.secondaryButton}>
          <MaterialCommunityIcons name="skip-previous" size={32} color={Colors.dark.text} />
        </TouchableOpacity>
        
        <Animated.View style={buttonStyle}>
          <TouchableOpacity 
            style={[styles.playButton, isPlaying && styles.pauseButton]} 
            onPress={togglePlay}
          >
            <MaterialCommunityIcons 
              name={isPlaying ? "pause" : "play"} 
              size={48} 
              color={isPlaying ? Colors.dark.text : Colors.dark.background} 
            />
          </TouchableOpacity>
        </Animated.View>

        <TouchableOpacity style={styles.secondaryButton} onPress={skipForward}>
          <MaterialCommunityIcons name="skip-next" size={32} color={Colors.dark.text} />
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: Colors.dark.background,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 10,
  },
  iconButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.dark.glassBg,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: Colors.dark.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  videoContainer: {
    height: 200,
    backgroundColor: Colors.dark.backgroundSecondary,
    marginHorizontal: 20,
    marginTop: 20,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: Colors.dark.glassBorder,
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  videoText: {
    color: Colors.dark.textSecondary,
    marginTop: 10,
    fontSize: 14,
  },
  infoContainer: {
    alignItems: 'center',
    marginTop: 30,
    marginBottom: 20,
  },
  exerciseName: {
    fontSize: 28,
    fontWeight: '900',
    color: Colors.dark.text,
    marginBottom: 8,
  },
  exerciseNext: {
    fontSize: 14,
    color: Colors.dark.primary,
    fontWeight: '600',
  },
  timerContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    flex: 1,
  },
  timeTextContainer: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
  timeText: {
    fontSize: 48,
    fontWeight: 'bold',
    color: Colors.dark.text,
  },
  timeSubtext: {
    fontSize: 12,
    color: Colors.dark.textSecondary,
    letterSpacing: 2,
    marginTop: 4,
  },
  controlsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingBottom: 40,
    gap: 40,
  },
  playButton: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: Colors.dark.primary,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: Colors.dark.primary,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 15,
    elevation: 10,
  },
  pauseButton: {
    backgroundColor: Colors.dark.glassBg,
    borderWidth: 2,
    borderColor: Colors.dark.glassBorder,
    shadowOpacity: 0,
    elevation: 0,
  },
  secondaryButton: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: Colors.dark.glassBg,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.dark.glassBorder,
  },
});
