import React from 'react';
import { 
  StyleSheet, 
  View, 
  Text, 
  ScrollView, 
  TouchableOpacity,
  Platform
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useAuth } from '@/context/auth';
import { Fonts } from '@/constants/theme';
import { useTheme } from '@/context/theme';
import Animated, { FadeInDown } from 'react-native-reanimated';

export default function SettingsScreen() {
  const router = useRouter();
  const { signOut } = useAuth();
  const { colors } = useTheme();
  const styles = makeStyles(colors);

  const renderSectionHeader = (title: string, delay: number) => (
    <Animated.Text entering={FadeInDown.delay(delay).duration(400)} style={styles.sectionHeader}>{title}</Animated.Text>
  );

  const renderItem = (
    iconName: any, 
    title: string, 
    subtitle?: string, 
    iconColor: string = colors.text,
    onPress?: () => void,
    delay: number = 0
  ) => (
    <Animated.View entering={FadeInDown.delay(delay).duration(400)}>
      <TouchableOpacity style={styles.itemContainer} onPress={onPress}>
        <View style={styles.iconContainer}>
          {iconName ? <MaterialCommunityIcons name={iconName} size={24} color={iconColor} /> : null}
        </View>
        <View style={styles.textContainer}>
          <Text style={styles.itemTitle}>{title}</Text>
          {subtitle && <Text style={styles.itemSubtitle}>{subtitle}</Text>}
        </View>
      </TouchableOpacity>
    </Animated.View>
  );

  return (
    <SafeAreaView style={styles.root} edges={['top']}>
      {/* Header */}
      <Animated.View entering={FadeInDown.delay(100).duration(400)} style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Settings</Text>
      </Animated.View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        
        {/* Account Section */}
        {renderSectionHeader('Account', 150)}
        {renderItem('hexagon-outline', 'Your Lyfta Subscription', 'Free', colors.text, undefined, 200)}
        {renderItem('refresh', 'Restore Purchases', undefined, colors.text, undefined, 200)}
        {renderItem('account-outline', 'Profile', undefined, colors.text, undefined, 200)}
        {renderItem('gift-outline', 'Gift a friend 14 days of Premium', undefined, '#F1C40F', undefined, 200)}
        {renderItem('sync', 'Synchronize Workout Data', undefined, colors.text, undefined, 200)}

        <Animated.View entering={FadeInDown.delay(250).duration(400)} style={styles.divider} />

        {/* Integrations Section */}
        {renderSectionHeader('Integrations', 300)}
        {renderItem('run', 'Strava', 'Not Connected', '#FC4C02', undefined, 350)}
        {renderItem('heart-pulse', 'Health Connect', 'Not Connected', '#2196F3', undefined, 350)}
        {renderItem('heart-circle-outline', 'Google Fit', 'Learn more', '#4285F4', undefined, 350)}
        {renderItem('hospital-box-outline', 'Samsung Health', 'Learn more', '#4CAF50', undefined, 350)}
        {renderItem('import', 'Import Data', undefined, colors.text, undefined, 350)}
        {renderItem('export', 'Export Data', undefined, colors.text, undefined, 350)}

        <Animated.View entering={FadeInDown.delay(400).duration(400)} style={styles.divider} />

        {/* Preferences Section */}
        {renderSectionHeader('Preferences', 450)}
        {renderItem('weight-kilogram', 'Units', 'kg/km/cm', colors.text, undefined, 500)}
        {renderItem('shield-alert-outline', 'Privacy Controls', undefined, colors.text, undefined, 500)}
        {renderItem('bell-outline', 'Push Notifications', undefined, colors.text, undefined, 500)}
        {renderItem('calendar-blank-outline', 'First Day of Week', undefined, colors.text, undefined, 500)}
        {renderItem('dumbbell', 'Workout Settings', undefined, colors.text, undefined, 500)}
        {renderItem('chart-line', 'Graph Settings', undefined, colors.text, undefined, 500)}
        {renderItem('palette-outline', 'Theme', undefined, colors.text, () => router.push('/theme'), 500)}
        {renderItem('translate', 'Language', undefined, colors.text, undefined, 500)}
        {renderItem('flask-outline', 'Beta Features', undefined, colors.text, undefined, 500)}

        <Animated.View entering={FadeInDown.delay(550).duration(400)} style={styles.divider} />

        {/* More Section */}
        {renderSectionHeader('More', 600)}
        {renderItem('help-circle-outline', 'Get Help', undefined, colors.text, undefined, 650)}
        {renderItem('information-outline', 'About', undefined, colors.text, undefined, 650)}
        {renderItem('tag-outline', 'Promo Code', undefined, colors.text, undefined, 650)}
        {renderItem('star-outline', 'Rate Us', undefined, colors.text, undefined, 650)}
        {renderItem('tshirt-crew-outline', 'Merch', undefined, colors.text, undefined, 650)}
        {renderItem('reddit', 'Reddit', 'r/Lyfta_App', '#FF4500', undefined, 650)}
        {renderItem('whatsapp', 'WhatsApp', 'The Lyfta Hub', '#25D366', undefined, 650)}
        {renderItem('run', 'Strava', 'Lyfta Lifting Club', '#FC4C02', undefined, 650)}

        <Animated.View entering={FadeInDown.delay(700).duration(400)} style={styles.divider} />

        {/* Destructive Actions */}
        <Animated.View entering={FadeInDown.delay(750).duration(400)}>
          <TouchableOpacity style={styles.textActionContainer}>
            <Text style={styles.textAction}>Delete Your Account</Text>
          </TouchableOpacity>
        </Animated.View>
        
        <Animated.View entering={FadeInDown.delay(800).duration(400)}>
          <TouchableOpacity style={styles.textActionContainer} onPress={() => {
            signOut();
            router.replace('/welcome');
          }}>
            <Text style={styles.textAction}>Log Out</Text>
          </TouchableOpacity>
        </Animated.View>

        <Animated.Text entering={FadeInDown.delay(850).duration(400)} style={styles.versionText}>1.559</Animated.Text>

      </ScrollView>

      {/* Floating Bottom Button */}
      <Animated.View entering={FadeInDown.delay(900).springify()}>
        <SafeAreaView edges={['bottom']} style={styles.bottomContainer}>
          <TouchableOpacity style={styles.upgradeButton}>
            <Text style={styles.upgradeButtonText}>Upgrade to Premium</Text>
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
    },
    headerTitle: {
      color: colors.text,
      fontSize: 20,
      fontFamily: Fonts.bold,
    },
    scrollContent: {
      paddingBottom: 100, // Space for floating button
    },
    sectionHeader: {
      color: colors.text,
      fontSize: 18,
      fontFamily: Fonts.bold,
      paddingHorizontal: 20,
      marginTop: 20,
      marginBottom: 10,
    },
    itemContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: 15,
      paddingHorizontal: 20,
    },
    iconContainer: {
      width: 30,
      alignItems: 'flex-start',
      marginRight: 15,
    },
    textContainer: {
      flex: 1,
    },
    itemTitle: {
      color: colors.text,
      fontSize: 16,
      fontFamily: Fonts.regular,
    },
    itemSubtitle: {
      color: colors.textMuted,
      fontSize: 13,
      fontFamily: Fonts.regular,
      marginTop: 2,
    },
    divider: {
      height: 1,
      backgroundColor: colors.border,
      marginHorizontal: 20,
      marginVertical: 10,
    },
    textActionContainer: {
      paddingVertical: 15,
      paddingHorizontal: 20,
    },
    textAction: {
      color: colors.text,
      fontSize: 16,
      fontFamily: Fonts.regular,
    },
    versionText: {
      color: colors.textMuted,
      fontSize: 12,
      fontFamily: Fonts.regular,
      paddingHorizontal: 20,
      marginTop: 10,
      marginBottom: 30,
    },
    bottomContainer: {
      position: 'absolute',
      bottom: 0,
      left: 0,
      right: 0,
      paddingHorizontal: 20,
      paddingBottom: Platform.OS === 'ios' ? 10 : 20,
      paddingTop: 10,
      backgroundColor: colors.backgroundSecondary,
      borderTopWidth: 1,
      borderTopColor: colors.border,
    },
    upgradeButton: {
      backgroundColor: colors.primary,
      paddingVertical: 15,
      borderRadius: 30,
      alignItems: 'center',
    },
    upgradeButtonText: {
      color: colors.background,
      fontSize: 16,
      fontFamily: Fonts.bold,
    },
  });
}
