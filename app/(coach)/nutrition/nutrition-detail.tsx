import React from 'react';
import { 
  StyleSheet, 
  View, 
  Text, 
  ScrollView, 
  TouchableOpacity,
  Dimensions,
  ImageBackground
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Fonts } from '@/constants/theme';
import { useTheme } from '@/context/theme';
import Animated, { FadeInDown } from 'react-native-reanimated';

const { width, height } = Dimensions.get('window');

const PLAN_DATA = {
  title: 'Prise de Masse Pro',
  goal: 'Prise de masse',
  calories: 3200,
  macros: [
    { label: 'Protéines', value: '240g', percent: 30, color: '#00ff88' },
    { label: 'Glucides', value: '400g', percent: 50, color: '#FFD700' },
    { label: 'Lipides', value: '71g', percent: 20, color: '#FF6B6B' },
  ],
  meals: [
    { type: 'Petit-déjeuner', name: 'Bowl Protéiné Avoine & Whey', calories: '650 kcal', time: '10 min', icon: '🥣' },
    { type: 'Déjeuner', name: 'Poulet, Riz Basmati & Brocolis', calories: '850 kcal', time: '20 min', icon: '🍗' },
    { type: 'Collation', name: 'Amandes & Fromage Blanc', calories: '400 kcal', time: '5 min', icon: '🥜' },
    { type: 'Post-workout', name: 'Smoothie Banane Beurre de Cacahuète', calories: '500 kcal', time: '5 min', icon: '🥤' },
    { type: 'Dîner', name: 'Saumon, Patate Douce & Asperges', calories: '800 kcal', time: '25 min', icon: '🐟' },
  ]
};

