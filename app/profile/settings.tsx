import React from 'react';
import { 
  StyleSheet, 
  View, 
  Text, 
  ScrollView, 
  TouchableOpacity,
  Platform,
  Modal,
  Pressable,
  Linking,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useAuth } from '@/context/auth';
import { Fonts } from '@/constants/theme';
import { useTheme } from '@/context/theme';
import Animated, { FadeInDown } from 'react-native-reanimated';
import * as WebBrowser from 'expo-web-browser';
import * as AuthSession from 'expo-auth-session';
import { useTranslation } from 'react-i18next';
import { changeLanguage } from '@/i18n';

WebBrowser.maybeCompleteAuthSession();

const LANGUAGES = [
  { code: 'en', name: 'English' },
  { code: 'fr', name: 'Français' },
  { code: 'ar', name: 'العربية' },
  { code: 'es', name: 'Español' },
  { code: 'de', name: 'Deutsch' },
];

function SettingCard({ icon, label, value, color, onPress, delay = 0 }: {
  icon: string; label: string; value?: string; color?: string; onPress?: () => void; delay?: number;
}) {
  const { colors } = useTheme();
  const styles = makeStyles(colors);
  return (
    <Animated.View entering={FadeInDown.delay(delay).duration(400)}>
      <TouchableOpacity style={styles.settingCard} onPress={onPress} activeOpacity={0.6}>
        <View style={[styles.iconBox, { backgroundColor: (color || colors.primary) + '15' }]}>
          <MaterialCommunityIcons name={icon as any} size={22} color={color || colors.primary} />
        </View>
        <View style={styles.settingText}>
          <Text style={styles.settingLabel}>{label}</Text>
          {value ? <Text style={styles.settingValue}>{value}</Text> : null}
        </View>
        <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
      </TouchableOpacity>
    </Animated.View>
  );
}

function SectionHeader({ title, delay = 0 }: { title: string; delay?: number }) {
  const { colors } = useTheme();
  const styles = makeStyles(colors);
  return (
    <Animated.View entering={FadeInDown.delay(delay).duration(400)} style={styles.sectionWrapper}>
      <View style={styles.sectionBadge} />
      <Text style={styles.sectionHeader}>{title}</Text>
    </Animated.View>
  );
}

