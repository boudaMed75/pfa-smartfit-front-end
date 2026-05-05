import { Tabs } from 'expo-router';
import React from 'react';
import { Platform, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Fonts } from '@/constants/theme';
import { useTheme } from '@/context/theme';
import { BottomTabBar } from '@react-navigation/bottom-tabs';
import { WorkoutBanner } from '@/components/WorkoutBanner';
import Animated, { FadeInDown } from 'react-native-reanimated';

export default function TabLayout() {
  const { colors } = useTheme();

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
          height: Platform.OS === 'ios' ? 85 : 65,
          paddingBottom: Platform.OS === 'ios' ? 25 : 10,
          paddingTop: 10,
          elevation: 0,
        },
        tabBarLabelStyle: styles.tabBarLabel,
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
          title: 'Home',
          tabBarIcon: ({ color }) => <Ionicons size={24} name="home-outline" color={color} />,
        }}
      />
      <Tabs.Screen
        name="explore"
        options={{
          title: 'Explore',
          tabBarIcon: ({ color }) => <Ionicons size={24} name="search-outline" color={color} />,
        }}
      />
      <Tabs.Screen
        name="workout"
        options={{
          title: 'Workout',
          tabBarIcon: ({ color }) => <Ionicons size={24} name="add-circle-outline" color={color} />,
        }}
      />
      <Tabs.Screen
        name="activity"
        options={{
          title: 'Progress',
          tabBarIcon: ({ color }) => <Ionicons size={24} name="trending-up-outline" color={color} />,
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: 'You',
          tabBarIcon: ({ color }) => <Ionicons size={24} name="person-outline" color={color} />,
        }}
      />
      <Tabs.Screen name="nutrition" options={{ href: null }} />
      <Tabs.Screen name="chat"      options={{ href: null }} />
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
