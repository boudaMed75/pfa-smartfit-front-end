import React, { useState } from 'react';
import {
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
  Dimensions,
  Pressable,
} from 'react-native';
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
  userAvatar?: string;
  timeAgo: string;
  workoutTitle: string;
  duration: string;
  volume: string;
  recordsCount: number;
  exercises: FeedExercise[];
  congratsText?: string;
  activityId?: number;
}

// ── Avatar helpers ────────────────────────────────────────────────────────────
const AVATAR_COLORS = [
  ['#6366F1', '#8B5CF6'], // indigo → violet
  ['#EC4899', '#F43F5E'], // pink → rose
  ['#0EA5E9', '#6366F1'], // sky → indigo
  ['#10B981', '#0EA5E9'], // emerald → sky
  ['#F59E0B', '#EF4444'], // amber → red
];

const getInitials = (name: string) =>
  name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

const getAvatarColors = (name: string) => {
  const idx = name.charCodeAt(0) % AVATAR_COLORS.length;
  return AVATAR_COLORS[idx];
};

const InitialsAvatar = ({
  name,
  size = 46,
}: {
  name: string;
  size?: number;
}) => {
  const [c1, c2] = getAvatarColors(name);
  return (
    <View
      style={[
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          justifyContent: 'center',
          alignItems: 'center',
          backgroundColor: c1,
          borderWidth: 2,
          borderColor: c2 + '60',
        },
      ]}
    >
      <Text
        style={{
          color: '#fff',
          fontFamily: Fonts.bold,
          fontSize: size * 0.36,
          letterSpacing: 0.5,
        }}
      >
        {getInitials(name)}
      </Text>
    </View>
  );
};

// ── Stat Pill ─────────────────────────────────────────────────────────────────
const StatPill = ({
  icon,
  label,
  value,
  iconColor,
  colors,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  iconColor?: string;
  colors: any;
}) => (
  <View style={[statPillStyle.container, { backgroundColor: colors.card, borderColor: colors.border }]}>
    <View style={statPillStyle.iconRow}>{icon}</View>
    <Text style={[statPillStyle.value, { color: colors.text }]}>{value}</Text>
    <Text style={[statPillStyle.label, { color: colors.textMuted }]}>{label}</Text>
  </View>
);

