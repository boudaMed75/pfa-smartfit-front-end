import React from 'react';
import { View, Text, SafeAreaView, TouchableOpacity, TextInput } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useTheme } from '@/context/theme';
import { Fonts } from '@/constants/theme';
import { Ionicons } from '@expo/vector-icons';

export default function ClientNotesScreen() {
  const { clientId } = useLocalSearchParams();
  const router = useRouter();
  const { colors } = useTheme();

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 20, paddingTop: 10 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <TouchableOpacity onPress={() => router.back()} style={{ marginRight: 15 }}>
            <Ionicons name="chevron-back" size={28} color={colors.text} />
          </TouchableOpacity>
          <Text style={{ fontSize: 20, fontFamily: Fonts.bold, color: colors.text }}>Notes du Coach</Text>
        </View>
        <TouchableOpacity>
          <Text style={{ color: colors.primary, fontFamily: Fonts.bold, fontSize: 16 }}>Sauvegarder</Text>
        </TouchableOpacity>
      </View>
      
      <View style={{ flex: 1, padding: 20 }}>
        <TextInput
          style={{
            flex: 1,
            backgroundColor: colors.backgroundSecondary,
            borderColor: colors.border,
            borderWidth: 1,
            borderRadius: 16,
            padding: 20,
            color: colors.text,
            fontFamily: Fonts.regular,
            fontSize: 16,
          }}
          placeholder="Entrez vos observations, objectifs à revoir ou conseils personnalisés pour ce client..."
          placeholderTextColor={colors.textMuted}
          multiline
          textAlignVertical="top"
        />
      </View>
    </SafeAreaView>
  );
}
