import React from 'react';
import { StyleSheet, View, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '@/context/theme';

// Sub-components
import { HomeHeader } from '@/components/home/HomeHeader';
import { WeeklySummary } from '@/components/home/WeeklySummary';
import { FriendsSection } from '@/components/home/FriendsSection';
import { MyActivitiesSection } from '@/components/home/MyActivitiesSection';
import { FloatingWorkoutButton } from '@/components/home/FloatingWorkoutButton';

export default function HomeDashboard() {
  const { colors } = useTheme();
  const styles = makeStyles(colors);

  return (
    <SafeAreaView style={styles.root} edges={['top']}>
      <HomeHeader />

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        <WeeklySummary />

        <View style={styles.sectionDivider} />

        <FriendsSection />

        <View style={styles.sectionDivider} />

        <MyActivitiesSection />
      </ScrollView>

      <FloatingWorkoutButton />
    </SafeAreaView>
  );
}

const makeStyles = (colors: any) => StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollContent: {
    paddingBottom: 100,
  },
  sectionDivider: {
    height: 1,
    backgroundColor: colors.sectionDivider,
    marginVertical: 25,
  },
});
