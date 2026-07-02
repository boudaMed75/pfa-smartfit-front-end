import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useLocalSearchParams, useRouter, useNavigation } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useTheme } from '@/context/theme';
import { Fonts } from '@/constants/theme';
import { DrawerActions } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';

export default function CoachFeaturePlaceholder() {
  const { id } = useLocalSearchParams();
  const { colors } = useTheme();
  const router = useRouter();
  const navigation = useNavigation();
  const { t } = useTranslation();

  const getTitle = () => {
    switch (id) {
      case 'agenda': return t('coach.placeholder.agenda');
      case 'programs': return t('coach.placeholder.programs');
      case 'library': return t('coach.placeholder.library');
      case 'nutrition': return t('coach.placeholder.nutrition');
      case 'analytics': return t('coach.placeholder.analytics');
      case 'profile': return t('coach.placeholder.profile');
      case 'settings': return t('coach.placeholder.settings');
      default: return t('coach.placeholder.default');
    }
  };

  const getIcon = () => {
    switch (id) {
      case 'agenda': return 'calendar-clock';
      case 'programs': return 'dumbbell';
      case 'library': return 'play-box-multiple';
      case 'nutrition': return 'food-apple';
      case 'analytics': return 'chart-bar';
      case 'profile': return 'card-account-details-star';
      case 'settings': return 'cog';
      default: return 'hammer-wrench';
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <SafeAreaView style={{ flex: 1 }} edges={['top', 'bottom']}>
        <View style={styles.header}>
          <TouchableOpacity style={{ marginRight: 16 }} onPress={() => {
            if (router.canGoBack()) {
              router.back();
            } else {
              router.replace('/(coach)/(coach-tabs)');
            }
          }}>
            <MaterialCommunityIcons name="arrow-left" size={32} color={colors.text} />
          </TouchableOpacity>
          <View style={{ flex: 1 }}>
            <Text style={[styles.title, { color: colors.text }]}>{getTitle()}</Text>
          </View>
        </View>

        <View style={styles.content}>
          <View style={[styles.iconContainer, { backgroundColor: colors.backgroundSecondary, borderColor: colors.border }]}>
            <MaterialCommunityIcons name={getIcon()} size={64} color={colors.primary} />
          </View>
          
          <Text style={[styles.mainText, { color: colors.text }]}>
            {t('coach.placeholder.comingSoon')}
          </Text>
          
          <Text style={[styles.subText, { color: colors.textSecondary }]}>
            {t('coach.placeholder.description', { title: getTitle() })}
          </Text>

          <TouchableOpacity 
            style={[styles.backButton, { backgroundColor: colors.primary }]}
            onPress={() => {
              if (router.canGoBack()) {
                router.back();
              } else {
                router.replace('/(coach)/(coach-tabs)');
              }
            }}
          >
            <Text style={[styles.backButtonText, { color: colors.background }]}>
              {t('coach.placeholder.backToDashboard')}
            </Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 40,
    paddingBottom: 20,
  },
  title: {
    fontSize: 24,
    fontFamily: Fonts.bold,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
    paddingBottom: 60,
  },
  iconContainer: {
    width: 120,
    height: 120,
    borderRadius: 60,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    marginBottom: 32,
    shadowColor: '#00ff88',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.2,
    shadowRadius: 20,
    elevation: 10,
  },
  mainText: {
    fontSize: 28,
    fontFamily: Fonts.bold,
    marginBottom: 16,
    textAlign: 'center',
  },
  subText: {
    fontSize: 16,
    fontFamily: Fonts.regular,
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 40,
  },
  backButton: {
    paddingHorizontal: 24,
    paddingVertical: 16,
    borderRadius: 16,
    width: '100%',
    alignItems: 'center',
  },
  backButtonText: {
    fontSize: 16,
    fontFamily: Fonts.bold,
  },
});
