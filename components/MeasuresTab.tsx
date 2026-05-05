import React from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { Image } from 'expo-image';
import { Fonts } from '@/constants/theme';
import { useTheme } from '@/context/theme';
import { useRouter } from 'expo-router';

// Mini curved line SVG-like view using absolute positioned views
function MiniTrendLine({ color = '#3DA9FC' }: { color?: string }) {
  return (
    <View style={miniStyles.container}>
      {/* Simulate an S-curve with a View trick */}
      <View style={[miniStyles.line, { backgroundColor: color }]} />
    </View>
  );
}

const miniStyles = StyleSheet.create({
  container: {
    width: 80,
    height: 30,
    justifyContent: 'flex-end',
    overflow: 'hidden',
  },
  line: {
    height: 2,
    width: '100%',
    borderRadius: 2,
  },
});

// Body part icon URLs — same SVGs used in muscle-exercises.tsx
const MEASURES = [
  { key: 'body_weight', label: 'Body weight', unit: 'kg',   muscleId: null,         icon: 'https://cdn-icons-png.flaticon.com/512/2936/2936886.png', value: null },
  { key: 'body_fat',    label: 'Body fat',    unit: '%',    muscleId: null,         icon: 'https://cdn-icons-png.flaticon.com/512/3209/3209067.png', value: null },
  { key: 'caloric',     label: 'Caloric intake', unit: 'kcal', muscleId: null,     icon: 'https://cdn-icons-png.flaticon.com/512/3449/3449709.png', value: null },
  { key: 'neck',        label: 'Neck',        unit: 'cm',   muscleId: 'neck',       icon: 'https://my.lyfta.app/icons/muscles/ic_chip_neck_b.svg', value: null },
  { key: 'shoulders',   label: 'Shoulders',   unit: 'cm',   muscleId: 'shoulders',  icon: 'https://my.lyfta.app/icons/muscles/ic_chip_shoulders_b.svg', value: '99cm', hasTrend: true },
  { key: 'chest',       label: 'Chest',       unit: 'cm',   muscleId: 'chest',      icon: 'https://my.lyfta.app/icons/muscles/ic_chip_chest_b.svg', value: '12cm', hasTrend: true },
  { key: 'left_bicep',  label: 'Left bicep',  unit: 'cm',   muscleId: 'biceps',     icon: 'https://my.lyfta.app/icons/muscles/chip_biceps_b.svg', value: null },
  { key: 'right_bicep', label: 'Right bicep', unit: 'cm',   muscleId: 'biceps',     icon: 'https://my.lyfta.app/icons/muscles/chip_biceps_b.svg', value: null },
  { key: 'left_forearm',  label: 'Left forearm',  unit: 'cm', muscleId: 'forearms', icon: 'https://my.lyfta.app/icons/muscles/ic_chip_forearms_b.svg', value: null },
  { key: 'right_forearm', label: 'Right forearm', unit: 'cm', muscleId: 'forearms', icon: 'https://my.lyfta.app/icons/muscles/ic_chip_forearms_b.svg', value: null },
  { key: 'waist',       label: 'Waist',       unit: 'cm',   muscleId: 'abs',        icon: 'https://my.lyfta.app/icons/muscles/chip_abs_b.svg', value: null },
  { key: 'hips',        label: 'Hips',        unit: 'cm',   muscleId: 'hips',       icon: 'https://my.lyfta.app/icons/muscles/ic_chip_hips_b.svg', value: null },
  { key: 'left_thigh',  label: 'Left thigh',  unit: 'cm',   muscleId: 'quadriceps', icon: 'https://my.lyfta.app/icons/muscles/chip_quadriceps_b.svg', value: null },
  { key: 'right_thigh', label: 'Right thigh', unit: 'cm',   muscleId: 'quadriceps', icon: 'https://my.lyfta.app/icons/muscles/chip_quadriceps_b.svg', value: null },
  { key: 'left_calf',   label: 'Left calf',   unit: 'cm',   muscleId: 'calves',     icon: 'https://my.lyfta.app/icons/muscles/ic_chip_calves_b.svg', value: null },
  { key: 'right_calf',  label: 'Right calf',  unit: 'cm',   muscleId: 'calves',     icon: 'https://my.lyfta.app/icons/muscles/ic_chip_calves_b.svg', value: null },
];

export default function MeasuresTab() {
  const { colors } = useTheme();
  const router = useRouter();

  const handlePress = (item: typeof MEASURES[0]) => {
    // Always go to measure-detail to track the measurement
    router.push({ pathname: '/measure-detail', params: { label: item.label, unit: item.unit } });
  };

  return (
    <ScrollView
      showsVerticalScrollIndicator={false}
      contentContainerStyle={[styles.scroll, { backgroundColor: colors.background }]}
    >
      {/* Measure Items */}
      {MEASURES.map((item, index) => (
        <TouchableOpacity
          key={item.key}
          style={[
            styles.row,
            { borderBottomColor: colors.sectionDivider },
            index === 0 && { borderTopWidth: 1, borderTopColor: colors.sectionDivider },
          ]}
          activeOpacity={0.7}
          onPress={() => handlePress(item)}
        >
          {/* Icon */}
          <View style={styles.iconWrapper}>
            <Image
              source={{ uri: item.icon }}
              style={styles.icon}
              contentFit="contain"
            />
          </View>

          {/* Label + value */}
          <View style={styles.textWrapper}>
            <Text style={[styles.label, { color: colors.text }]}>{item.label}</Text>
            {item.value && (
              <Text style={[styles.value, { color: colors.textMuted }]}>{item.value}</Text>
            )}
          </View>

          {/* Mini trend line if has data */}
          {item.hasTrend && (
            <MiniTrendLine color={colors.blue} />
          )}
        </TouchableOpacity>
      ))}

      {/* Custom Measurements */}
      <View style={[styles.customSection]}>
        <Text style={[styles.customTitle, { color: colors.text }]}>Custom Measurements</Text>
      </View>

      {/* Add New Button */}
      <View style={styles.addButtonWrapper}>
        <TouchableOpacity style={[styles.addButton, { backgroundColor: colors.blue }]}>
          <Text style={styles.addButtonText}>+ Add New</Text>
        </TouchableOpacity>
      </View>

      <View style={{ height: 40 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: {
    flexGrow: 1,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderBottomWidth: 1,
  },
  iconWrapper: {
    width: 48,
    height: 48,
    marginRight: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },
  icon: {
    width: 44,
    height: 44,
  },
  textWrapper: {
    flex: 1,
  },
  label: {
    fontSize: 16,
    fontFamily: Fonts.semiBold,
  },
  value: {
    fontSize: 13,
    fontFamily: Fonts.regular,
    marginTop: 2,
  },
  customSection: {
    paddingHorizontal: 20,
    paddingTop: 30,
    paddingBottom: 16,
  },
  customTitle: {
    fontSize: 20,
    fontFamily: Fonts.bold,
  },
  addButtonWrapper: {
    paddingHorizontal: 20,
  },
  addButton: {
    borderRadius: 30,
    paddingVertical: 16,
    alignItems: 'center',
  },
  addButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontFamily: Fonts.bold,
  },
});
