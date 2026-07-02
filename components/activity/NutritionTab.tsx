import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Dimensions } from 'react-native';
import { Fonts } from '@/constants/theme';
import { useTheme } from '@/context/theme';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { PieChart } from 'react-native-gifted-charts';

const { width } = Dimensions.get('window');

const MACROS = [
  { id: 'carbs', name: 'Carbs', icon: 'food-apple', current: 180, goal: 250, color: '#FFC107', unit: 'g' },
  { id: 'protein', name: 'Protein', icon: 'food-steak', current: 140, goal: 160, color: '#FF5E5E', unit: 'g' },
  { id: 'fat', name: 'Fat', icon: 'oil', current: 45, goal: 70, color: '#4CAF50', unit: 'g' },
];

const MEALS = [
  { 
    id: '1', name: 'Breakfast', calories: 550, icon: 'coffee-outline',
    items: [
      { name: 'Oatmeal & Berries', amount: '1 bowl', cals: 300 },
      { name: 'Boiled Eggs', amount: '2 large', cals: 250 }
    ]
  },
  { 
    id: '2', name: 'Lunch', calories: 850, icon: 'food-outline',
    items: [
      { name: 'Grilled Chicken Breast', amount: '200g', cals: 330 },
      { name: 'Brown Rice', amount: '150g', cals: 170 },
      { name: 'Broccoli', amount: '100g', cals: 350 }
    ]
  },
  { 
    id: '3', name: 'Snacks', calories: 200, icon: 'food-apple-outline',
    items: [
      { name: 'Greek Yogurt', amount: '150g', cals: 100 },
      { name: 'Almonds', amount: '15g', cals: 100 }
    ]
  },
  { 
    id: '4', name: 'Dinner', calories: 750, icon: 'food-variant',
    items: [
      { name: 'Grilled Salmon', amount: '250g', cals: 520 },
      { name: 'Sweet Potato', amount: '1 medium', cals: 230 }
    ]
  },
];

