import React from 'react';
import { 
  StyleSheet, 
  View, 
  Text, 
  ScrollView, 
  TouchableOpacity,
  Dimensions,
  Platform,
  ImageBackground
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Colors, Fonts } from '@/constants/theme';
import { useTheme } from '@/context/theme';
import Animated, { FadeInDown } from 'react-native-reanimated';

const { width, height } = Dimensions.get('window');

const WORKOUTS = [
  { id: 'w1', title: 'Compound', exercises: '5 Exercises', badge: 'Compound' },
  { id: 'w2', title: 'Core Essentials', exercises: '5 Exercises', badge: 'Core' },
  { id: 'w3', title: 'Lower Body', exercises: '5 Exercises', badge: 'Lower Body' },
  { id: 'w4', title: 'Upper Body', exercises: '6 Exercises', badge: 'Upper Body' },
];

export default function ProgrammeDetailleScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const { colors } = useTheme();
  const styles = makeStyles(colors);

  return (
    <View style={styles.root}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        
        {/* Header Image Section */}
        <Animated.View entering={FadeInDown.delay(100).duration(500)}>
          <ImageBackground 
            source={{ uri: 'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?q=80&w=2070&auto=format&fit=crop' }} 
            style={styles.headerImage}
            resizeMode="cover"
          >
            <View style={styles.headerOverlay}>
              {/* Top Navigation Row */}
              <SafeAreaView edges={['top']}>
                <View style={styles.navRow}>
                  <TouchableOpacity onPress={() => router.back()} style={styles.iconButton}>
                    <Ionicons name="arrow-back" size={24} color={colors.background} />
                  </TouchableOpacity>
                  <View style={styles.navRight}>
                    <TouchableOpacity style={styles.iconButton}>
                      <Ionicons name="arrow-redo-outline" size={24} color={colors.background} />
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.iconButton}>
                      <Ionicons name="bookmark-outline" size={24} color={colors.background} />
                    </TouchableOpacity>
                  </View>
                </View>
              </SafeAreaView>

              {/* Cutoff Title */}
              <Text style={styles.cutoffTitle} numberOfLines={1}>Fundamentals</Text>

              {/* Red Banner */}
              <View style={styles.redBanner}>
                <Text style={styles.redBannerText}>6 Week Plan</Text>
              </View>
            </View>
          </ImageBackground>
        </Animated.View>

        {/* Content Container (Bottom Sheet Style) */}
        <View style={styles.contentContainer}>
          
          {/* Header Info */}
          <Animated.Text entering={FadeInDown.delay(200).duration(400)} style={styles.title}>6-Week Fundamentals</Animated.Text>
          <Animated.Text entering={FadeInDown.delay(250).duration(400)} style={styles.subtitle}>Beginner · Build Muscle{'\n'}4 days/week · 4 Weeks</Animated.Text>
          
          <Animated.View entering={FadeInDown.delay(300).duration(400)} style={styles.smallStatsRow}>
            <Ionicons name="star" size={14} color="#FFA000" />
            <Text style={styles.smallStatsText}>4.52 · 93 reviews</Text>
          </Animated.View>

          {/* Large Stats Block */}
          <Animated.View entering={FadeInDown.delay(350).duration(400)} style={styles.largeStatsBlock}>
            <View style={styles.statsColumn}>
              <Text style={styles.statsValue}>4.5</Text>
              <View style={styles.starsRow}>
                <Ionicons name="star" size={12} color="#FFA000" />
                <Ionicons name="star" size={12} color="#FFA000" />
                <Ionicons name="star" size={12} color="#FFA000" />
                <Ionicons name="star" size={12} color="#FFA000" />
                <Ionicons name="star-half" size={12} color="#FFA000" />
              </View>
            </View>

            <View style={styles.statsDivider} />

            <View style={styles.statsColumnCenter}>
              <MaterialCommunityIcons name="crown" size={40} color="#FFD700" style={styles.wreathBg} />
              <Text style={styles.popularText}>Popular{'\n'}program</Text>
            </View>

            <View style={styles.statsDivider} />

            <View style={styles.statsColumn}>
              <Text style={styles.statsValue}>93</Text>
              <Text style={styles.statsLabel}>Reviews</Text>
            </View>
          </Animated.View>

          {/* Author Block */}
          <Animated.View entering={FadeInDown.delay(400).duration(400)} style={styles.authorBlock}>
            <Text style={styles.authorBrand}>LYFTA</Text>
            <Text style={styles.authorName}>By Lyfta</Text>
          </Animated.View>

          {/* Description */}
          <Animated.Text entering={FadeInDown.delay(450).duration(400)} style={styles.description}>
            6-Week Fitness Fundamentals is a beginner-focused, 4-day split regimen crafted to introduce and solidify foundational strength. Each session is carefully designed to target core muscle groups, ensuring a well-rounded initiation into strength training.
          </Animated.Text>
          <Animated.Text entering={FadeInDown.delay(450).duration(400)} style={styles.descriptionEllipsis}>...</Animated.Text>
          
          <Animated.View entering={FadeInDown.delay(500).duration(400)}>
            <TouchableOpacity style={styles.viewMoreButton}>
              <Text style={styles.viewMoreText}>View more</Text>
            </TouchableOpacity>
          </Animated.View>

          {/* Workouts in program Section */}
          <Animated.Text entering={FadeInDown.delay(550).duration(400)} style={styles.sectionTitle}>Workouts in program</Animated.Text>
          
          <View style={styles.timelineList}>
            {WORKOUTS.map((workout, index) => (
              <Animated.View 
                key={workout.id} 
                entering={FadeInDown.delay(600 + index * 100).duration(400)}
              >
                <TouchableOpacity 
                  style={styles.timelineItem}
                  activeOpacity={0.8}
                  onPress={() => router.push({ pathname: '/workout-detaille', params: { id: workout.id } })}
                >
                  
                  {/* Timeline Line */}
                  {index !== WORKOUTS.length - 1 && (
                    <View style={styles.timelineLine} />
                  )}

                  {/* Workout Image / Node */}
                  <View style={styles.workoutImageContainer}>
                    <Image 
                      source={{ uri: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?q=80&w=2070&auto=format&fit=crop' }} 
                      style={styles.workoutImage}
                      contentFit="cover"
                    />
                    {/* Dark overlay for image */}
                    <View style={styles.workoutImageOverlay} />
                    <View style={styles.workoutBadge}>
                      <Text style={styles.workoutBadgeText}>{workout.badge}</Text>
                    </View>
                  </View>

                  {/* Workout Info */}
                  <View style={styles.workoutInfo}>
                    <Text style={styles.workoutTitle}>{workout.title}</Text>
                    <Text style={styles.workoutSubtitle}>{workout.exercises}</Text>
                  </View>
                </TouchableOpacity>
              </Animated.View>
            ))}
          </View>
        </View>
      </ScrollView>

      {/* Bottom Fixed Bar */}
      <Animated.View entering={FadeInDown.delay(800).duration(500)} style={{ position: 'absolute', bottom: 0, left: 0, right: 0 }}>
        <SafeAreaView edges={['bottom']} style={styles.bottomBar}>
          <TouchableOpacity style={styles.downloadButton}>
            <Ionicons name="bookmark-outline" size={20} color={colors.background} />
            <Text style={styles.downloadText}>Download</Text>
          </TouchableOpacity>
          
          <TouchableOpacity style={styles.routinesButton}>
            <MaterialCommunityIcons name="dumbbell" size={20} color={colors.text} />
            <Text style={styles.routinesText}>Routines</Text>
          </TouchableOpacity>
        </SafeAreaView>
      </Animated.View>
    </View>
  );
}