export default function CoachNutritionDetailScreen() {
  const router = useRouter();
  const { colors } = useTheme();

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        
        {/* Header Image Section */}
        <Animated.View entering={FadeInDown.delay(100).duration(500)}>
          <ImageBackground 
            source={{ uri: 'https://images.unsplash.com/photo-1490645935967-10de6ba17061?q=80&w=2053&auto=format&fit=crop' }} 
            style={styles.headerImage}
            resizeMode="cover"
          >
            <View style={styles.headerOverlay}>
              <SafeAreaView edges={['top', 'bottom']}>
                <View style={styles.navRow}>
                  <TouchableOpacity onPress={() => router.back()} style={[styles.iconButton, { backgroundColor: colors.backgroundSecondary }]}>
                    <Ionicons name="arrow-back" size={24} color={colors.text} />
                  </TouchableOpacity>
                  <View style={styles.navRight}>
                    <TouchableOpacity style={[styles.iconButton, { backgroundColor: colors.backgroundSecondary }]}>
                      <MaterialCommunityIcons name="pencil-outline" size={24} color={colors.text} />
                    </TouchableOpacity>
                    <TouchableOpacity style={[styles.iconButton, { backgroundColor: '#ff4444' }]}>
                      <MaterialCommunityIcons name="delete-outline" size={24} color="#fff" />
                    </TouchableOpacity>
                  </View>
                </View>
              </SafeAreaView>

              <Text style={styles.cutoffTitle} numberOfLines={1}>Nutrition</Text>
              
              <View style={[styles.badge, { backgroundColor: colors.primary }]}>
                <Text style={[styles.badgeText, { color: colors.background }]}>{PLAN_DATA.goal}</Text>
              </View>
            </View>
          </ImageBackground>
        </Animated.View>

        {/* Content Container */}
        <View style={[styles.contentContainer, { backgroundColor: colors.background }]}>
          
          <Animated.Text entering={FadeInDown.delay(200).duration(400)} style={[styles.title, { color: colors.text }]}>{PLAN_DATA.title}</Animated.Text>
          <Animated.Text entering={FadeInDown.delay(250).duration(400)} style={[styles.subtitle, { color: colors.textSecondary }]}>{PLAN_DATA.calories} kcal/jour · {PLAN_DATA.meals.length} repas</Animated.Text>

          {/* Macros Card (Inspired by tab nutrition) */}
          <Animated.View entering={FadeInDown.delay(300).duration(400)} style={[styles.macrosCard, { backgroundColor: colors.backgroundSecondary, borderColor: colors.border }]}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>Répartition des Macros</Text>
            <View style={styles.macrosRow}>
              {PLAN_DATA.macros.map((macro, i) => (
                <View key={i} style={styles.macroGaugeCol}>
                  <View style={styles.gaugeOuter}>
                    <View style={[styles.gaugeTrack, { backgroundColor: 'rgba(255,255,255,0.05)' }]}>
                      <View style={[styles.gaugeFill, { height: `${macro.percent}%`, backgroundColor: macro.color }]} />
                    </View>
                  </View>
                  <Text style={[styles.macroPercent, { color: macro.color }]}>{macro.percent}%</Text>
                  <Text style={[styles.macroValue, { color: colors.text }]}>{macro.value}</Text>
                  <Text style={[styles.macroLabel, { color: colors.textSecondary }]}>{macro.label}</Text>
                </View>
              ))}
            </View>
          </Animated.View>

          {/* Meals Header */}
          <Animated.View entering={FadeInDown.delay(400).duration(400)} style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: colors.text, marginBottom: 0 }]}>Repas inclus</Text>
            <TouchableOpacity style={[styles.addButton, { backgroundColor: colors.primary }]}>
              <MaterialCommunityIcons name="plus" size={20} color={colors.background} />
              <Text style={[styles.addButtonText, { color: colors.background }]}>Ajouter</Text>
            </TouchableOpacity>
          </Animated.View>
          
          <View style={styles.mealsList}>
            {PLAN_DATA.meals.map((meal, index) => (
              <Animated.View key={index} entering={FadeInDown.delay(450 + index * 100).duration(400)}>
                <TouchableOpacity style={[styles.mealCard, { backgroundColor: colors.backgroundSecondary, borderColor: colors.border }]} activeOpacity={0.8}>
                  <Text style={styles.mealEmoji}>{meal.icon}</Text>
                  <View style={{ flex: 1, marginRight: 10 }}>
                    <Text style={[styles.mealType, { color: colors.primary }]}>{meal.type}</Text>
                    <Text style={[styles.mealName, { color: colors.text }]} numberOfLines={2}>{meal.name}</Text>
                    <View style={styles.mealStats}>
                      <View style={styles.mealStatItem}>
                        <MaterialCommunityIcons name="fire" size={14} color="#FF6B6B" />
                        <Text style={[styles.mealStatText, { color: colors.textSecondary }]}>{meal.calories}</Text>
                      </View>
                      <View style={styles.mealStatItem}>
                        <MaterialCommunityIcons name="clock-outline" size={14} color={colors.textSecondary} />
                        <Text style={[styles.mealStatText, { color: colors.textSecondary }]}>{meal.time}</Text>
                      </View>
                    </View>
                  </View>
                  <TouchableOpacity style={styles.editMealBtn}>
                    <MaterialCommunityIcons name="pencil" size={20} color={colors.textSecondary} />
                  </TouchableOpacity>
                </TouchableOpacity>
              </Animated.View>
            ))}
          </View>

        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  scrollContent: { paddingBottom: 40 },
  headerImage: { width: width, height: height * 0.4 },
  headerOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)' },
  navRow: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 20, paddingTop: 10 },
  navRight: { flexDirection: 'row', gap: 15 },
  iconButton: { width: 40, height: 40, borderRadius: 20, justifyContent: 'center', alignItems: 'center' },
  cutoffTitle: { position: 'absolute', top: height * 0.15, left: -10, fontSize: 80, fontFamily: Fonts.bold, color: '#FFFFFF', opacity: 0.9, letterSpacing: -2 },
  badge: { position: 'absolute', top: height * 0.28, alignSelf: 'center', paddingVertical: 8, paddingHorizontal: 24, borderRadius: 20 },
  badgeText: { fontFamily: Fonts.bold, fontSize: 16 },
  contentContainer: { marginTop: -30, borderTopLeftRadius: 30, borderTopRightRadius: 30, paddingHorizontal: 20, paddingTop: 30 },
  title: { fontSize: 26, fontFamily: Fonts.bold, textAlign: 'center', marginBottom: 5 },
  subtitle: { fontSize: 15, fontFamily: Fonts.medium, textAlign: 'center', marginBottom: 25 },
  macrosCard: { borderRadius: 20, borderWidth: 1, padding: 20, marginBottom: 30 },
  sectionTitle: { fontSize: 18, fontFamily: Fonts.bold, marginBottom: 20 },
  macrosRow: { flexDirection: 'row', justifyContent: 'space-around' },
  macroGaugeCol: { alignItems: 'center' },
  gaugeOuter: { width: 50, height: 80, justifyContent: 'flex-end', marginBottom: 10 },
  gaugeTrack: { width: 20, height: 80, borderRadius: 10, overflow: 'hidden', justifyContent: 'flex-end', alignSelf: 'center' },
  gaugeFill: { width: '100%', borderRadius: 10 },
  macroPercent: { fontSize: 12, fontFamily: Fonts.bold, marginBottom: 2 },
  macroValue: { fontSize: 16, fontFamily: Fonts.bold },
  macroLabel: { fontSize: 12, fontFamily: Fonts.medium, marginTop: 2 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  addButton: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20, gap: 4 },
  addButtonText: { fontFamily: Fonts.bold, fontSize: 14 },
  mealsList: { paddingBottom: 20 },
  mealCard: { flexDirection: 'row', alignItems: 'center', borderRadius: 16, borderWidth: 1, padding: 16, marginBottom: 12 },
  mealEmoji: { fontSize: 36, marginRight: 16 },
  mealType: { fontSize: 12, fontFamily: Fonts.bold, textTransform: 'uppercase', marginBottom: 4 },
  mealName: { fontSize: 15, fontFamily: Fonts.semiBold, marginBottom: 8 },
  mealStats: { flexDirection: 'row', gap: 16 },
  mealStatItem: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  mealStatText: { fontSize: 12, fontFamily: Fonts.medium },
  editMealBtn: { padding: 10 }
});
