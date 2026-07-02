import React, { useState } from 'react';
import { StyleSheet, View, Text, TouchableOpacity, ScrollView, Switch, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Fonts } from '@/constants/theme';
import { useTheme } from '@/context/theme';
import { useTranslation } from 'react-i18next';
import Animated, { FadeInDown, FadeInUp } from 'react-native-reanimated';

const TOGGLES = [
  { icon: 'dumbbell', labelKey: 'notifWorkout', subLabelDefault: 'Updates on your daily workouts and plans', color: '#00FF88' },
  { icon: 'message-text-outline', labelKey: 'notifMessages', subLabelDefault: 'Direct messages from coach and friends', color: '#3B82F6' },
  { icon: 'account-group-outline', labelKey: 'notifSocial', subLabelDefault: 'Alerts when someone interacts with you', color: '#8B5CF6' },
  { icon: 'bullhorn-outline', labelKey: 'notifPromos', subLabelDefault: 'Exclusive offers, discounts, and news', color: '#F59E0B' },
  { icon: 'calendar-check-outline', labelKey: 'notifSessions', subLabelDefault: 'Reminders for your upcoming sessions', color: '#EC4899' },
];

export default function NotificationsScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const { colors } = useTheme();
  const styles = makeStyles(colors);
  
  const [masterSwitch, setMasterSwitch] = useState(true);
  const [settings, setSettings] = useState(TOGGLES.map(() => true));

  const toggleMaster = () => {
    const nextState = !masterSwitch;
    setMasterSwitch(nextState);
    setSettings(TOGGLES.map(() => nextState));
  };

  const toggle = (index: number) => {
    const next = [...settings];
    next[index] = !next[index];
    setSettings(next);
    
    // Auto-update master switch if all are on/off
    if (next.every(val => val === true)) setMasterSwitch(true);
    if (next.every(val => val === false)) setMasterSwitch(false);
  };

  return (
    <SafeAreaView style={styles.root} edges={['top']}>
      {/* Header */}
      <Animated.View entering={FadeInDown.delay(50).duration(400)} style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{t('profile.settings.notifications', { defaultValue: 'Notifications' })}</Text>
      </Animated.View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        
        <Animated.View entering={FadeInUp.delay(100).duration(400)}>
          <Text style={styles.sectionDescription}>
            Choose what you want to be notified about. You can always change this later.
          </Text>
        </Animated.View>

        {/* Master Toggle */}
        <Animated.View entering={FadeInUp.delay(150).duration(400)}>
          <View style={[styles.masterCard, { backgroundColor: colors.primary + '15', borderColor: colors.primary + '30' }]}>
            <View style={styles.masterIconBox}>
              <Ionicons name="notifications" size={24} color={colors.primary} />
            </View>
            <View style={styles.masterTextContainer}>
              <Text style={styles.masterLabel}>Allow Push Notifications</Text>
              <Text style={styles.masterSubLabel}>Turn on or off all notifications</Text>
            </View>
            <Switch
              value={masterSwitch}
              onValueChange={toggleMaster}
              trackColor={{ false: colors.border, true: colors.primary + '80' }}
              thumbColor={masterSwitch ? colors.primary : colors.textMuted}
            />
          </View>
        </Animated.View>

        <View style={styles.divider} />

        {/* Individual Toggles */}
        <View style={styles.listContainer}>
          {TOGGLES.map((item, index) => (
            <Animated.View key={item.labelKey} entering={FadeInUp.delay(200 + index * 50).duration(400)}>
              <TouchableOpacity 
                activeOpacity={0.8} 
                style={[styles.card, { backgroundColor: colors.backgroundSecondary, opacity: masterSwitch ? 1 : 0.6 }]}
                onPress={() => masterSwitch && toggle(index)}
                disabled={!masterSwitch}
              >
                <View style={[styles.iconBox, { backgroundColor: item.color + '15' }]}>
                  <MaterialCommunityIcons name={item.icon as any} size={22} color={item.color} />
                </View>
                
                <View style={styles.textContainer}>
                  <Text style={[styles.label, { color: colors.text }]}>
                    {t(`profile.settings.${item.labelKey}`, { defaultValue: item.labelKey.replace('notif', '') })}
                  </Text>
                  <Text style={[styles.subLabel, { color: colors.textMuted }]} numberOfLines={2}>
                    {t(`profile.settings.${item.labelKey}Sub`, { defaultValue: item.subLabelDefault })}
                  </Text>
                </View>

                <Switch
                  value={settings[index]}
                  onValueChange={() => toggle(index)}
                  disabled={!masterSwitch}
                  trackColor={{ false: colors.border, true: item.color + '60' }}
                  thumbColor={settings[index] ? item.color : colors.textMuted}
                  style={Platform.OS === 'ios' ? { transform: [{ scaleX: 0.8 }, { scaleY: 0.8 }] } : {}}
                />
              </TouchableOpacity>
            </Animated.View>
          ))}
        </View>

      </ScrollView>
    </SafeAreaView>
  );
}

const makeStyles = (colors: any) => StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  header: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    paddingHorizontal: 20, 
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: colors.border + '50',
  },
  backButton: { 
    marginRight: 16, 
    width: 40, 
    height: 40, 
    borderRadius: 20, 
    backgroundColor: colors.backgroundSecondary, 
    justifyContent: 'center', 
    alignItems: 'center' 
  },
  headerTitle: { color: colors.text, fontSize: 20, fontFamily: Fonts.bold },
  content: { padding: 20, paddingBottom: 40 },
  sectionDescription: {
    color: colors.textMuted,
    fontFamily: Fonts.regular,
    fontSize: 14,
    marginBottom: 20,
    lineHeight: 20,
  },
  masterCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    marginBottom: 24,
  },
  masterIconBox: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: colors.background,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 14,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  masterTextContainer: {
    flex: 1,
  },
  masterLabel: {
    color: colors.text,
    fontFamily: Fonts.bold,
    fontSize: 16,
    marginBottom: 4,
  },
  masterSubLabel: {
    color: colors.textMuted,
    fontFamily: Fonts.regular,
    fontSize: 12,
  },
  divider: {
    height: 1,
    backgroundColor: colors.border + '60',
    marginBottom: 24,
  },
  listContainer: {
    gap: 12,
  },
  card: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    padding: 16, 
    borderRadius: 16,
  },
  iconBox: { 
    width: 44, 
    height: 44, 
    borderRadius: 12, 
    justifyContent: 'center', 
    alignItems: 'center',
    marginRight: 14,
  },
  textContainer: {
    flex: 1,
    paddingRight: 10,
  },
  label: { 
    fontSize: 15, 
    fontFamily: Fonts.semiBold,
    marginBottom: 4,
  },
  subLabel: {
    fontSize: 12,
    fontFamily: Fonts.regular,
    lineHeight: 16,
  },
});

