import React from 'react';
import { StyleSheet, View, Text, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/context/theme';
import { Fonts } from '@/constants/theme';
import { useTranslation } from 'react-i18next';

export const ActivityHeader = () => {
  const { colors } = useTheme();
  const { t } = useTranslation();

  return (
    <View style={[styles.header, { borderBottomColor: colors.sectionDivider }]}>
      <View style={styles.headerLeft}>
        <Text style={[styles.headerTitle, { color: colors.text }]}>{t('tabs.activity.headerTitle')}</Text>
        <View style={[styles.headerBadge, { backgroundColor: colors.primary + '20', borderColor: colors.primary + '40' }]}>
          <View style={[styles.badgeDot, { backgroundColor: colors.primary }]} />
          <Text style={[styles.badgeText, { color: colors.primary }]}>{t('tabs.activity.live')}</Text>
        </View>
      </View>
      <View style={styles.headerRight}>
        <TouchableOpacity style={[styles.headerIconBtn, { backgroundColor: colors.backgroundSecondary }]}>
          <Ionicons name="arrow-redo-outline" size={20} color={colors.text} />
        </TouchableOpacity>
        <TouchableOpacity style={[styles.headerIconBtn, { backgroundColor: colors.backgroundSecondary }]}>
          <Ionicons name="calendar-outline" size={20} color={colors.text} />
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 14,
    borderBottomWidth: 1,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  headerTitle: {
    fontSize: 28,
    fontFamily: Fonts.bold,
    letterSpacing: -0.5,
  },
  headerBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
    borderWidth: 1,
  },
  badgeDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  badgeText: {
    fontFamily: Fonts.bold,
    fontSize: 11,
    letterSpacing: 0.3,
  },
  headerRight: {
    flexDirection: 'row',
    gap: 10,
  },
  headerIconBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
