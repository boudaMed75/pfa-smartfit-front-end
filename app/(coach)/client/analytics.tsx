import React from 'react';
import { View, Text, SafeAreaView, TouchableOpacity, ScrollView, Dimensions } from 'react-native';
import { useRouter } from 'expo-router';
import { useTheme } from '@/context/theme';
import { Fonts } from '@/constants/theme';
import { Ionicons } from '@expo/vector-icons';
import { LineChart } from 'react-native-gifted-charts';
import Animated, { FadeInDown } from 'react-native-reanimated';

const { width } = Dimensions.get('window');

const mockData1RM = [
  { value: 80, label: 'Sem 1' },
  { value: 85, label: 'Sem 2' },
  { value: 87, label: 'Sem 3' },
  { value: 92, label: 'Sem 4' },
  { value: 95, label: 'Sem 5' },
  { value: 100, label: 'Sem 6' },
];

const mockStats = [
  { id: '1', title: 'Adhérence au prog.', value: '92%', icon: 'calendar-outline' },
  { id: '2', title: 'Volume (Mois)', value: '165t', icon: 'barbell-outline' },
  { id: '3', title: 'Calories brûlées', value: '14k', icon: 'flame-outline' },
  { id: '4', title: 'Temps total', value: '18h', icon: 'time-outline' },
];

export default function ClientAnalyticsScreen() {
  const router = useRouter();
  const { colors } = useTheme();

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', padding: 20, paddingTop: 10 }}>
        <TouchableOpacity onPress={() => router.back()} style={{ marginRight: 15 }}>
          <Ionicons name="chevron-back" size={28} color={colors.text} />
        </TouchableOpacity>
        <Text style={{ fontSize: 20, fontFamily: Fonts.bold, color: colors.text }}>Analyse Détaillée</Text>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ padding: 20 }}>
        {/* KPI Grid */}
        <Animated.View entering={FadeInDown.delay(100).duration(400)} style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', gap: 12, marginBottom: 30 }}>
          {mockStats.map((stat) => (
            <View key={stat.id} style={{ width: (width - 52) / 2, backgroundColor: colors.backgroundSecondary, borderRadius: 16, padding: 16, borderWidth: 1, borderColor: colors.border }}>
              <Ionicons name={stat.icon as any} size={24} color={colors.primary} style={{ marginBottom: 12 }} />
              <Text style={{ color: colors.text, fontFamily: Fonts.bold, fontSize: 22, marginBottom: 4 }}>{stat.value}</Text>
              <Text style={{ color: colors.textMuted, fontFamily: Fonts.medium, fontSize: 12 }}>{stat.title}</Text>
            </View>
          ))}
        </Animated.View>

        {/* Chart Section */}
        <Animated.View entering={FadeInDown.delay(200).duration(400)} style={{ marginBottom: 30 }}>
          <Text style={{ color: colors.text, fontFamily: Fonts.bold, fontSize: 18, marginBottom: 4 }}>Progression 1RM (Squat)</Text>
          <Text style={{ color: colors.textMuted, fontFamily: Fonts.medium, fontSize: 13, marginBottom: 20 }}>Évolution sur les 6 dernières semaines</Text>
          
          <View style={{ backgroundColor: colors.backgroundSecondary, borderRadius: 16, padding: 16, paddingBottom: 20, borderWidth: 1, borderColor: colors.border }}>
            <LineChart
              data={mockData1RM}
              width={width - 80}
              height={180}
              thickness={3}
              color={colors.primary}
              hideRules
              hideYAxisText
              yAxisThickness={0}
              xAxisThickness={0}
              dataPointsColor={colors.primary}
              dataPointsRadius={4}
              curved
              isAnimated
              initialSpacing={10}
              xAxisLabelTextStyle={{ color: colors.textMuted, fontFamily: Fonts.medium, fontSize: 10 }}
              areaChart
              startFillColor={colors.primary}
              endFillColor={colors.primary}
              startOpacity={0.3}
              endOpacity={0.0}
            />
          </View>
        </Animated.View>

        {/* Focus Muscles */}
        <Animated.View entering={FadeInDown.delay(300).duration(400)}>
          <Text style={{ color: colors.text, fontFamily: Fonts.bold, fontSize: 18, marginBottom: 16 }}>Points forts & faiblesses</Text>
          <View style={{ backgroundColor: colors.backgroundSecondary, borderRadius: 16, padding: 16, borderWidth: 1, borderColor: colors.border }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 12 }}>
              <Text style={{ color: colors.text, fontFamily: Fonts.medium }}>Pectoraux</Text>
              <Text style={{ color: colors.primary, fontFamily: Fonts.bold }}>Excellent</Text>
            </View>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 12 }}>
              <Text style={{ color: colors.text, fontFamily: Fonts.medium }}>Ischio-jambiers</Text>
              <Text style={{ color: '#FFB800', fontFamily: Fonts.bold }}>À renforcer</Text>
            </View>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <Text style={{ color: colors.text, fontFamily: Fonts.medium }}>Sangle abdominale</Text>
              <Text style={{ color: colors.primary, fontFamily: Fonts.bold }}>Bon</Text>
            </View>
          </View>
        </Animated.View>
        
        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
}