export default function SettingsScreen() {
  const { t, i18n } = useTranslation();
  const router = useRouter();
  const { signOut } = useAuth();
  const { colors } = useTheme();
  const styles = makeStyles(colors);
  const [isLanguageModalVisible, setLanguageModalVisible] = React.useState(false);

  const [isStravaConnected, setIsStravaConnected] = React.useState(false);
  const [stravaLoading, setStravaLoading] = React.useState(false);

  const stravaClientId = process.env.EXPO_PUBLIC_STRAVA_CLIENT_ID || '';
  const redirectUri = AuthSession.makeRedirectUri();

  const [request, response, promptAsync] = AuthSession.useAuthRequest(
    {
      clientId: stravaClientId,
      scopes: ['activity:read_all', 'profile:read_all'],
      redirectUri,
      responseType: AuthSession.ResponseType.Code,
    },
    {
      authorizationEndpoint: 'https://www.strava.com/oauth/mobile/authorize',
      tokenEndpoint: 'https://www.strava.com/oauth/token',
    }
  );

  React.useEffect(() => {
    if (response?.type === 'success') {
      const { code } = response.params;
      handleStravaToken(code);
    }
  }, [response]);

  const handleStravaToken = async (code: string) => {
    setStravaLoading(true);
    try {
      console.log('Strava Auth Code:', code);
      setIsStravaConnected(true);
    } catch (error) {
      console.error(error);
    } finally {
      setStravaLoading(false);
    }
  };

  const toggleStrava = () => {
    if (isStravaConnected) {
      setIsStravaConnected(false);
    } else {
      promptAsync();
    }
  };

  const stravaStatus = isStravaConnected
    ? t('profile.settings.stravaConnected')
    : stravaLoading
      ? t('profile.settings.stravaConnecting')
      : t('profile.settings.stravaNotConnected');

  return (
    <SafeAreaView style={styles.root} edges={['top']}>
      <Animated.View entering={FadeInDown.delay(100).duration(400)} style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{t('profile.settings.title')}</Text>
      </Animated.View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>

        {/* Account Section */}
        <SectionHeader title={t('profile.settings.account')} delay={150} />
        <SettingCard icon="hexagon-slice-6" label={t('profile.settings.subscription')} value={t('profile.settings.freePlan')} color="#8B5CF6" onPress={() => router.push('/profile/subscription')} delay={200} />
        <SettingCard icon="refresh" label={t('profile.settings.restore')} onPress={() => router.push('/profile/restore-purchases')} delay={220} />
        <SettingCard icon="account-outline" label={t('profile.settings.profile')} color="#3B82F6" onPress={() => router.push('/profile/profile')} delay={240} />
        <SettingCard icon="whistle" label={t('profile.settings.becomeCoach')} value={t('profile.settings.becomeCoachDesc')} color={colors.primary} onPress={() => router.push('/coach-onboarding/intro')} delay={260} />
        <SettingCard icon="clock-outline" label={t('profile.settings.coachRequest')} value={t('profile.settings.coachRequestStatus')} onPress={() => router.push('/coach-onboarding/status')} delay={280} />
        <SettingCard icon="gift-outline" label={t('profile.settings.gift')} color="#F59E0B" onPress={() => router.push('/profile/gift')} delay={300} />
        <SettingCard icon="sync" label={t('profile.settings.sync')} color="#10B981" onPress={() => router.push('/profile/sync')} delay={320} />

        <View style={styles.divider} />

        {/* Integrations Section */}
        <SectionHeader title={t('profile.settings.integrations')} delay={350} />
        <SettingCard icon="run" label={t('profile.settings.strava')} value={stravaStatus} color="#FC4C02" onPress={toggleStrava} delay={400} />
        <SettingCard icon="chart-timeline-variant" label={t('profile.settings.testStrava')} value={t('profile.settings.monthActivities')} color="#FC4C02" onPress={() => router.push('/misc/strava-test')} delay={420} />
        <SettingCard icon="heart-pulse" label={t('profile.settings.healthConnect')} color="#EC4899" onPress={() => router.push('/profile/health-connect')} delay={440} />
        <SettingCard icon="heart-circle-outline" label={t('profile.settings.googleFit')} color="#4285F4" onPress={() => router.push('/profile/google-fit')} delay={460} />
        <SettingCard icon="hospital-box-outline" label={t('profile.settings.samsungHealth')} color="#4CAF50" onPress={() => router.push('/profile/samsung-health')} delay={480} />
        <SettingCard icon="import" label={t('profile.settings.import')} color="#8B5CF6" onPress={() => router.push('/profile/import-data')} delay={500} />
        <SettingCard icon="export" label={t('profile.settings.export')} color="#8B5CF6" onPress={() => router.push('/profile/export-data')} delay={520} />

        <View style={styles.divider} />

        {/* Preferences Section */}
        <SectionHeader title={t('profile.settings.preferences')} delay={550} />
        <SettingCard icon="weight-kilogram" label={t('profile.settings.units')} value={t('profile.settings.metricDesc')} color="#10B981" onPress={() => router.push('/profile/units')} delay={600} />
        <SettingCard icon="shield-alert-outline" label={t('profile.settings.privacy')} color="#EF4444" onPress={() => router.push('/profile/privacy')} delay={620} />
        <SettingCard icon="bell-outline" label={t('profile.settings.notifications')} color="#F59E0B" onPress={() => router.push('/profile/notifications')} delay={640} />
        <SettingCard icon="calendar-blank-outline" label={t('profile.settings.weekStart')} color="#3B82F6" onPress={() => router.push('/profile/week-start')} delay={660} />
        <SettingCard icon="dumbbell" label={t('profile.settings.workoutSettings')} color="#EC4899" onPress={() => router.push('/profile/workout-settings')} delay={680} />
        <SettingCard icon="chart-line" label={t('profile.settings.graphSettings')} color="#8B5CF6" onPress={() => router.push('/profile/graph-settings')} delay={700} />
        <SettingCard icon="palette-outline" label={t('profile.settings.theme')} color="#6366F1" onPress={() => router.push('/profile/theme')} delay={720} />
        <SettingCard icon="translate" label={t('languages.title')} value={t(`languages.${i18n.language}`)} color="#14B8A6" onPress={() => setLanguageModalVisible(true)} delay={740} />
        <SettingCard icon="flask-outline" label={t('profile.settings.beta')} color="#F97316" onPress={() => router.push('/profile/beta')} delay={760} />

        <View style={styles.divider} />

        {/* More Section */}
        <SectionHeader title={t('profile.settings.more')} delay={790} />
        <SettingCard icon="help-circle-outline" label={t('profile.settings.help')} color="#3B82F6" onPress={() => router.push('/profile/help')} delay={840} />
        <SettingCard icon="information-outline" label={t('profile.settings.about')} color="#8B5CF6" onPress={() => router.push('/profile/about')} delay={860} />
        <SettingCard icon="tag-outline" label={t('profile.settings.promo')} color="#F59E0B" onPress={() => router.push('/profile/promo')} delay={880} />
        <SettingCard icon="star-outline" label={t('profile.settings.rateUs')} color="#F59E0B" onPress={() => Linking.openURL('https://apps.apple.com/app/idYOUR_APP_ID')} delay={900} />
        <SettingCard icon="tshirt-crew-outline" label={t('profile.settings.merch')} color="#6366F1" onPress={() => Linking.openURL('https://shop.lyfta.app')} delay={920} />
        <SettingCard icon="reddit" label={t('profile.settings.reddit')} value={t('profile.settings.redditValue')} color="#FF4500" onPress={() => Linking.openURL('https://reddit.com/r/Lyfta_App')} delay={940} />
        <SettingCard icon="whatsapp" label={t('profile.settings.whatsapp')} value={t('profile.settings.whatsappValue')} color="#25D366" onPress={() => Linking.openURL('https://chat.whatsapp.com/lyfta')} delay={960} />
        <SettingCard icon="run" label={t('profile.settings.stravaClub')} value={t('profile.settings.stravaClubValue')} color="#FC4C02" onPress={() => Linking.openURL('https://www.strava.com/clubs/lyfta')} delay={980} />

        <View style={styles.divider} />

        {/* Destructive Actions */}
        <Animated.View entering={FadeInDown.delay(1000).duration(400)}>
          <TouchableOpacity style={styles.dangerCard} onPress={() => router.push('/profile/delete-account')}>
            <View style={[styles.iconBox, { backgroundColor: '#EF4444' + '15' }]}>
              <MaterialCommunityIcons name="trash-can-outline" size={22} color="#EF4444" />
            </View>
            <Text style={styles.dangerText}>{t('profile.settings.deleteAccount')}</Text>
            <Ionicons name="chevron-forward" size={18} color="#EF4444" />
          </TouchableOpacity>
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(1050).duration(400)}>
          <TouchableOpacity style={styles.dangerCard} onPress={() => {
            signOut();
            router.replace('/auth/welcome');
          }}>
            <View style={[styles.iconBox, { backgroundColor: '#EF4444' + '15' }]}>
              <MaterialCommunityIcons name="logout" size={22} color="#EF4444" />
            </View>
            <Text style={styles.dangerText}>{t('profile.settings.logOut')}</Text>
            <Ionicons name="chevron-forward" size={18} color="#EF4444" />
          </TouchableOpacity>
        </Animated.View>

        <Animated.Text entering={FadeInDown.delay(1100).duration(400)} style={styles.versionText}>1.559</Animated.Text>

      </ScrollView>

      {/* Language Picker Modal */}
      <Modal
        visible={isLanguageModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setLanguageModalVisible(false)}
      >
        <Pressable style={styles.modalOverlay} onPress={() => setLanguageModalVisible(false)}>
          <Pressable style={[styles.modalContent, { backgroundColor: colors.backgroundSecondary }]}>
            <Text style={[styles.modalTitle, { color: colors.text }]}>{t('languages.changeLanguage')}</Text>
            {LANGUAGES.map((lang) => {
              const isActive = i18n.language === lang.code;
              return (
                <TouchableOpacity
                  key={lang.code}
                  style={[styles.languageItem, isActive && { backgroundColor: colors.primary + '20' }]}
                  onPress={async () => {
                    await changeLanguage(lang.code);
                    setLanguageModalVisible(false);
                  }}
                >
                  <Text style={[styles.languageName, { color: colors.text }]}>{lang.name}</Text>
                  {isActive && (
                    <Ionicons name="checkmark-circle" size={22} color={colors.primary} />
                  )}
                </TouchableOpacity>
              );
            })}
          </Pressable>
        </Pressable>
      </Modal>

      <Animated.View entering={FadeInDown.delay(900).springify()}>
        <SafeAreaView edges={['bottom']} style={styles.bottomContainer}>
          <TouchableOpacity style={styles.upgradeButton} onPress={() => router.push('/profile/subscription')}>
            <Text style={styles.upgradeButtonText}>{t('profile.settings.upgrade')}</Text>
          </TouchableOpacity>
        </SafeAreaView>
      </Animated.View>
    </SafeAreaView>
  );
}

