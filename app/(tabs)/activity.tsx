import React, { useState, useRef } from 'react';
import {
  StyleSheet,
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Animated,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '@/context/theme';
import { Fonts } from '@/constants/theme';
import { useTranslation } from 'react-i18next';
import MeasuresTab from '@/components/MeasuresTab';
import { ActivityHeader } from '@/components/activity/ActivityHeader';
import { ActivityOverview } from '@/components/activity/ActivityOverview';
import ExercisesTab from '@/components/activity/ExercisesTab';
import PhotosTab from '@/components/activity/PhotosTab';
import NutritionTab from '@/components/activity/NutritionTab';

const TABS = ['Overview', 'Exercises', 'Nutrition', 'Measures', 'Photos'];

export default function ActivityScreen() {
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState('Overview');
  const { colors, resolvedTheme } = useTheme();
  const isDark = resolvedTheme === 'dark';

  const indicatorAnim = useRef(new Animated.Value(0)).current;
  const tabWidths = useRef<{ [key: string]: { x: number; width: number } }>({}).current;

  const handleTabPress = (tab: string) => {
    setActiveTab(tab);
    if (tabWidths[tab]) {
      Animated.spring(indicatorAnim, {
        toValue: tabWidths[tab].x,
        useNativeDriver: true,
        tension: 100,
        friction: 12,
      }).start();
    }
  };

  return (
    <SafeAreaView style={[styles.root, { backgroundColor: colors.background }]} edges={['top']}>

      {/* Header */}
      <ActivityHeader />

      {/* Tabs */}
      <View style={[styles.tabsContainer, { borderBottomColor: colors.sectionDivider }]}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.tabsScroll}
        >
          {TABS.map((tab) => {
            const isActive = activeTab === tab;
            return (
              <TouchableOpacity
                key={tab}
                style={styles.tabButton}
                onPress={() => handleTabPress(tab)}
                onLayout={(e) => {
                  const { x, width } = e.nativeEvent.layout;
                  tabWidths[tab] = { x, width };
                }}
                activeOpacity={0.7}
              >
                <Text
                  style={[
                    styles.tabText,
                    { color: isActive ? colors.text : colors.textMuted },
                    isActive && styles.tabTextActive,
                  ]}
                >
                  {t(`tabs.activity.${tab.toLowerCase()}`)}
                </Text>
                {isActive && (
                  <View style={[styles.tabIndicator, { backgroundColor: colors.primary }]} />
                )}
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {/* Tab Content */}
      {activeTab === 'Measures' ? (
        <MeasuresTab />
      ) : activeTab === 'Overview' ? (
        <ActivityOverview />
      ) : activeTab === 'Exercises' ? (
        <ExercisesTab />
      ) : activeTab === 'Nutrition' ? (
        <NutritionTab />
      ) : activeTab === 'Photos' ? (
        <PhotosTab />
      ) : null}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  tabsContainer: {
    borderBottomWidth: 1,
  },
  tabsScroll: {
    paddingHorizontal: 20,
    gap: 24,
  },
  tabButton: {
    paddingVertical: 14,
    position: 'relative',
    alignItems: 'center',
  },
  tabText: {
    fontSize: 15,
    fontFamily: Fonts.regular,
  },
  tabTextActive: {
    fontFamily: Fonts.bold,
  },
  tabIndicator: {
    position: 'absolute',
    bottom: -1,
    left: 0,
    right: 0,
    height: 3,
    borderRadius: 3,
  },
  placeholderTab: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 14,
    paddingHorizontal: 40,
  },
  placeholderIcon: {
    width: 72,
    height: 72,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  placeholderEmoji: {
    fontSize: 32,
  },
  placeholderTitle: {
    fontSize: 20,
    fontFamily: Fonts.bold,
  },
  placeholderText: {
    fontSize: 14,
    fontFamily: Fonts.regular,
    textAlign: 'center',
    lineHeight: 22,
  },
});
