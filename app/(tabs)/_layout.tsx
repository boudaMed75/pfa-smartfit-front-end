import { Tabs } from 'expo-router';
import React from 'react';
import { Platform, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Fonts } from '@/constants/theme';
import { useTheme } from '@/context/theme';
import { BottomTabBar } from '@react-navigation/bottom-tabs';
import { WorkoutBanner } from '@/components/WorkoutBanner';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';

export default function TabLayout() {
  const { t, i18n } = useTranslation();
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const bottomPadding = insets.bottom > 0 ? insets.bottom : (Platform.OS === 'ios' ? 25 : 10);
  const isRTL = i18n.dir() === 'rtl';

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.tabBarInactive,
        headerShown: false,
        tabBarStyle: {
          backgroundColor: colors.tabBar,
          borderTopColor: colors.tabBarBorder,
          borderTopWidth: 1,
          height: 60 + bottomPadding,
          paddingBottom: bottomPadding,
          paddingTop: 10,
          elevation: 0,
          direction: isRTL ? 'rtl' : 'ltr',
        },
        tabBarLabelStyle: styles.tabBarLabel,
        tabBarItemStyle: {
          direction: isRTL ? 'rtl' : 'ltr',
        },
      }}
      tabBar={(props) => (
        <Animated.View entering={FadeInDown.delay(100).duration(400)} style={styles.tabBarContainer}>
          <WorkoutBanner />
          <BottomTabBar {...props} />
        </Animated.View>
      )}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: t('tabs.home'),
          tabBarIcon: ({ color }) => <Ionicons size={24} name="home-outline" color={color} />,
        }}
      />
      <Tabs.Screen
        name="explore"
        options={{
          title: t('tabs.exploreTitle'),
          tabBarIcon: ({ color }) => <Ionicons size={24} name="search-outline" color={color} />,
        }}
      />
      <Tabs.Screen
        name="workout"
        options={{
          title: t('tabs.workoutTitle'),
          tabBarIcon: ({ color }) => <Ionicons size={24} name="add-circle-outline" color={color} />,
        }}
      />
      <Tabs.Screen
        name="activity"
        options={{
          title: t('tabs.progress'),
          tabBarIcon: ({ color }) => <Ionicons size={24} name="trending-up-outline" color={color} />,
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: t('tabs.you'),
          tabBarIcon: ({ color }) => <Ionicons size={24} name="person-outline" color={color} />,
        }}
      />
      <Tabs.Screen name="nutrition" options={{ href: null }} />
      <Tabs.Screen name="chat"      options={{ href: null, tabBarStyle: { display: 'none' } }} />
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
