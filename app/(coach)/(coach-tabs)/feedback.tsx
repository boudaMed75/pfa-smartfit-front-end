import { Fonts } from '@/constants/theme';
import { useTheme } from '@/context/theme';
import { useAuth } from '@/context/auth';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useNavigation, useRouter, useFocusEffect } from 'expo-router';
import { DrawerActions } from '@react-navigation/native';
import React, { useState, useCallback, useEffect } from 'react';
import {
  FlatList,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  Platform,
  ActivityIndicator,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ConversationRow, SectionDivider, ConversationItem } from '@/components/messages/MessageComponents';
import { messagingApiService } from '@/api-service/messaging/messagingApiService';
import { messagingSocketService } from '@/api-service/messaging/messagingSocketService';
import { SimulatedCallModal } from '@/components/messages/SimulatedCallModal';
import { CallSignalDto } from '@/api-service/messaging/messaging.types';
import { useTranslation } from 'react-i18next';

const FILTERS = [
  { key: 'Tous', labelKey: 'coach.feedback.filters.all' },
  { key: 'Non lus', labelKey: 'coach.feedback.filters.unread' },
  { key: 'Épinglés', labelKey: 'coach.feedback.filters.pinned' },
  { key: 'En ligne', labelKey: 'coach.feedback.filters.online' },
];

function formatMessageTime(value?: string): string {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  
  const now = new Date();
  const isToday =
    date.getDate() === now.getDate() &&
    date.getMonth() === now.getMonth() &&
    date.getFullYear() === now.getFullYear();

  if (isToday) {
    return `${date.getHours().toString().padStart(2, '0')}:${date.getMinutes().toString().padStart(2, '0')}`;
  }
  
  return `${date.getDate().toString().padStart(2, '0')}/${(date.getMonth() + 1).toString().padStart(2, '0')}`;
}