function makeStyles(colors: ReturnType<typeof useTheme>['colors']) {
  return StyleSheet.create({
    root: {
      flex: 1,
      backgroundColor: colors.background,
    },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 20,
      paddingVertical: 15,
    },
    backButton: {
      marginRight: 20,
      width: 40,
      height: 40,
      borderRadius: 12,
      backgroundColor: colors.backgroundSecondary,
      justifyContent: 'center',
      alignItems: 'center',
    },
    headerTitle: {
      color: colors.text,
      fontSize: 22,
      fontFamily: Fonts.bold,
    },
    scrollContent: {
      paddingBottom: 120,
    },
    sectionWrapper: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 20,
      marginTop: 24,
      marginBottom: 8,
    },
    sectionBadge: {
      width: 4,
      height: 20,
      borderRadius: 2,
      backgroundColor: colors.primary,
      marginRight: 10,
    },
    sectionHeader: {
      color: colors.text,
      fontSize: 16,
      fontFamily: Fonts.bold,
      textTransform: 'uppercase',
      letterSpacing: 0.5,
    },
    settingCard: {
      flexDirection: 'row',
      alignItems: 'center',
      marginHorizontal: 16,
      marginVertical: 4,
      paddingVertical: 14,
      paddingHorizontal: 16,
      borderRadius: 16,
      backgroundColor: colors.backgroundSecondary,
    },
    iconBox: {
      width: 42,
      height: 42,
      borderRadius: 12,
      justifyContent: 'center',
      alignItems: 'center',
      marginRight: 14,
    },
    settingText: {
      flex: 1,
    },
    settingLabel: {
      color: colors.text,
      fontSize: 15,
      fontFamily: Fonts.semiBold,
    },
    settingValue: {
      color: colors.textMuted,
      fontSize: 13,
      fontFamily: Fonts.regular,
      marginTop: 2,
    },
    divider: {
      height: 1,
      backgroundColor: colors.border,
      marginHorizontal: 20,
      marginVertical: 8,
    },
    dangerCard: {
      flexDirection: 'row',
      alignItems: 'center',
      marginHorizontal: 16,
      marginVertical: 4,
      paddingVertical: 14,
      paddingHorizontal: 16,
      borderRadius: 16,
      backgroundColor: colors.backgroundSecondary,
    },
    dangerText: {
      flex: 1,
      color: '#EF4444',
      fontSize: 15,
      fontFamily: Fonts.semiBold,
    },
    modalOverlay: {
      flex: 1,
      backgroundColor: 'rgba(0,0,0,0.5)',
      justifyContent: 'center',
      alignItems: 'center',
    },
    modalContent: {
      width: '80%',
      borderRadius: 24,
      padding: 24,
      gap: 8,
    },
    modalTitle: {
      fontSize: 18,
      fontFamily: Fonts.bold,
      marginBottom: 12,
    },
    languageItem: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingVertical: 14,
      paddingHorizontal: 16,
      borderRadius: 12,
    },
    languageName: {
      fontSize: 16,
      fontFamily: Fonts.regular,
    },
    versionText: {
      color: colors.textMuted,
      fontSize: 12,
      fontFamily: Fonts.regular,
      paddingHorizontal: 20,
      marginTop: 16,
      marginBottom: 30,
      textAlign: 'center',
    },
    bottomContainer: {
      position: 'absolute',
      bottom: 0,
      left: 0,
      right: 0,
      paddingHorizontal: 20,
      paddingBottom: Platform.OS === 'ios' ? 10 : 20,
      paddingTop: 10,
    },
    upgradeButton: {
      backgroundColor: colors.primary,
      paddingVertical: 16,
      borderRadius: 30,
      alignItems: 'center',
      shadowColor: colors.primary,
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: 0.3,
      shadowRadius: 12,
      elevation: 8,
    },
    upgradeButtonText: {
      color: '#FFFFFF',
      fontSize: 16,
      fontFamily: Fonts.bold,
    },
  });
}
