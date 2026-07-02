import React, { useState } from 'react';
import { StyleSheet, View, Text, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { Fonts } from '@/constants/theme';
import { useTheme } from '@/context/theme';
import { useTranslation } from 'react-i18next';
import { useRouter } from 'expo-router';

export const FriendsSection = () => {
  const [isVisible, setIsVisible] = useState(true);
  const { t } = useTranslation();
  const { colors } = useTheme();
  const router = useRouter();
  const styles = makeStyles(colors);

  if (!isVisible) return null;

  return (
    <View style={styles.friendsSection}>
      <TouchableOpacity style={styles.closeButton} onPress={() => setIsVisible(false)}>
        <Ionicons name="close" size={24} color={colors.closeIcon} />
      </TouchableOpacity>

      <View style={styles.friendsAvatarsRow}>
        <Image source={{ uri: 'https://images.unsplash.com/photo-1571019614242-c5c5dee9f50b?q=80&w=150&auto=format&fit=crop' }} style={[styles.friendAvatar, { zIndex: 1, borderColor: colors.background }]} />
        <Image source={{ uri: 'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?q=80&w=150&auto=format&fit=crop' }} style={[styles.friendAvatar, { zIndex: 2, marginLeft: -15, borderColor: colors.background }]} />
        <Image source={{ uri: 'https://images.unsplash.com/photo-1526506190301-3ddf28a7e0ad?q=80&w=150&auto=format&fit=crop' }} style={[styles.friendAvatar, { zIndex: 3, marginLeft: -15, borderColor: colors.background }]} />
        <Image source={{ uri: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?q=80&w=150&auto=format&fit=crop' }} style={[styles.friendAvatar, { zIndex: 2, marginLeft: -15, borderColor: colors.background }]} />
        <Image source={{ uri: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=150&auto=format&fit=crop' }} style={[styles.friendAvatar, { zIndex: 1, marginLeft: -15, borderColor: colors.background }]} />
      </View>

      <Text style={styles.friendsTitle}>{t('home.friendsTitle')}</Text>

      <TouchableOpacity style={[styles.addFriendsButton, { backgroundColor: colors.addFriendsBtn }]} onPress={() => router.push('/profile/add-friends')}>
        <Ionicons name="person-add-outline" size={20} color={colors.addFriendsBtnText} style={{ marginRight: 8 }} />
        <Text style={[styles.addFriendsText, { color: colors.addFriendsBtnText }]}>{t('home.addFriends')}</Text>
      </TouchableOpacity>
    </View>
  );
};

const makeStyles = (colors: any) => StyleSheet.create({
  friendsSection: {
    paddingHorizontal: 20,
    alignItems: 'center',
    position: 'relative',
  },
  closeButton: {
    position: 'absolute',
    top: 0,
    right: 20,
    zIndex: 10,
  },
  friendsAvatarsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
    marginTop: 10,
  },
  friendAvatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
    borderWidth: 2,
  },
  friendsTitle: {
    color: colors.text,
    fontFamily: Fonts.bold,
    fontSize: 18,
    textAlign: 'center',
    marginBottom: 20,
  },
  addFriendsButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 30,
    paddingVertical: 14,
    borderRadius: 30,
    width: '100%',
    justifyContent: 'center',
  },
  addFriendsText: {
    fontFamily: Fonts.bold,
    fontSize: 14,
  },
});
