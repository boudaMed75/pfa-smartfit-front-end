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
import { useTranslation } from 'react-i18next';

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

const MEASURES: { key: string; labelKey: string; unit: string; muscleId: string | null; icon: string; value: string | null; hasTrend?: boolean }[] = [
  { key: 'body_weight', labelKey: 'tabs.activity.measuresList.bodyWeight', unit: 'kg',   muscleId: null,         icon: 'https://cdn-icons-png.flaticon.com/512/2936/2936886.png', value: '75.5kg', hasTrend: true },
  { key: 'body_fat',    labelKey: 'tabs.activity.measuresList.bodyFat',    unit: '%',    muscleId: null,         icon: 'https://cdn-icons-png.flaticon.com/512/3209/3209067.png', value: '14.2%', hasTrend: true },
  { key: 'caloric',     labelKey: 'tabs.activity.measuresList.caloricIntake', unit: 'kcal', muscleId: null,     icon: 'https://cdn-icons-png.flaticon.com/512/3449/3449709.png', value: '2500 kcal', hasTrend: true },
  { key: 'neck',        labelKey: 'tabs.activity.measuresList.neck',        unit: 'cm',   muscleId: 'neck',       icon: 'https://my.lyfta.app/icons/muscles/ic_chip_neck_b.svg', value: '40cm' },
  { key: 'shoulders',   labelKey: 'tabs.activity.measuresList.shoulders',   unit: 'cm',   muscleId: 'shoulders',  icon: 'https://my.lyfta.app/icons/muscles/ic_chip_shoulders_b.svg', value: '115cm', hasTrend: true },
  { key: 'chest',       labelKey: 'tabs.activity.measuresList.chest',       unit: 'cm',   muscleId: 'chest',      icon: 'https://my.lyfta.app/icons/muscles/ic_chip_chest_b.svg', value: '102cm', hasTrend: true },
  { key: 'left_bicep',  labelKey: 'tabs.activity.measuresList.leftBicep',  unit: 'cm',   muscleId: 'biceps',     icon: 'https://my.lyfta.app/icons/muscles/chip_biceps_b.svg', value: '38cm', hasTrend: true },
  { key: 'right_bicep', labelKey: 'tabs.activity.measuresList.rightBicep', unit: 'cm',   muscleId: 'biceps',     icon: 'https://my.lyfta.app/icons/muscles/chip_biceps_b.svg', value: '38.5cm', hasTrend: true },
  { key: 'left_forearm',  labelKey: 'tabs.activity.measuresList.leftForearm',  unit: 'cm', muscleId: 'forearms', icon: 'https://my.lyfta.app/icons/muscles/ic_chip_forearms_b.svg', value: '30cm' },
  { key: 'right_forearm', labelKey: 'tabs.activity.measuresList.rightForearm', unit: 'cm', muscleId: 'forearms', icon: 'https://my.lyfta.app/icons/muscles/ic_chip_forearms_b.svg', value: '30.5cm' },
  { key: 'waist',       labelKey: 'tabs.activity.measuresList.waist',       unit: 'cm',   muscleId: 'abs',        icon: 'https://my.lyfta.app/icons/muscles/chip_abs_b.svg', value: '82cm', hasTrend: true },
  { key: 'hips',        labelKey: 'tabs.activity.measuresList.hips',        unit: 'cm',   muscleId: 'hips',       icon: 'https://my.lyfta.app/icons/muscles/ic_chip_hips_b.svg', value: '98cm' },
  { key: 'left_thigh',  labelKey: 'tabs.activity.measuresList.leftThigh',  unit: 'cm',   muscleId: 'quadriceps', icon: 'https://my.lyfta.app/icons/muscles/chip_quadriceps_b.svg', value: '60cm', hasTrend: true },
  { key: 'right_thigh', labelKey: 'tabs.activity.measuresList.rightThigh', unit: 'cm',   muscleId: 'quadriceps', icon: 'https://my.lyfta.app/icons/muscles/chip_quadriceps_b.svg', value: '61cm', hasTrend: true },
  { key: 'left_calf',   labelKey: 'tabs.activity.measuresList.leftCalf',   unit: 'cm',   muscleId: 'calves',     icon: 'https://my.lyfta.app/icons/muscles/ic_chip_calves_b.svg', value: '39cm' },
  { key: 'right_calf',  labelKey: 'tabs.activity.measuresList.rightCalf',  unit: 'cm',   muscleId: 'calves',     icon: 'https://my.lyfta.app/icons/muscles/ic_chip_calves_b.svg', value: '39.5cm' },
];

export default function MeasuresTab() {
  const { colors } = useTheme();
  const { t } = useTranslation();
  const router = useRouter();

  const handlePress = (item: typeof MEASURES[0]) => {
    // Always go to measure-detail to track the measurement
    router.push({ pathname: '/tracking/measure-detail', params: { label: t(item.labelKey), unit: item.unit } });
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
            <Text style={[styles.label, { color: colors.text }]}>{t(item.labelKey)}</Text>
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
        <Text style={[styles.customTitle, { color: colors.text }]}>{t('tabs.activity.measuresList.customMeasurements', 'Custom Measurements')}</Text>
      </View>

      {/* Add New Button */}
      <View style={styles.addButtonWrapper}>
        <TouchableOpacity style={[styles.addButton, { backgroundColor: colors.blue }]}>
          <Text style={styles.addButtonText}>{t('tabs.activity.measuresList.addNew', 'Add New')}</Text>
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
