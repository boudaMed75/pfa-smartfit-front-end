import React from 'react';
import { View, Text, SafeAreaView, TouchableOpacity, ScrollView, StyleSheet } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useTheme } from '@/context/theme';
import { Fonts } from '@/constants/theme';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import Animated, { FadeInDown } from 'react-native-reanimated';

const mockHistory = [
  { id: '1', date: 'Aujourd\'hui', name: 'Haut du Corps - Force', duration: '1h 15m', volume: '12.5t', status: 'Terminé', icon: 'barbell-outline' },
  { id: '2', date: 'Hier', name: 'Bas du Corps - Hypertrophie', duration: '1h 05m', volume: '14.2t', status: 'Terminé', icon: 'body-outline' },
  { id: '3', date: 'Il y a 3 jours', name: 'Cardio & Abs', duration: '45m', volume: '-', status: 'Terminé', icon: 'bicycle-outline' },
  { id: '4', date: 'Il y a 5 jours', name: 'Haut du Corps - Volume', duration: '1h 10m', volume: '10.8t', status: 'Incomplet', icon: 'barbell-outline' },
  { id: '5', date: 'La semaine dernière', name: 'Séance de Récupération', duration: '30m', volume: '-', status: 'Terminé', icon: 'water-outline' },
];

export default function ClientHistoryScreen() {
  const router = useRouter();
  const { colors } = useTheme();

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', padding: 20, paddingTop: 10 }}>
        <TouchableOpacity onPress={() => router.back()} style={{ marginRight: 15 }}>
          <Ionicons name="chevron-back" size={28} color={colors.text} />
        </TouchableOpacity>
        <Text style={{ fontSize: 20, fontFamily: Fonts.bold, color: colors.text }}>Historique des séances</Text>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ padding: 20, paddingTop: 0 }}>
        {mockHistory.map((session, index) => (
          <Animated.View 
            key={session.id} 
            entering={FadeInDown.delay(index * 100).duration(400)}
            style={{
              backgroundColor: colors.backgroundSecondary,
              borderRadius: 16,
              padding: 16,
              marginBottom: 12,
              borderWidth: 1,
              borderColor: colors.border,
            }}
          >
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1 }}>
                <View style={{ width: 40, height: 40, borderRadius: 12, backgroundColor: '#00FF8815', alignItems: 'center', justifyContent: 'center', marginRight: 12 }}>
                  <Ionicons name={session.icon as any} size={20} color={colors.primary} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={{ color: colors.text, fontFamily: Fonts.bold, fontSize: 16, marginBottom: 4 }} numberOfLines={1}>
                    {session.name}
                  </Text>
                  <Text style={{ color: colors.textMuted, fontFamily: Fonts.medium, fontSize: 12 }}>
                    {session.date}
                  </Text>
                </View>
              </View>
              <View style={{ backgroundColor: session.status === 'Terminé' ? '#00FF8820' : 'rgba(255,107,107,0.2)', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 }}>
                <Text style={{ color: session.status === 'Terminé' ? colors.primary : '#FF6B6B', fontFamily: Fonts.bold, fontSize: 10 }}>
                  {session.status.toUpperCase()}
                </Text>
              </View>
            </View>

            <View style={{ flexDirection: 'row', borderTopWidth: 1, borderTopColor: colors.border, paddingTop: 12, marginTop: 4 }}>
              <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center' }}>
                <Ionicons name="time-outline" size={16} color={colors.textMuted} style={{ marginRight: 6 }} />
                <Text style={{ color: colors.text, fontFamily: Fonts.semiBold, fontSize: 13 }}>{session.duration}</Text>
              </View>
              <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center' }}>
                <MaterialCommunityIcons name="weight" size={16} color={colors.textMuted} style={{ marginRight: 6 }} />
                <Text style={{ color: colors.text, fontFamily: Fonts.semiBold, fontSize: 13 }}>Volume: {session.volume}</Text>
              </View>
            </View>
          </Animated.View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}
