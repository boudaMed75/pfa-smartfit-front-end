import { Fonts } from '@/constants/theme';
import { useTheme } from '@/context/theme';
import { useAuth } from '@/context/auth';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useFocusEffect, useNavigation, useRouter } from 'expo-router';
import React, { useCallback, useState, useEffect } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  Modal,
} from 'react-native';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import CoachClientService from '@/api-service/coachClientService';
import { CoachSummaryDto } from '@/models/coachClient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ConversationItem, ConversationRow, SectionDivider } from '@/components/messages/MessageComponents';
import { messagingApiService } from '@/api-service/messaging/messagingApiService';
import { messagingSocketService } from '@/api-service/messaging/messagingSocketService';
import { SimulatedCallModal } from '@/components/messages/SimulatedCallModal';
import { CallSignalDto } from '@/api-service/messaging/messaging.types';

const FILTERS = ['Tous', 'Non lus', 'Épinglés', 'En ligne'];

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

function getCoachAvatar(coach?: CoachSummaryDto | null): string {
  if (coach?.image) return coach.image;
  const name = coach?.name || 'Coach';
  return `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=1A6BFF&color=fff`;
}

export default function ClientMessagesScreen() {
  const { colors } = useTheme();
  const { user } = useAuth();
  const styles = makeStyles(colors);
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();
  const router = useRouter();

  const [search, setSearch] = useState('');
  const [activeFilter, setActiveFilter] = useState('Tous');
  
  const [conversations, setConversations] = useState<ConversationItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [coachModalVisible, setCoachModalVisible] = useState(false);
  const [coaches, setCoaches] = useState<CoachSummaryDto[]>([]);
  const [loadingCoaches, setLoadingCoaches] = useState(false);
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

  const openNewChat = useCallback(() => {
    setCoachModalVisible(true);
    if (coaches.length === 0 && !loadingCoaches) {
      setLoadingCoaches(true);
      CoachClientService.getAllCoaches(0, 50)
        .then((res) => {
          setCoaches(res.content || []);
        })
        .catch((err) => {
          console.error('Failed to load coaches', err);
        })
        .finally(() => {
          setLoadingCoaches(false);
        });
    }
  }, [coaches.length, loadingCoaches]);

  useFocusEffect(
    useCallback(() => {
      const loadConversations = async () => {
        setLoading(true);
        setError(null);
        try {
          const data = await messagingApiService.getConversations();
          const mapped: ConversationItem[] = data.map((dto) => ({
            id: dto.otherUserId,
            name: dto.otherUserName || 'Utilisateur',
            initials: (dto.otherUserName || 'U').charAt(0).toUpperCase(),
            avatarUrl: dto.otherUserAvatar,
            message: dto.lastMessage,
            time: formatMessageTime(dto.lastMessageAt),
            unread: dto.unreadCount,
            pinned: false,
            online: false,
            conversationId: dto.conversationId,
            role: dto.otherUserRole || (user?.isCoach ? 'SPORTIF' : 'COACH'),
          }));
          setConversations(mapped);
        } catch (err) {
          console.error('Failed to load conversations', err);
          setError('Impossible de charger les conversations.');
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
    }, [user?.id, user?.isCoach])
  );

  const totalUnread = conversations.reduce((s, c) => s + c.unread, 0);

  const filtered = conversations.filter((c) => {
    const q = search.toLowerCase();
    const matchSearch =
      c.name.toLowerCase().includes(q) ||
      (c.message || '').toLowerCase().includes(q);
    const matchFilter =
      activeFilter === 'Tous' ||
      (activeFilter === 'Non lus' && c.unread > 0) ||
      (activeFilter === 'Épinglés' && c.pinned) ||
      (activeFilter === 'En ligne' && c.online);
    return matchSearch && matchFilter;
  });

  const pinned = filtered.filter((c) => c.pinned);
  const regular = filtered.filter((c) => !c.pinned);

  type ListEntry =
    | { kind: 'divider'; label: string }
    | { kind: 'item'; item: ConversationItem; index: number };

  const listData: ListEntry[] = [];
  if (pinned.length > 0) {
    listData.push({ kind: 'divider', label: 'Épinglés' });
    pinned.forEach((item, i) => listData.push({ kind: 'item', item, index: i }));
  }
  if (regular.length > 0) {
    if (pinned.length > 0) listData.push({ kind: 'divider', label: 'Tous les messages' });
    regular.forEach((item, i) => listData.push({ kind: 'item', item, index: pinned.length + i }));
  }

  return (
    <View style={styles.container}>
      <View style={styles.glowTopRight} />

      <View style={[styles.inner, { paddingTop: insets.top }]}>
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.menuBtn}
            onPress={() => {
              if (navigation.canGoBack()) {
                router.back();
              } else {
                router.push('/');
              }
            }}
          >
            <MaterialCommunityIcons name="arrow-left" size={28} color={colors.text} />
          </TouchableOpacity>

          <View style={{ flex: 1 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              <Text style={styles.title}>Mes Messages</Text>
              {totalUnread > 0 && (
                <View style={styles.totalBadge}>
                  <Text style={styles.totalBadgeText}>{totalUnread}</Text>
                </View>
              )}
            </View>
            <Text style={styles.subtitle}>Discussions avec mes coachs</Text>
          </View>
        </View>

        <View style={styles.searchBar}>
          <MaterialCommunityIcons name="magnify" size={20} color={colors.textMuted} />
          <TextInput
            style={styles.searchInput}
            placeholder="Rechercher un coach..."
            placeholderTextColor={colors.textMuted}
            value={search}
            onChangeText={setSearch}
          />
          {search.length > 0 && (
            <TouchableOpacity onPress={() => setSearch('')}>
              <MaterialCommunityIcons name="close-circle" size={18} color={colors.textMuted} />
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
              f === 'Non lus' ? conversations.filter((c) => c.unread > 0).length :
              f === 'En ligne' ? conversations.filter((c) => c.online).length : 0;
            const isActive = activeFilter === f;
            return (
              <TouchableOpacity
                key={f}
                style={[styles.chip, isActive && styles.chipActive]}
                onPress={() => setActiveFilter(f)}
              >
                <Text style={[styles.chipText, isActive && styles.chipTextActive]}>
                  {f}{count > 0 ? ` (${count})` : ''}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {loading ? (
          <View style={styles.empty}>
            <ActivityIndicator size="large" color={colors.primary} />
            <Text style={styles.emptyText}>Chargement des conversations...</Text>
          </View>
        ) : error ? (
          <View style={styles.empty}>
            <MaterialCommunityIcons name="alert-circle-outline" size={52} color="#EF4444" />
            <Text style={styles.emptyText}>Erreur</Text>
            <Text style={styles.emptySubText}>{error}</Text>
            <TouchableOpacity onPress={() => setActiveFilter('Tous')} style={{ marginTop: 10 }}>
              <Text style={{ color: colors.primary, fontFamily: Fonts.medium }}>Réessayer</Text>
            </TouchableOpacity>
          </View>
        ) : listData.length === 0 ? (
          <View style={styles.empty}>
            <MaterialCommunityIcons name="message-off-outline" size={52} color={colors.textSecondary} />
            <Text style={styles.emptyText}>Aucun message trouvé</Text>
            <Text style={styles.emptySubText}>
              {search.length > 0
                ? 'Essayez un autre filtre ou terme de recherche.'
                : "Vous n'avez pas encore de conversations. Cliquez sur le bouton + pour commencer."}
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
                      pathname: '/social/chat',
                      params: {
                        coachId: id,
                        coachName: entry.item.name,
                        conversationId: entry.item.conversationId,
                      },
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
        style={[styles.fab, { bottom: insets.bottom + 40 }]}
        activeOpacity={0.85}
        onPress={openNewChat}
      >
        <MaterialCommunityIcons name="pencil-plus" size={26} color={colors.primaryText} />
      </TouchableOpacity>

      <Modal visible={coachModalVisible} transparent animationType="slide" onRequestClose={() => setCoachModalVisible(false)}>
        <View style={styles.modalBackdrop}>
          <View style={styles.coachModal}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Nouveau message</Text>
              <TouchableOpacity onPress={() => setCoachModalVisible(false)}>
                <Ionicons name="close" size={24} color={colors.text} />
              </TouchableOpacity>
            </View>

            {loadingCoaches ? (
              <View style={styles.modalLoading}>
                <ActivityIndicator color={colors.primary} />
              </View>
            ) : (
              <FlatList
                data={coaches}
                keyExtractor={(item) => item.id}
                ListEmptyComponent={
                  <View style={styles.modalLoading}>
                    <Text style={styles.centerText}>Aucun coach disponible.</Text>
                  </View>
                }
                renderItem={({ item }) => (
                  <TouchableOpacity 
                    style={styles.coachRow} 
                    onPress={() => {
                      setCoachModalVisible(false);
                      router.push({
                        pathname: '/social/chat',
                        params: {
                          coachId: item.id,
                          coachName: item.name,
                        },
                      });
                    }}
                  >
                    <Image source={{ uri: getCoachAvatar(item) }} style={styles.coachRowAvatar} />
                    <View style={styles.coachRowContent}>
                      <Text style={styles.coachRowName}>{item.name}</Text>
                      <Text style={styles.coachRowSub} numberOfLines={1}>
                        {item.specialties || 'Coach sportif'}
                      </Text>
                    </View>
                    <Ionicons name="chevron-forward" size={20} color={colors.textMuted} />
                  </TouchableOpacity>
                )}
              />
            )}
          </View>
        </View>
      </Modal>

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

const makeStyles = (colors: any) => StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  inner: { flex: 1 },
  glowTopRight: {
    position: 'absolute', top: -80, right: -80,
    width: 240, height: 240, borderRadius: 120,
    backgroundColor: colors.primary + '10', opacity: 0.5,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 12,
    gap: 12,
  },
  menuBtn: { padding: 4 },
  title: { fontSize: 26, fontFamily: Fonts.bold, color: colors.text },
  subtitle: { fontSize: 12, color: colors.textMuted, fontFamily: Fonts.regular, marginTop: 2 },
  totalBadge: {
    backgroundColor: colors.primary, borderRadius: 12,
    paddingHorizontal: 7, paddingVertical: 2,
    marginTop: 2,
  },
  totalBadgeText: { color: colors.primaryText, fontSize: 12, fontFamily: Fonts.bold },
  searchBar: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: colors.card,
    marginHorizontal: 16, borderRadius: 12,
    paddingHorizontal: 14, paddingVertical: Platform.OS === 'ios' ? 10 : 8,
    gap: 8, marginBottom: 10,
  },
  searchInput: { flex: 1, color: colors.text, fontFamily: Fonts.regular, fontSize: 14 },
  filtersScroll: { flexGrow: 0, marginBottom: 4 },
  filtersContent: { paddingHorizontal: 16, gap: 8, paddingBottom: 8 },
  chip: {
    paddingHorizontal: 14, paddingVertical: 7, borderRadius: 20,
    backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border,
  },
  chipActive: { backgroundColor: colors.greenBg, borderColor: colors.primary },
  chipText: { fontSize: 13, color: colors.textMuted, fontFamily: Fonts.medium },
  chipTextActive: { color: colors.primary },
  listContent: { paddingBottom: 120 },
  separator: { height: 1, backgroundColor: colors.border, marginLeft: 82 },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingTop: 80, gap: 12 },
  emptyText: { color: colors.textMuted, fontFamily: Fonts.medium, fontSize: 16 },
  emptySubText: { color: colors.textSecondary, fontFamily: Fonts.regular, fontSize: 13, textAlign: 'center', paddingHorizontal: 40 },
  fab: {
    position: 'absolute', right: 20,
    width: 58, height: 58, borderRadius: 29,
    backgroundColor: colors.primary,
    justifyContent: 'center', alignItems: 'center',
    shadowColor: colors.primary, shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.45, shadowRadius: 14, elevation: 12,
  },
  modalBackdrop: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0,0,0,0.45)',
  },
  coachModal: {
    maxHeight: '78%',
    minHeight: 320,
    backgroundColor: colors.background,
    borderTopLeftRadius: 18,
    borderTopRightRadius: 18,
    borderWidth: 1,
    borderColor: colors.border,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  modalTitle: {
    color: colors.text,
    fontSize: 18,
    fontFamily: Fonts.bold,
  },
  modalLoading: {
    minHeight: 180,
    alignItems: 'center',
    justifyContent: 'center',
  },
  coachRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  coachRowAvatar: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: colors.card,
  },
  coachRowContent: {
    flex: 1,
  },
  coachRowName: {
    color: colors.text,
    fontSize: 15,
    fontFamily: Fonts.bold,
  },
  coachRowSub: {
    color: colors.textMuted,
    fontSize: 12,
    fontFamily: Fonts.regular,
    marginTop: 2,
  },
  centerText: {
    color: colors.textMuted,
    fontFamily: Fonts.regular,
    fontSize: 14,
    textAlign: 'center',
  },
});
