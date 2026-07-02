import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Dimensions } from 'react-native';
import { Image } from 'expo-image';
import { Fonts } from '@/constants/theme';
import { useTheme } from '@/context/theme';
import { MaterialCommunityIcons } from '@expo/vector-icons';

const { width } = Dimensions.get('window');
const PHOTO_SIZE = (width - 60) / 2; // 2 columns

const PHOTOS = [
  { id: '1', date: 'May 30, 2026', weight: '75.5 kg', uri: 'https://images.unsplash.com/photo-1571019614242-c5c5dee9f50b?q=80&w=2000&auto=format&fit=crop' },
  { id: '2', date: 'Apr 30, 2026', weight: '76.2 kg', uri: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?q=80&w=2000&auto=format&fit=crop' },
];

export default function PhotosTab() {
  const { colors, resolvedTheme } = useTheme();
  const isDark = resolvedTheme === 'dark';

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      <TouchableOpacity style={[styles.addBtn, { borderColor: colors.primary, backgroundColor: colors.primary + '11' }]}>
        <MaterialCommunityIcons name="camera-plus" size={24} color={colors.primary} />
        <Text style={[styles.addText, { color: colors.primary }]}>Add Progress Photo</Text>
      </TouchableOpacity>
      
      <View style={styles.grid}>
        {PHOTOS.map((photo) => (
          <View key={photo.id} style={[styles.photoCard, { backgroundColor: colors.card, borderColor: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)' }]}>
            <Image source={{ uri: photo.uri }} style={styles.photo} contentFit="cover" />
            <View style={styles.photoInfo}>
              <Text style={[styles.photoDate, { color: colors.text }]}>{photo.date}</Text>
              <Text style={[styles.photoWeight, { color: colors.textMuted }]}>{photo.weight}</Text>
            </View>
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 20, paddingBottom: 60 },
  addBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', padding: 16, borderRadius: 16, borderWidth: 1, borderStyle: 'dashed', marginBottom: 24, gap: 8 },
  addText: { fontSize: 16, fontFamily: Fonts.bold },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 20, justifyContent: 'space-between' },
  photoCard: { width: PHOTO_SIZE, borderRadius: 16, overflow: 'hidden', borderWidth: 1 },
  photo: { width: '100%', height: PHOTO_SIZE * 1.2 },
  photoInfo: { padding: 12 },
  photoDate: { fontSize: 14, fontFamily: Fonts.semiBold, marginBottom: 4 },
  photoWeight: { fontSize: 12, fontFamily: Fonts.regular },
});
