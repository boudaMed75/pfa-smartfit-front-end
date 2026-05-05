import React, { useState } from 'react';
import {
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Fonts } from '@/constants/theme';
import { useTheme, ThemeMode } from '@/context/theme';

const OPTIONS: { key: ThemeMode; label: string }[] = [
  { key: 'light', label: 'Light' },
  { key: 'dark', label: 'Dark' },
  { key: 'system', label: 'System Default' },
];

export default function ThemeScreen() {
  const router = useRouter();
  const { themeMode, setThemeMode, colors } = useTheme();
  const [selected, setSelected] = useState<ThemeMode>(themeMode);

  const handleSelect = (mode: ThemeMode) => {
    setSelected(mode);
    setThemeMode(mode);
    // Navigate back to the home tab
    router.replace('/(tabs)');
  };

  return (
    <SafeAreaView style={[styles.root, { backgroundColor: colors.background }]} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color={colors.text} />
        </TouchableOpacity>
      </View>

      <Text style={[styles.title, { color: colors.text }]}>App theme</Text>

      <View style={styles.optionsContainer}>
        {OPTIONS.map((option) => {
          const isSelected = selected === option.key;
          return (
            <TouchableOpacity
              key={option.key}
              style={styles.optionRow}
              onPress={() => handleSelect(option.key)}
              activeOpacity={0.7}
            >
              <Text style={[styles.optionLabel, { color: colors.text }]}>{option.label}</Text>
              {isSelected ? (
                <View style={styles.radioSelected}>
                  <Ionicons name="checkmark" size={16} color="#FFFFFF" />
                </View>
              ) : (
                <View style={[styles.radioUnselected, { borderColor: colors.textMuted }]} />
              )}
            </TouchableOpacity>
          );
        })}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 10,
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
  },
  title: {
    fontSize: 22,
    fontFamily: Fonts.bold,
    paddingHorizontal: 20,
    marginTop: 10,
    marginBottom: 25,
  },
  optionsContainer: {
    paddingHorizontal: 20,
  },
  optionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 18,
  },
  optionLabel: {
    fontSize: 16,
    fontFamily: Fonts.regular,
  },
  radioUnselected: {
    width: 26,
    height: 26,
    borderRadius: 13,
    borderWidth: 1.5,
    backgroundColor: 'transparent',
  },
  radioSelected: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: '#3DA9FC',
    justifyContent: 'center',
    alignItems: 'center',
  },
});