const statPillStyle = StyleSheet.create({
  container: {
    flex: 1,
    borderRadius: 14,
    paddingVertical: 10,
    paddingHorizontal: 8,
    alignItems: 'center',
    borderWidth: 1,
    gap: 3,
  },
  iconRow: {
    marginBottom: 2,
  },
  value: {
    fontFamily: Fonts.bold,
    fontSize: 15,
  },
  label: {
    fontFamily: Fonts.regular,
    fontSize: 10,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
});

// ── Main Component ─────────────────────────────────────────────────────────────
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
  const [liked, setLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(0);

  const handleLike = () => {
    setLiked((prev) => {
      setLikeCount((c) => (prev ? c - 1 : c + 1));
      return !prev;
    });
  };

  const hasAvatar = userAvatar && userAvatar.startsWith('http');

  return (
    <View style={styles.feedPost}>
      {/* Header */}
      <View style={styles.postHeader}>
        {hasAvatar ? (
          <Image source={{ uri: userAvatar }} style={styles.postAvatar} />
        ) : (
          <InitialsAvatar name={userName} size={46} />
        )}
        <View style={styles.postHeaderText}>
          <Text style={styles.postName}>{userName}</Text>
          <View style={styles.timeRow}>
            <Ionicons name="time-outline" size={11} color={colors.textMuted} />
            <Text style={styles.postTime}> {timeAgo}</Text>
          </View>
        </View>
        <TouchableOpacity style={[styles.moreBtn, { backgroundColor: colors.card }]}>
          <Ionicons name="ellipsis-horizontal" size={18} color={colors.textMuted} />
        </TouchableOpacity>
      </View>

      {/* Card */}
      <TouchableOpacity
        activeOpacity={0.92}
        onPress={() =>
          router.push({
            pathname: '/workout/workout-detail',
            params: { activityId: activityId?.toString() ?? '' },
          })
        }
        style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}
      >
        {/* Workout badge + title */}
        <View style={styles.titleRow}>
          <View style={[styles.typeBadge, { backgroundColor: colors.primary + '22' }]}>
            <MaterialCommunityIcons name="dumbbell" size={13} color={colors.primary} />
            <Text style={[styles.typeBadgeText, { color: colors.primary }]}>Workout</Text>
          </View>
          <Ionicons name="chevron-forward" size={16} color={colors.textMuted} />
        </View>

        <Text style={styles.postTitle} numberOfLines={2}>
          {workoutTitle}
        </Text>

        {/* Stats */}
        <View style={styles.statsRow}>
          <StatPill
            icon={<Ionicons name="time-outline" size={16} color="#0EA5E9" />}
            label="Durée"
            value={duration}
            colors={colors}
          />
          <StatPill
            icon={<MaterialCommunityIcons name="weight-kilogram" size={16} color="#8B5CF6" />}
            label="Volume"
            value={volume}
            colors={colors}
          />
          <StatPill
            icon={<MaterialCommunityIcons name="medal" size={16} color="#F59E0B" />}
            label="Records"
            value={String(recordsCount)}
            colors={colors}
          />
        </View>

        {/* Congrats Card */}
        {congratsText && (
          <View style={[styles.congratsCard, { backgroundColor: colors.primary + '15', borderColor: colors.primary + '40' }]}>
            <View style={[styles.congratsBadge, { backgroundColor: colors.primary }]}>
              <MaterialCommunityIcons name="trophy" size={14} color="#fff" />
            </View>
            <Text style={[styles.congratsText, { color: colors.text }]}>{congratsText}</Text>
          </View>
        )}

        {/* Exercises Grid */}
        {exercises.length > 0 && (
          <View style={styles.exercisesGrid}>
            {exercises.slice(0, 4).map((ex, i) => (
              <View key={i} style={styles.exerciseGridItem}>
                {ex.image ? (
                  <View style={styles.exerciseImageWrapper}>
                    <Image
                      source={{ uri: ex.image }}
                      style={styles.exerciseGridImage}
                      contentFit="cover"
                    />
                  </View>
                ) : (
                  <View style={[styles.exerciseImageWrapper, styles.exercisePlaceholder, { backgroundColor: colors.background }]}>
                    <MaterialCommunityIcons name="arm-flex" size={24} color={colors.textMuted} />
                  </View>
                )}
                <Text
                  style={[styles.exerciseGridLabel, { color: colors.textMuted }]}
                  numberOfLines={2}
                >
                  {ex.sets}× {ex.name}
                </Text>
              </View>
            ))}
            {exercises.length > 4 && (
              <View style={styles.exerciseGridItem}>
                <View style={[styles.exerciseImageWrapper, styles.moreExercises, { backgroundColor: colors.background }]}>
                  <Text style={[styles.moreExercisesText, { color: colors.textMuted }]}>
                    +{exercises.length - 4}
                  </Text>
                </View>
                <Text style={[styles.exerciseGridLabel, { color: colors.textMuted }]}>
                  more
                </Text>
              </View>
            )}
          </View>
        )}
      </TouchableOpacity>

      {/* Action Bar */}
      <View style={[styles.actionBar, { borderTopColor: colors.border }]}>
        <Pressable style={styles.actionBtn} onPress={handleLike}>
          <Ionicons
            name={liked ? 'thumbs-up' : 'thumbs-up-outline'}
            size={20}
            color={liked ? colors.primary : colors.textMuted}
          />
          {likeCount > 0 && (
            <Text style={[styles.actionCount, { color: liked ? colors.primary : colors.textMuted }]}>
              {likeCount}
            </Text>
          )}
        </Pressable>

        <Pressable style={styles.actionBtn}>
          <Ionicons name="chatbubble-outline" size={20} color={colors.textMuted} />
        </Pressable>

        <Pressable style={styles.actionBtn}>
          <Ionicons name="paper-plane-outline" size={20} color={colors.textMuted} />
        </Pressable>

        <View style={styles.actionSpacer} />

        <Pressable
          style={styles.actionBtn}
          onPress={() =>
            router.push({
              pathname: '/workout/workout-detail',
              params: { activityId: activityId?.toString() ?? '' },
            })
          }
        >
          <Text style={[styles.detailLink, { color: colors.primary }]}>Voir détails</Text>
          <Ionicons name="arrow-forward" size={13} color={colors.primary} />
        </Pressable>
      </View>
    </View>
  );
};

