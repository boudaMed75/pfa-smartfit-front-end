import React, { useRef, useEffect } from 'react';
import { View, Text, TouchableOpacity, Animated, StyleSheet } from 'react-native';
import { Image } from 'expo-image';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Fonts } from '@/constants/theme';

export type LastMsgType = 'text' | 'voice' | 'image';
export type MsgStatus   = 'sent' | 'delivered' | 'read';

export interface ConversationItem {
  id: string;
  name: string;
  initials: string;
  avatarColor?: string;
  message: string;
  lastMsgType?: LastMsgType;
  lastMsgStatus?: MsgStatus;
  time: string;
  unread: number;
  tag?: string;
  tagColor?: string;
  online: boolean;
  pinned?: boolean;
  conversationId?: string;
  avatarUrl?: string;
  role?: string;
}

export function StatusIcon({ status, size = 14 }: { status: MsgStatus; size?: number }) {
  if (status === 'sent')
    return <MaterialCommunityIcons name="check" size={size} color="#8696A0" />;
  if (status === 'delivered')
    return <MaterialCommunityIcons name="check-all" size={size} color="#8696A0" />;
  return <MaterialCommunityIcons name="check-all" size={size} color="#53BDEB" />;
}

interface ConversationRowProps {
  item: ConversationItem;
  index: number;
  onPress: (id: string) => void;
}

