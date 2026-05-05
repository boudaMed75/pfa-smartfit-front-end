import React from 'react';
import { StyleSheet, View, Text, TouchableOpacity, Dimensions } from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { Fonts } from '@/constants/theme';
import { useTheme } from '@/context/theme';

const { width } = Dimensions.get('window');

interface FeedExercise {
  name: string;
  sets: number;
  image: string;
}

interface FeedPostProps {
  userName: string;
  userAvatar: string;
  timeAgo: string;
  workoutTitle: string;
  duration: string;
  volume: string;
  recordsCount: number;
  exercises: FeedExercise[];
  congratsText?: string;
  activityId?: number;
}

export const FeedPost = ({
  userName,
  userAvatar,
  timeAgo,
  workoutTitle,
  duration,
  volume,
  recordsCount,
  exercises,
  congratsText,
  activityId,
}: FeedPostProps) => {
  const { colors } = useTheme();
  const router = useRouter();
  const styles = makeStyles(colors);

  return (
    <View style={styles.feedPost}>
      <TouchableOpacity onPress={() => router.push({ pathname: '/workout-detail', params: { activityId: activityId?.toString() ?? '' } })} activeOpacity={0.9}>
        {/* Post Header */}
        <View style={styles.postHeader}>
          <Image source={{ uri: userAvatar }} style={styles.postAvatar} />
          <View style={styles.postHeaderText}>
            <Text style={styles.postName}>{userName}</Text>
            <Text style={styles.postTime}>{timeAgo}</Text>
          </View>
          <TouchableOpacity>
            <Ionicons name="ellipsis-vertical" size={20} color={colors.textMuted} />
          </TouchableOpacity>
        </View>

        {/* Workout Title */}
        <Text style={styles.postTitle}>{workoutTitle}</Text>

        {/* Stats Row */}
        <View style={styles.postStatsRow}>
          <View style={styles.postStatItem}>
            <Text style={styles.postStatLabel}>Duration</Text>
            <Text style={styles.postStatValue}>{duration}</Text>
          </View>
          <View style={styles.postStatItem}>
            <Text style={styles.postStatLabel}>Volume</Text>
            <Text style={styles.postStatValue}>{volume}</Text>
          </View>
          <View style={styles.postStatItemRight}>
            <Text style={styles.postStatLabel}>Records</Text>
            <View style={styles.recordsValueRow}>
              <MaterialCommunityIcons name="medal" size={16} color="#FFD700" />
              <Text style={styles.postStatValue}> {recordsCount}</Text>
            </View>
          </View>
        </View>

        {/* Congrats Card */}
        {congratsText && (
          <View style={[styles.congratsCard, { backgroundColor: colors.congratsCardBg, borderColor: colors.congratsCardBorder }]}>
            <View style={styles.congratsBadge}>
              <Text style={styles.congratsBadgeText}>1</Text>
            </View>
            <Text style={[styles.congratsText, { color: colors.text }]}>{congratsText}</Text>
          </View>
        )}

        {/* Exercises Grid */}
        <View style={styles.exercisesGrid}>
          {exercises.map((ex, i) => (
            <View key={i} style={styles.exerciseGridItem}>
              <Image source={{ uri: ex.image }} style={styles.exerciseGridImage} contentFit="contain" />
              <Text style={[styles.exerciseGridLabel, { color: colors.textSecondary }]} numberOfLines={2}>
                {ex.sets} x {ex.name}
              </Text>
            </View>
          ))}
        </View>
      </TouchableOpacity>

      {/* Like Row */}
      <View style={[styles.likeRow, { borderTopColor: colors.sectionDivider }]}>
        <Text style={[styles.likeText, { color: colors.text }]}>Be the first to give a Like!</Text>
      </View>

      {/* Action Buttons */}
      <View style={styles.postActions}>
        <TouchableOpacity style={styles.actionBtn}>
          <Ionicons name="thumbs-up-outline" size={22} color={colors.textMuted} />
        </TouchableOpacity>
        <TouchableOpacity style={styles.actionBtn}>
          <Ionicons name="chatbubble-outline" size={22} color={colors.textMuted} />
        </TouchableOpacity>
        <TouchableOpacity style={styles.actionBtn}>
          <Ionicons name="arrow-redo-outline" size={22} color={colors.textMuted} />
        </TouchableOpacity>
      </View>
    </View>
  );
};

const makeStyles = (colors: any) => StyleSheet.create({
  feedPost: {
    paddingHorizontal: 20,
  },
  postHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15,
  },
  postAvatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.card,
  },
  postHeaderText: {
    flex: 1,
    marginLeft: 12,
  },
  postName: {
    color: colors.text,
    fontFamily: Fonts.bold,
    fontSize: 15,
  },
  postTime: {
    color: colors.textMuted,
    fontFamily: Fonts.regular,
    fontSize: 12,
    marginTop: 2,
  },
  postTitle: {
    color: colors.text,
    fontFamily: Fonts.bold,
    fontSize: 18,
    marginBottom: 20,
  },
  postStatsRow: {
    flexDirection: 'row',
    marginBottom: 20,
  },
  postStatItem: {
    marginRight: 30,
  },
  postStatItemRight: {
    flex: 1,
    alignItems: 'flex-end',
  },
  postStatLabel: {
    color: colors.textMuted,
    fontFamily: Fonts.regular,
    fontSize: 12,
    marginBottom: 4,
  },
  postStatValue: {
    color: colors.text,
    fontFamily: Fonts.bold,
    fontSize: 16,
  },
  recordsValueRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  congratsCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 18,
    gap: 12,
  },
  congratsBadge: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#C9A227',
    justifyContent: 'center',
    alignItems: 'center',
  },
  congratsBadgeText: {
    color: '#FFFFFF',
    fontFamily: Fonts.bold,
    fontSize: 14,
  },
  congratsText: {
    flex: 1,
    fontFamily: Fonts.semiBold,
    fontSize: 14,
  },
  exercisesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 16,
    marginHorizontal: -4,
  },
  exerciseGridItem: {
    width: (width - 40) / 3,
    paddingHorizontal: 4,
    marginBottom: 14,
    alignItems: 'center',
  },
  exerciseGridImage: {
    width: '100%',
    height: 80,
    borderRadius: 6,
  },
  exerciseGridLabel: {
    fontSize: 11,
    fontFamily: Fonts.regular,
    textAlign: 'center',
    marginTop: 5,
  },
  likeRow: {
    paddingVertical: 14,
    borderTopWidth: 1,
    marginBottom: 4,
  },
  likeText: {
    fontFamily: Fonts.semiBold,
    fontSize: 14,
  },
  postActions: {
    flexDirection: 'row',
    gap: 20,
    paddingBottom: 8,
  },
  actionBtn: {
    padding: 4,
  },
});