// ── Styles ────────────────────────────────────────────────────────────────────
const makeStyles = (colors: any) =>
  StyleSheet.create({
    feedPost: {
      paddingHorizontal: 16,
    },
    postHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 12,
    },
    postAvatar: {
      width: 46,
      height: 46,
      borderRadius: 23,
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
      letterSpacing: 0.1,
    },
    timeRow: {
      flexDirection: 'row',
      alignItems: 'center',
      marginTop: 3,
    },
    postTime: {
      color: colors.textMuted,
      fontFamily: Fonts.regular,
      fontSize: 12,
    },
    moreBtn: {
      width: 34,
      height: 34,
      borderRadius: 17,
      justifyContent: 'center',
      alignItems: 'center',
    },

    // Card
    card: {
      borderRadius: 18,
      padding: 16,
      borderWidth: 1,
      marginBottom: 12,
    },
    titleRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: 10,
    },
    typeBadge: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 10,
      paddingVertical: 4,
      borderRadius: 20,
      gap: 5,
    },
    typeBadgeText: {
      fontFamily: Fonts.semiBold,
      fontSize: 12,
    },
    postTitle: {
      color: colors.text,
      fontFamily: Fonts.bold,
      fontSize: 18,
      marginBottom: 16,
      lineHeight: 24,
    },

    // Stats
    statsRow: {
      flexDirection: 'row',
      gap: 8,
      marginBottom: 14,
    },

    // Congrats
    congratsCard: {
      flexDirection: 'row',
      alignItems: 'center',
      padding: 12,
      borderRadius: 12,
      borderWidth: 1,
      marginBottom: 14,
      gap: 10,
    },
    congratsBadge: {
      width: 30,
      height: 30,
      borderRadius: 15,
      justifyContent: 'center',
      alignItems: 'center',
    },
    congratsText: {
      flex: 1,
      fontFamily: Fonts.semiBold,
      fontSize: 13,
      lineHeight: 18,
    },

    // Exercises
    exercisesGrid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 8,
      marginTop: 2,
    },
    exerciseGridItem: {
      width: (width - 32 - 32 - 24) / 4,
      alignItems: 'center',
    },
    exerciseImageWrapper: {
      width: '100%',
      aspectRatio: 1,
      borderRadius: 10,
      overflow: 'hidden',
      marginBottom: 5,
    },
    exerciseGridImage: {
      width: '100%',
      height: '100%',
    },
    exercisePlaceholder: {
      justifyContent: 'center',
      alignItems: 'center',
    },
    moreExercises: {
      justifyContent: 'center',
      alignItems: 'center',
    },
    moreExercisesText: {
      fontFamily: Fonts.bold,
      fontSize: 16,
    },
    exerciseGridLabel: {
      fontSize: 10,
      fontFamily: Fonts.regular,
      textAlign: 'center',
      lineHeight: 13,
    },

    // Action bar
    actionBar: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: 8,
      borderTopWidth: 1,
      gap: 4,
    },
    actionBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      padding: 8,
      borderRadius: 8,
      gap: 4,
    },
    actionCount: {
      fontFamily: Fonts.semiBold,
      fontSize: 13,
    },
    actionSpacer: {
      flex: 1,
    },
    detailLink: {
      fontFamily: Fonts.semiBold,
      fontSize: 13,
    },
  });