export function ConversationRow({ item, index, onPress }: ConversationRowProps) {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(20)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1, duration: 320,
        delay: index * 60,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0, duration: 320,
        delay: index * 60,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  const previewIcon =
    item.lastMsgType === 'voice' ? 'microphone' :
    item.lastMsgType === 'image' ? 'image'      : null;

  const previewText =
    item.lastMsgType === 'voice' ? 'Message vocal' :
    item.lastMsgType === 'image' ? 'Photo'          :
    item.message;

  return (
    <Animated.View style={{ opacity: fadeAnim, transform: [{ translateY: slideAnim }] }}>
      <TouchableOpacity
        style={[
          styles.row,
          item.unread > 0 && { backgroundColor: '#152026' },
        ]}
        activeOpacity={0.72}
        onPress={() => onPress(item.id)}
      >
        {/* Pin indicator */}
        {item.pinned && (
          <View style={styles.pinIndicator}>
            <MaterialCommunityIcons name="pin" size={11} color="#8696A0" />
          </View>
        )}

        {/* Avatar */}
        <View style={styles.avatarWrap}>
          {item.avatarUrl ? (
            <View style={[styles.avatar, { overflow: 'hidden' }]}>
              <Image source={{ uri: item.avatarUrl }} style={{ width: '100%', height: '100%' }} />
            </View>
          ) : (
            <View style={[styles.avatar, { backgroundColor: (item.avatarColor || '#00A884') + '28', borderColor: (item.avatarColor || '#00A884') + '60', borderWidth: 1.5 }]}>
              <Text style={[styles.avatarText, { color: item.avatarColor || '#00A884' }]}>{item.initials}</Text>
            </View>
          )}
          {item.online && <View style={styles.onlineDot} />}
        </View>

        {/* Content */}
        <View style={styles.content}>
          {/* Top row */}
          <View style={styles.topRow}>
            <View style={styles.nameRow}>
              <Text style={[styles.name, item.unread > 0 && styles.nameUnread]} numberOfLines={1}>
                {item.name}
              </Text>
              {item.role && (
                <View style={[styles.roleBadge, { backgroundColor: item.role === 'COACH' ? '#3B82F622' : '#00A88422' }]}>
                  <Text style={[styles.roleBadgeText, { color: item.role === 'COACH' ? '#3B82F6' : '#00A884' }]}>
                    {item.role === 'COACH' ? 'Coach' : 'Sportif'}
                  </Text>
                </View>
              )}
            </View>
            <View style={styles.metaRight}>
              <Text style={[styles.time, item.unread > 0 && styles.timeUnread]}>
                {item.time}
              </Text>
            </View>
          </View>

          {/* Bottom row */}
          <View style={styles.bottomRow}>
            {/* Status + preview */}
            <View style={styles.previewRow}>
              {item.unread === 0 && item.lastMsgStatus && <StatusIcon status={item.lastMsgStatus} size={13} />}
              {previewIcon && (
                <MaterialCommunityIcons
                  name={previewIcon as any}
                  size={13}
                  color="#8696A0"
                  style={{ marginLeft: 2 }}
                />
              )}
              <Text
                style={[styles.preview, item.unread > 0 && styles.previewUnread]}
                numberOfLines={1}
              >
                {previewText}
              </Text>
            </View>

            {/* Right meta */}
            <View style={styles.rightMeta}>
              {item.tag && item.tagColor && (
                <View style={[styles.tag, { backgroundColor: item.tagColor + '22' }]}>
                  <Text style={[styles.tagText, { color: item.tagColor }]}>{item.tag}</Text>
                </View>
              )}
              {item.unread > 0 && (
                <View style={styles.badge}>
                  <Text style={styles.badgeText}>{item.unread}</Text>
                </View>
              )}
            </View>
          </View>
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
}

export function SectionDivider({ label }: { label: string }) {
  return (
    <View style={styles.sectionDiv}>
      <View style={styles.sectionLine} />
      <Text style={styles.sectionLabel}>{label}</Text>
      <View style={styles.sectionLine} />
    </View>
  );
}

const styles = StyleSheet.create({
  sectionDiv:  { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 10 },
  sectionLine: { flex: 1, height: 1, backgroundColor: '#2A3942' },
  sectionLabel:{ color: '#8696A0', fontSize: 11, fontFamily: Fonts.medium, marginHorizontal: 10, textTransform: 'uppercase', letterSpacing: 0.8 },
  
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 16,
    position: 'relative',
  },
  pinIndicator: { position: 'absolute', top: 10, right: 16 },

  // Avatar
  avatarWrap:  { marginRight: 14, position: 'relative' },
  avatar: {
    width: 52, height: 52, borderRadius: 26,
    justifyContent: 'center', alignItems: 'center',
  },
  avatarText:  { fontSize: 20, fontFamily: Fonts.bold },
  onlineDot:   {
    position: 'absolute', bottom: 1, right: 1,
    width: 13, height: 13, borderRadius: 7,
    backgroundColor: '#00A884',
    borderWidth: 2, borderColor: '#0B1014',
  },

  // Content
  content:    { flex: 1, gap: 4 },
  topRow:     { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  nameRow:    { flexDirection: 'row', alignItems: 'center', flex: 1, marginRight: 8, gap: 6 },
  roleBadge:  { paddingHorizontal: 6, paddingVertical: 1, borderRadius: 6 },
  roleBadgeText: { fontSize: 9, fontFamily: Fonts.bold },
  bottomRow:  { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },

  name:       { flex: 1, fontSize: 15, color: '#A0AAB2', fontFamily: Fonts.medium, marginRight: 8 },
  nameUnread: { color: '#FFFFFF', fontFamily: Fonts.bold },
  metaRight:  { flexDirection: 'row', alignItems: 'center', gap: 4 },
  time:       { fontSize: 11, color: '#8696A0', fontFamily: Fonts.regular },
  timeUnread: { color: '#00A884', fontFamily: Fonts.medium },

  previewRow:   { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 4, marginRight: 8 },
  preview:      { flex: 1, fontSize: 13, color: '#8696A0', fontFamily: Fonts.regular },
  previewUnread:{ color: '#CFCFCF', fontFamily: Fonts.medium },

  rightMeta:    { flexDirection: 'row', alignItems: 'center', gap: 6 },
  tag:          { paddingHorizontal: 7, paddingVertical: 2, borderRadius: 8 },
  tagText:      { fontSize: 10, fontFamily: Fonts.bold },
  badge: {
    minWidth: 20, height: 20, borderRadius: 10,
    backgroundColor: '#00A884',
    justifyContent: 'center', alignItems: 'center',
    paddingHorizontal: 5,
  },
  badgeText: { color: '#0B1014', fontSize: 11, fontFamily: Fonts.bold },
});