function makeStyles(colors: ReturnType<typeof useTheme>['colors']) {
  return StyleSheet.create({
    root: {
      flex: 1,
      backgroundColor: colors.background,
    },
    scrollContent: {
      paddingBottom: 100, // Space for bottom bar
    },
    headerImage: {
      width: width,
      height: height * 0.45,
    },
    headerOverlay: {
      flex: 1,
      backgroundColor: 'rgba(0,0,0,0.3)',
    },
    navRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      paddingHorizontal: 20,
      paddingTop: 10,
    },
    navRight: {
      flexDirection: 'row',
      gap: 15,
    },
    iconButton: {
      width: 40,
      height: 40,
      borderRadius: 20,
      backgroundColor: colors.text,
      justifyContent: 'center',
      alignItems: 'center',
    },
    cutoffTitle: {
      position: 'absolute',
      top: height * 0.15,
      left: -10,
      fontSize: 70,
      fontFamily: Fonts.bold,
      color: '#FFFFFF', // keep white on image
      opacity: 0.9,
      letterSpacing: -2,
    },
    redBanner: {
      position: 'absolute',
      top: height * 0.28,
      alignSelf: 'center',
      backgroundColor: '#E60000',
      paddingVertical: 10,
      paddingHorizontal: 30,
    },
    redBannerText: {
      color: '#FFFFFF',
      fontFamily: Fonts.bold,
      fontSize: 28,
    },
    contentContainer: {
      backgroundColor: colors.background,
      marginTop: -30,
      borderTopLeftRadius: 30,
      borderTopRightRadius: 30,
      paddingHorizontal: 20,
      paddingTop: 30,
    },
    title: {
      fontSize: 24,
      fontFamily: Fonts.bold,
      color: colors.text,
      textAlign: 'center',
      marginBottom: 10,
    },
    subtitle: {
      fontSize: 14,
      fontFamily: Fonts.regular,
      color: colors.textMuted,
      textAlign: 'center',
      lineHeight: 20,
      marginBottom: 15,
    },
    smallStatsRow: {
      flexDirection: 'row',
      justifyContent: 'center',
      alignItems: 'center',
      gap: 5,
      marginBottom: 30,
    },
    smallStatsText: {
      color: colors.text,
      fontFamily: Fonts.regular,
      fontSize: 14,
    },
    largeStatsBlock: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingVertical: 20,
      borderTopWidth: 1,
      borderBottomWidth: 1,
      borderColor: colors.border,
      marginBottom: 25,
    },
    statsColumn: {
      alignItems: 'center',
      flex: 1,
    },
    statsColumnCenter: {
      alignItems: 'center',
      flex: 1.5,
      position: 'relative',
      justifyContent: 'center',
    },
    statsValue: {
      color: colors.text,
      fontSize: 22,
      fontFamily: Fonts.bold,
      marginBottom: 5,
    },
    starsRow: {
      flexDirection: 'row',
      gap: 2,
    },
    statsLabel: {
      color: colors.textMuted,
      fontSize: 12,
      fontFamily: Fonts.regular,
    },
    popularText: {
      color: colors.text,
      fontSize: 14,
      fontFamily: Fonts.bold,
      textAlign: 'center',
      position: 'absolute',
    },
    wreathBg: {
      opacity: 0.3,
    },
    statsDivider: {
      width: 1,
      height: 40,
      backgroundColor: colors.border,
    },
    authorBlock: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 15,
      paddingVertical: 15,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
      marginBottom: 20,
    },
    authorBrand: {
      color: colors.text,
      fontFamily: Fonts.bold,
      fontSize: 12,
      letterSpacing: 2,
    },
    authorName: {
      color: colors.text,
      fontFamily: Fonts.bold,
      fontSize: 16,
    },
    description: {
      color: colors.textMuted,
      fontFamily: Fonts.regular,
      fontSize: 15,
      lineHeight: 24,
    },
    descriptionEllipsis: {
      color: colors.textMuted,
      fontSize: 15,
      marginTop: -5,
      marginBottom: 15,
    },
    viewMoreButton: {
      backgroundColor: colors.card,
      paddingVertical: 15,
      borderRadius: 25,
      alignItems: 'center',
      marginBottom: 40,
    },
    viewMoreText: {
      color: colors.primary,
      fontFamily: Fonts.semiBold,
      fontSize: 14,
    },
    sectionTitle: {
      color: colors.text,
      fontFamily: Fonts.bold,
      fontSize: 22,
      marginBottom: 25,
    },
    timelineList: {
      paddingLeft: 10,
    },
    timelineItem: {
      flexDirection: 'row',
      marginBottom: 30,
      position: 'relative',
    },
    timelineLine: {
      position: 'absolute',
      left: 39,
      top: 80,
      bottom: -30,
      width: 2,
      backgroundColor: colors.border,
    },
    workoutImageContainer: {
      width: 80,
      height: 80,
      borderRadius: 16,
      overflow: 'hidden',
      position: 'relative',
      justifyContent: 'center',
      alignItems: 'center',
    },
    workoutImage: {
      width: '100%',
      height: '100%',
    },
    workoutImageOverlay: {
      ...StyleSheet.absoluteFillObject,
      backgroundColor: 'rgba(0,0,0,0.5)',
    },
    workoutBadge: {
      backgroundColor: colors.primary,
      paddingHorizontal: 8,
      paddingVertical: 2,
      position: 'absolute',
    },
    workoutBadgeText: {
      color: colors.primaryText,
      fontSize: 10,
      fontFamily: Fonts.bold,
    },
    workoutInfo: {
      flex: 1,
      marginLeft: 20,
      justifyContent: 'center',
    },
    workoutTitle: {
      color: colors.text,
      fontFamily: Fonts.bold,
      fontSize: 18,
      marginBottom: 5,
    },
    workoutSubtitle: {
      color: colors.textMuted,
      fontFamily: Fonts.regular,
      fontSize: 14,
    },
    bottomBar: {
      backgroundColor: colors.backgroundSecondary,
      flexDirection: 'row',
      paddingHorizontal: 20,
      paddingTop: 15,
      paddingBottom: Platform.OS === 'ios' ? 0 : 15,
      gap: 15,
      borderTopWidth: 1,
      borderTopColor: colors.border,
    },
    downloadButton: {
      flex: 1,
      backgroundColor: colors.text,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: 15,
      borderRadius: 30,
      gap: 8,
    },
    downloadText: {
      color: colors.background,
      fontFamily: Fonts.bold,
      fontSize: 16,
    },
    routinesButton: {
      flex: 1,
      backgroundColor: colors.card,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: 15,
      borderRadius: 30,
      gap: 8,
    },
    routinesText: {
      color: colors.text,
      fontFamily: Fonts.bold,
      fontSize: 16,
    },
  });
}