export default function NutritionTab() {
  const { colors, resolvedTheme } = useTheme();
  const isDark = resolvedTheme === 'dark';
  const { t } = useTranslation();

  const calorieCurrent = 2350;
  const calorieGoal = 2800;
  const remaining = Math.max(0, calorieGoal - calorieCurrent);

  const pieData = [
    { value: 180 * 4, color: '#FFC107' },
    { value: 140 * 4, color: '#FF5E5E' },
    { value: 45 * 9, color: '#4CAF50' },
    { value: remaining, color: isDark ? '#2A2A2A' : '#F0F0F0' }
  ];

  const waterCurrent = 4;
  const waterGoal = 8; // in cups

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      
      {/* Date Header */}
      <View style={styles.dateHeader}>
        <TouchableOpacity>
          <MaterialCommunityIcons name="chevron-left" size={28} color={colors.text} />
        </TouchableOpacity>
        <Text style={[styles.dateText, { color: colors.text }]}>Today</Text>
        <TouchableOpacity>
          <MaterialCommunityIcons name="chevron-right" size={28} color={colors.text} />
        </TouchableOpacity>
      </View>

      {/* Main Nutrition Ring */}
      <View style={[styles.card, { backgroundColor: colors.card, borderColor: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)' }]}>
        <View style={styles.ringHeader}>
          <Text style={[styles.cardTitle, { color: colors.text }]}>Summary</Text>
          <TouchableOpacity>
            <MaterialCommunityIcons name="dots-horizontal" size={24} color={colors.textMuted} />
          </TouchableOpacity>
        </View>

        <View style={styles.ringContainer}>
          <View style={styles.chartWrapper}>
            <PieChart
              donut
              innerRadius={70}
              radius={90}
              data={pieData}
              centerLabelComponent={() => {
                return (
                  <View style={{justifyContent: 'center', alignItems: 'center'}}>
                    <Text style={[styles.centerValue, { color: colors.text }]}>{calorieCurrent}</Text>
                    <Text style={[styles.centerLabel, { color: colors.textMuted }]}>/ {calorieGoal} kcal</Text>
                  </View>
                );
              }}
            />
          </View>
          
          <View style={styles.macrosList}>
            {MACROS.map(macro => (
              <View key={macro.id} style={styles.macroRow}>
                <View style={[styles.macroDot, { backgroundColor: macro.color }]} />
                <View style={{ flex: 1 }}>
                  <Text style={[styles.macroRowName, { color: colors.textMuted }]}>{macro.name}</Text>
                  <Text style={[styles.macroRowValue, { color: colors.text }]}>{macro.current}g <Text style={{fontSize: 12, color: colors.textMuted}}>/ {macro.goal}g</Text></Text>
                </View>
              </View>
            ))}
          </View>
        </View>
      </View>

      {/* Fasting & Water Row */}
      <View style={styles.twoColumnRow}>
        {/* Fasting Tracker */}
        <View style={[styles.halfCard, { backgroundColor: colors.card, borderColor: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)' }]}>
          <View style={styles.halfCardHeader}>
            <MaterialCommunityIcons name="timer-sand" size={20} color="#9C27B0" />
            <Text style={[styles.halfCardTitle, { color: colors.text }]}>Fasting</Text>
          </View>
          <Text style={[styles.fastingTime, { color: colors.text }]}>14<Text style={styles.timeUnit}>h</Text> 23<Text style={styles.timeUnit}>m</Text></Text>
          <Text style={[styles.fastingStatus, { color: '#9C27B0' }]}>Fat Burning Phase</Text>
        </View>

        {/* Water Tracker */}
        <View style={[styles.halfCard, { backgroundColor: '#3DA9FC15', borderColor: '#3DA9FC30' }]}>
          <View style={styles.halfCardHeader}>
            <MaterialCommunityIcons name="water" size={20} color="#3DA9FC" />
            <Text style={[styles.halfCardTitle, { color: '#3DA9FC' }]}>Water</Text>
          </View>
          <View style={styles.waterCups}>
            {Array.from({ length: 6 }).map((_, i) => (
              <MaterialCommunityIcons 
                key={i} 
                name={i < waterCurrent ? "cup-water" : "cup-outline"} 
                size={20} 
                color={i < waterCurrent ? "#3DA9FC" : "#3DA9FC50"} 
                style={{marginRight: -4}}
              />
            ))}
          </View>
          <Text style={[styles.waterText, { color: '#3DA9FC' }]}>{waterCurrent} / {waterGoal} cups</Text>
        </View>
      </View>

      {/* Meals List */}
      <View style={styles.mealsSectionHeader}>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>Diary</Text>
        <Text style={[styles.caloriesRemainingText, { color: colors.textMuted }]}>{remaining} kcal left</Text>
      </View>

      <View style={styles.mealsContainer}>
        {MEALS.map(meal => (
          <View key={meal.id} style={[styles.mealCard, { backgroundColor: colors.card, borderColor: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)' }]}>
            
            <View style={styles.mealCardHeader}>
              <View style={styles.mealTitleRow}>
                <MaterialCommunityIcons name={meal.icon as any} size={22} color={colors.text} style={{marginRight: 8}} />
                <Text style={[styles.mealName, { color: colors.text }]}>{meal.name}</Text>
              </View>
              <Text style={[styles.mealCaloriesTotal, { color: colors.text }]}>{meal.calories} <Text style={{fontSize: 12, color: colors.textMuted}}>kcal</Text></Text>
            </View>

            <View style={styles.mealItemsList}>
              {meal.items.map((item, index) => (
                <View key={index} style={styles.foodItemRow}>
                  <View style={{flex: 1}}>
                    <Text style={[styles.foodName, { color: colors.text }]}>{item.name}</Text>
                    <Text style={[styles.foodAmount, { color: colors.textMuted }]}>{item.amount}</Text>
                  </View>
                  <Text style={[styles.foodCals, { color: colors.text }]}>{item.cals} kcal</Text>
                </View>
              ))}
            </View>

            <TouchableOpacity style={[styles.addFoodBtn, { borderTopColor: colors.sectionDivider }]}>
              <MaterialCommunityIcons name="plus" size={20} color={colors.primary} />
              <Text style={[styles.addFoodText, { color: colors.primary }]}>Add Food</Text>
            </TouchableOpacity>

          </View>
        ))}
      </View>

    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 20, gap: 16, paddingBottom: 80 },
  
  dateHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 10, paddingBottom: 10 },
  dateText: { fontSize: 18, fontFamily: Fonts.bold },

  card: { borderRadius: 24, borderWidth: 1, padding: 20, paddingBottom: 24 },
  ringHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  cardTitle: { fontSize: 18, fontFamily: Fonts.bold },
  
  ringContainer: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  chartWrapper: { width: 180, alignItems: 'center', justifyContent: 'center' },
  centerValue: { fontSize: 28, fontFamily: Fonts.black },
  centerLabel: { fontSize: 14, fontFamily: Fonts.medium },
  
  macrosList: { flex: 1, paddingLeft: 10, gap: 16 },
  macroRow: { flexDirection: 'row', alignItems: 'flex-start' },
  macroDot: { width: 12, height: 12, borderRadius: 6, marginTop: 4, marginRight: 10 },
  macroRowName: { fontSize: 13, fontFamily: Fonts.medium, marginBottom: 2 },
  macroRowValue: { fontSize: 16, fontFamily: Fonts.bold },

  twoColumnRow: { flexDirection: 'row', gap: 12 },
  halfCard: { flex: 1, borderRadius: 20, borderWidth: 1, padding: 16 },
  halfCardHeader: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 12 },
  halfCardTitle: { fontSize: 15, fontFamily: Fonts.bold },
  fastingTime: { fontSize: 24, fontFamily: Fonts.black, marginBottom: 4 },
  timeUnit: { fontSize: 14, fontFamily: Fonts.semiBold },
  fastingStatus: { fontSize: 12, fontFamily: Fonts.bold },
  
  waterCups: { flexDirection: 'row', marginBottom: 12 },
  waterText: { fontSize: 14, fontFamily: Fonts.bold },

  mealsSectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', marginTop: 12, paddingHorizontal: 4 },
  sectionTitle: { fontSize: 22, fontFamily: Fonts.bold },
  caloriesRemainingText: { fontSize: 14, fontFamily: Fonts.medium, marginBottom: 2 },
  
  mealsContainer: { gap: 16 },
  mealCard: { borderRadius: 20, borderWidth: 1, overflow: 'hidden' },
  mealCardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 16, paddingBottom: 12 },
  mealTitleRow: { flexDirection: 'row', alignItems: 'center' },
  mealName: { fontSize: 18, fontFamily: Fonts.bold },
  mealCaloriesTotal: { fontSize: 18, fontFamily: Fonts.bold },
  
  mealItemsList: { paddingHorizontal: 16, paddingBottom: 12 },
  foodItemRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 8 },
  foodName: { fontSize: 15, fontFamily: Fonts.semiBold, marginBottom: 2 },
  foodAmount: { fontSize: 13, fontFamily: Fonts.regular },
  foodCals: { fontSize: 14, fontFamily: Fonts.medium },

  addFoodBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 14, borderTopWidth: 1 },
  addFoodText: { fontSize: 15, fontFamily: Fonts.bold, marginLeft: 6 },
});
