import React, { useState } from 'react';
import { 
  StyleSheet, 
  View, 
  Text, 
  ScrollView, 
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '@/context/theme';
import { Fonts } from '@/constants/theme';
import MeasuresTab from '@/components/MeasuresTab';
import { ActivityHeader } from '@/components/activity/ActivityHeader';
import { ActivityOverview } from '@/components/activity/ActivityOverview';

const TABS = ['Overview', 'Exercises', 'Measures', 'Photos'];

export default function ActivityScreen() {
  const [activeTab, setActiveTab] = useState('Overview');
  const { colors } = useTheme();

  return (
    <SafeAreaView style={[styles.root, { backgroundColor: colors.background }]} edges={['top']}>
      
      {/* Header */}
      <ActivityHeader />

      {/* Tabs */}
      <View style={[styles.tabsContainer, { borderBottomColor: colors.sectionDivider }]}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.tabsScroll}>
          {TABS.map((tab) => {
            const isActive = activeTab === tab;
            return (
              <TouchableOpacity 
                key={tab} 
                style={styles.tabButton}
                onPress={() => setActiveTab(tab)}
              >
                <Text style={[styles.tabText, { color: isActive ? colors.text : colors.textMuted }, isActive && styles.tabTextActive]}>
                  {tab}
                </Text>
                {isActive && <View style={[styles.tabIndicator, { backgroundColor: colors.text }]} />}
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {activeTab === 'Measures' ? (
        <MeasuresTab />
      ) : activeTab === 'Overview' ? (
        <ActivityOverview />
      ) : (
        <View style={styles.placeholderTab}>
          <Text style={[styles.placeholderText, { color: colors.textMuted }]}>
            {activeTab} content coming soon
          </Text>
        </View>
      )}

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
    gap: 25,
  },
  tabButton: {
    paddingVertical: 15,
    position: 'relative',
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
  },
  placeholderText: {
    fontSize: 16,
    fontFamily: Fonts.regular,
  },
});
