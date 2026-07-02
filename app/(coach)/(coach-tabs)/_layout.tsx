import { Tabs } from 'expo-router';
import React from 'react';
import { Platform, StyleSheet } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useTheme } from '@/context/theme';
import { Fonts } from '@/constants/theme';
import { BottomTabBar } from '@react-navigation/bottom-tabs';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';

export default function CoachTabLayout() {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const { t } = useTranslation();
  const bottomPadding = insets.bottom > 0 ? insets.bottom : (Platform.OS === 'ios' ? 25 : 10);

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.tabBarInactive || colors.textMuted,
        headerShown: false,
        tabBarStyle: {
          backgroundColor: colors.tabBar,
          borderTopColor: colors.tabBarBorder,
          borderTopWidth: 1,
          height: 60 + bottomPadding,
          paddingBottom: bottomPadding,
          paddingTop: 10,
          elevation: 0,
        },
        tabBarLabelStyle: styles.tabBarLabel,
      }}
      tabBar={(props) => (
        <Animated.View entering={FadeInDown.delay(100).duration(400)} style={styles.tabBarContainer}>
          <BottomTabBar {...props} />
        </Animated.View>
      )}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: t('coach.tabs.home'),
          tabBarIcon: ({ color }) => <MaterialCommunityIcons size={24} name="view-dashboard" color={color} />,
        }}
      />
      <Tabs.Screen
        name="clients"
        options={{
          title: t('coach.tabs.clients'),
          tabBarIcon: ({ color }) => <MaterialCommunityIcons size={24} name="account-group" color={color} />,
        }}
      />
      <Tabs.Screen
        name="feedback"
        options={{
          title: t('coach.tabs.feedback'),
          tabBarIcon: ({ color }) => <MaterialCommunityIcons size={24} name="message-text" color={color} />,
        }}
      />
      <Tabs.Screen
        name="programs"
        options={{
          title: t('coach.tabs.programs'),
          tabBarIcon: ({ color }) => <MaterialCommunityIcons size={24} name="dumbbell" color={color} />,
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  tabBarContainer: {
    backgroundColor: 'transparent',
  },
  tabBarLabel: {
    fontFamily: Fonts.regular,
    fontSize: 11,
    marginTop: 4,
  },
});