export default function CoachFeedbackScreen() {
  const { colors }   = useTheme();
  const { user }     = useAuth();
  const navigation   = useNavigation();
  const insets       = useSafeAreaInsets();
  const router       = useRouter();
  const { t }        = useTranslation();
  
  const [search, setSearch] = useState('');
  const [activeFilter, setActiveFilter] = useState('Tous');
  
  const [conversations, setConversations] = useState<ConversationItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [incomingCall, setIncomingCall] = useState<CallSignalDto | null>(null);

  useEffect(() => {
    const removeCallListener = messagingSocketService.addCallListener((signal) => {
      if (signal.type === 'INITIATE') {
        setIncomingCall(signal);
      } else if (signal.type === 'END' || signal.type === 'REJECT') {
        setIncomingCall(null);
      }
    });
    return () => removeCallListener();
  }, []);

  useFocusEffect(
    useCallback(() => {
      const loadConversations = async () => {
        setLoading(true);
        setError(null);
        try {
          const data = await messagingApiService.getConversations();
          const mapped: ConversationItem[] = data.map((dto) => ({
            id: dto.otherUserId,
            name: dto.otherUserName || 'Client',
            initials: (dto.otherUserName || 'C').charAt(0).toUpperCase(),
            avatarUrl: dto.otherUserAvatar,
            message: dto.lastMessage,
            time: formatMessageTime(dto.lastMessageAt),
            unread: dto.unreadCount,
            pinned: false,
            online: false,
            conversationId: dto.conversationId,
          }));
          setConversations(mapped);
        } catch (err) {
          console.error('Failed to load coach conversations', err);
          setError(t('coach.feedback.error'));
        } finally {
          setLoading(false);
        }
      };

      void loadConversations();

      if (user?.id) {
        const handleMsg = () => {
          void loadConversations();
        };
        void messagingSocketService.connect({
          currentUserId: user.id,
          onMessageReceived: handleMsg,
          subscribeDestination: '/user/queue/messages',
        });
        return () => {
          messagingSocketService.disconnect(handleMsg);
        };
      }
    }, [user?.id, t])
  );

  const totalUnread = conversations.reduce((s, c) => s + c.unread, 0);

  const filtered = conversations.filter((c) => {
    const q = search.toLowerCase();
    const matchSearch =
      c.name.toLowerCase().includes(q) ||
      (c.message || '').toLowerCase().includes(q);
    const matchFilter =
      activeFilter === 'Tous'     ||
      (activeFilter === 'Non lus'  && c.unread > 0) ||
      (activeFilter === 'Épinglés' && c.pinned) ||
      (activeFilter === 'En ligne' && c.online);
    return matchSearch && matchFilter;
  });

  const pinned   = filtered.filter((c) => c.pinned);
  const regular  = filtered.filter((c) => !c.pinned);

  type ListEntry =
    | { kind: 'divider'; label: string }
    | { kind: 'item'; item: ConversationItem; index: number };

  const listData: ListEntry[] = [];
  if (pinned.length > 0) {
    listData.push({ kind: 'divider', label: t('coach.feedback.pinned') });
    pinned.forEach((item, i) => listData.push({ kind: 'item', item, index: i }));
  }
  if (regular.length > 0) {
    if (pinned.length > 0) listData.push({ kind: 'divider', label: t('coach.feedback.allMessages') });
    regular.forEach((item, i) => listData.push({ kind: 'item', item, index: pinned.length + i }));
  }

  return (
    <View style={[styles.container, { backgroundColor: '#0B1014' }]}>
      <View style={styles.glowTopRight} />

      <View style={[styles.inner, { paddingTop: insets.top }]}>
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.menuBtn}
            onPress={() => navigation.dispatch(DrawerActions.openDrawer())}
          >
            <MaterialCommunityIcons name="menu" size={28} color="#fff" />
          </TouchableOpacity>

          <View style={{ flex: 1 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              <Text style={styles.title}>{t('coach.feedback.title')}</Text>
              {totalUnread > 0 && (
                <View style={styles.totalBadge}>
                  <Text style={styles.totalBadgeText}>{totalUnread}</Text>
                </View>
              )}
            </View>
            <Text style={styles.subtitle}>{t('coach.feedback.subtitle')}</Text>
          </View>

          <TouchableOpacity style={styles.headerAction} onPress={() => {}}>
            <MaterialCommunityIcons name="camera-outline" size={24} color="#8696A0" />
          </TouchableOpacity>
        </View>

        <View style={styles.searchBar}>
          <MaterialCommunityIcons name="magnify" size={20} color="#8696A0" />
          <TextInput
            style={styles.searchInput}
            placeholder={t('coach.feedback.searchPlaceholder')}
            placeholderTextColor="#8696A0"
            value={search}
            onChangeText={setSearch}
          />
          {search.length > 0 && (
            <TouchableOpacity onPress={() => setSearch('')}>
              <MaterialCommunityIcons name="close-circle" size={18} color="#8696A0" />
            </TouchableOpacity>
          )}
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.filtersScroll}
          contentContainerStyle={styles.filtersContent}
        >
          {FILTERS.map((f) => {
            const count =
              f.key === 'Non lus'  ? conversations.filter((c) => c.unread > 0).length :
              f.key === 'En ligne' ? conversations.filter((c) => c.online).length : 0;
            const isActive = activeFilter === f.key;
            return (
              <TouchableOpacity
                key={f.key}
                style={[styles.chip, isActive && styles.chipActive]}
                onPress={() => setActiveFilter(f.key)}
              >
                <Text style={[styles.chipText, isActive && styles.chipTextActive]}>
                  {t(f.labelKey)}{count > 0 ? ` (${count})` : ''}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {loading ? (
          <View style={styles.empty}>
            <ActivityIndicator size="large" color="#00A884" />
            <Text style={styles.emptyText}>{t('coach.feedback.loading')}</Text>
          </View>
        ) : error ? (
          <View style={styles.empty}>
            <MaterialCommunityIcons name="alert-circle-outline" size={52} color="#EF4444" />
            <Text style={styles.emptyText}>{t('coach.feedback.errorTitle')}</Text>
            <Text style={styles.emptySubText}>{error}</Text>
            <TouchableOpacity onPress={() => setActiveFilter('Tous')} style={{ marginTop: 10 }}>
              <Text style={{ color: '#00A884' }}>{t('coach.feedback.retry')}</Text>
            </TouchableOpacity>
          </View>
        ) : listData.length === 0 ? (
          <View style={styles.empty}>
            <MaterialCommunityIcons name="message-off-outline" size={52} color="#2A3942" />
            <Text style={styles.emptyText}>{t('coach.feedback.empty')}</Text>
            <Text style={styles.emptySubText}>
              {search.length > 0 
                ? t('coach.feedback.emptySearch') 
                : t('coach.feedback.emptyNoMessages')}
            </Text>
          </View>
        ) : (
          <FlatList
            data={listData}
            keyExtractor={(item, idx) =>
              item.kind === 'divider' ? `div-${item.label}` : `item-${item.item.id}-${idx}`
            }
            renderItem={({ item: entry }) => {
              if (entry.kind === 'divider') return <SectionDivider label={entry.label} />;
              return (
                <ConversationRow
                  item={entry.item}
                  index={entry.index}
                  onPress={(id) => {
                    router.push({
                      pathname: '/(coach)/chat/[id]',
                      params: { 
                        id, 
                        conversationId: entry.item.conversationId,
                        clientName: entry.item.name,
                        clientAvatar: encodeURIComponent(entry.item.avatarUrl || ''),
                      }
                    });
                  }}
                />
              );
            }}
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={false}
            ItemSeparatorComponent={() => <View style={styles.separator} />}
          />
        )}
      </View>

      <TouchableOpacity
        style={[styles.fab, { bottom: insets.bottom + 84 }]}
        activeOpacity={0.85}
        onPress={() => {
          router.push('/(coach)/clients');
        }}
      >
        <MaterialCommunityIcons name="pencil-plus" size={26} color="#0B1014" />
      </TouchableOpacity>

      {incomingCall && (
        <SimulatedCallModal
          visible={!!incomingCall}
          onClose={() => setIncomingCall(null)}
          coachName={incomingCall.callerName || 'Appel entrant'}
          coachAvatar={incomingCall.callerAvatar || 'https://ui-avatars.com/api/?name=User'}
          callType={incomingCall.callType || 'audio'}
          channelName={incomingCall.channelName}
          recipientId={incomingCall.callerId}
          isIncoming={true}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container:   { flex: 1 },
  inner:       { flex: 1 },
  glowTopRight: {
    position: 'absolute', top: -80, right: -80,
    width: 240, height: 240, borderRadius: 120,
    backgroundColor: '#00A88410', opacity: 0.5,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 12,
    gap: 12,
  },
  menuBtn:      { padding: 4 },
  headerAction: { padding: 6 },
  title:        { fontSize: 26, fontFamily: Fonts.bold, color: '#FFFFFF' },
  subtitle:     { fontSize: 12, color: '#8696A0', fontFamily: Fonts.regular, marginTop: 2 },
  totalBadge: {
    backgroundColor: '#00A884', borderRadius: 12,
    paddingHorizontal: 7, paddingVertical: 2,
    marginTop: 2,
  },
  totalBadgeText: { color: '#0B1014', fontSize: 12, fontFamily: Fonts.bold },
  searchBar: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#1E2D2F',
    marginHorizontal: 16, borderRadius: 12,
    paddingHorizontal: 14, paddingVertical: Platform.OS === 'ios' ? 10 : 8,
    gap: 8, marginBottom: 10,
  },
  searchInput: { flex: 1, color: '#FFFFFF', fontFamily: Fonts.regular, fontSize: 14 },
  filtersScroll:  { flexGrow: 0, marginBottom: 4 },
  filtersContent: { paddingHorizontal: 16, gap: 8, paddingBottom: 8 },
  chip: {
    paddingHorizontal: 14, paddingVertical: 7, borderRadius: 20,
    backgroundColor: '#1E2D2F', borderWidth: 1, borderColor: '#2A3942',
  },
  chipActive:     { backgroundColor: '#00A88422', borderColor: '#00A884' },
  chipText:       { fontSize: 13, color: '#8696A0', fontFamily: Fonts.medium },
  chipTextActive: { color: '#00A884' },
  listContent: { paddingBottom: 120 },
  separator:   { height: 1, backgroundColor: '#1A272A', marginLeft: 82 },
  empty:        { flex: 1, alignItems: 'center', justifyContent: 'center', paddingTop: 80, gap: 12 },
  emptyText:    { color: '#8696A0', fontFamily: Fonts.medium, fontSize: 16 },
  emptySubText: { color: '#2A3942', fontFamily: Fonts.regular, fontSize: 13, textAlign: 'center', paddingHorizontal: 40 },
  fab: {
    position: 'absolute', right: 20,
    width: 58, height: 58, borderRadius: 29,
    backgroundColor: '#00A884',
    justifyContent: 'center', alignItems: 'center',
    shadowColor: '#00A884', shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.45, shadowRadius: 14, elevation: 12,
  },
});
