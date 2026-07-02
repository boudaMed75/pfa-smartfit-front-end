import { Colors } from '@/constants/theme';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React from 'react';
import {
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  Dimensions,
} from 'react-native';
import { LineChart } from 'react-native-chart-kit';
import GlassCard from '@/components/GlassCard';

const screenWidth = Dimensions.get('window').width;

export default function ProgressionScreen() {
  const router = useRouter();

  // Mock data for a bar chart representation
  const chartData = [40, 60, 45, 80, 50, 90, 70];
  const maxData = Math.max(...chartData);

  return (
    <View style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <MaterialCommunityIcons name="arrow-left" size={24} color={Colors.dark.text} />
          </TouchableOpacity>
          <View>
            <Text style={styles.title}>Progression</Text>
            <Text style={styles.subtitle}>Analyses détaillées</Text>
          </View>
        </View>

        <ScrollView contentContainerStyle={styles.scrollContent}>
          {/* Main Chart Card */}
          <GlassCard style={styles.card}>
            <Text style={styles.cardTitle}>Évolution de la charge</Text>
            <Text style={styles.cardSubtitle}>Les 7 derniers jours</Text>
            
            <LineChart
              data={{
                labels: ['L', 'M', 'M', 'J', 'V', 'S', 'D'],
                datasets: [
                  {
                    data: [40, 60, 45, 80, 50, 90, 70],
                    color: (opacity = 1) => `rgba(0, 255, 136, ${opacity})`, // optional
                    strokeWidth: 3
                  }
                ]
              }}
              width={screenWidth - 80}
              height={220}
              chartConfig={{
                backgroundColor: 'transparent',
                backgroundGradientFrom: Colors.dark.glassBg,
                backgroundGradientTo: Colors.dark.glassBg,
                backgroundGradientFromOpacity: 0,
                backgroundGradientToOpacity: 0,
                decimalPlaces: 0,
                color: (opacity = 1) => `rgba(255, 255, 255, ${opacity})`,
                labelColor: (opacity = 1) => `rgba(255, 255, 255, ${opacity})`,
                style: {
                  borderRadius: 16
                },
                propsForDots: {
                  r: "6",
                  strokeWidth: "2",
                  stroke: Colors.dark.primary
                }
              }}
              bezier
              style={{
                marginVertical: 8,
                borderRadius: 16,
                marginLeft: -20,
              }}
            />
          </GlassCard>

          {/* Detailed Stats */}
          <View style={styles.statsGrid}>
            <View style={styles.statBox}>
              <MaterialCommunityIcons name="weight-lifter" size={28} color={Colors.dark.primary} />
              <Text style={styles.statValue}>+12%</Text>
              <Text style={styles.statLabel}>Force globale</Text>
            </View>
            <View style={styles.statBox}>
              <MaterialCommunityIcons name="heart-pulse" size={28} color="#ff4444" />
              <Text style={styles.statValue}>-5 bpm</Text>
              <Text style={styles.statLabel}>Fréq. cardiaque repos</Text>
            </View>
            <View style={styles.statBox}>
              <MaterialCommunityIcons name="tape-measure" size={28} color="#44aaff" />
              <Text style={styles.statValue}>-2 cm</Text>
              <Text style={styles.statLabel}>Tour de taille</Text>
            </View>
            <View style={styles.statBox}>
              <MaterialCommunityIcons name="scale-bathroom" size={28} color="#ffff44" />
              <Text style={styles.statValue}>-1.5 kg</Text>
              <Text style={styles.statLabel}>Poids de corps</Text>
            </View>
          </View>
          
          <View style={styles.insightCard}>
            <MaterialCommunityIcons name="lightbulb-on" size={32} color="#ffdd00" />
            <View style={styles.insightContent}>
              <Text style={styles.insightTitle}>Insight du Coach IA</Text>
              <Text style={styles.insightText}>
                Excellente régularité cette semaine ! Votre endurance s'améliore. Pensez à augmenter légèrement les charges pour vos exercices de musculation.
              </Text>
            </View>
          </View>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.dark.background,
  },
  safeArea: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 20,
    gap: 16,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.dark.glassBg,
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: Colors.dark.text,
  },
  subtitle: {
    fontSize: 14,
    color: Colors.dark.textSecondary,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingBottom: 40,
    gap: 16,
  },
  card: {
    marginBottom: 16,
    padding: 0,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: Colors.dark.text,
    marginBottom: 4,
  },
  cardSubtitle: {
    fontSize: 14,
    color: Colors.dark.textSecondary,
    marginBottom: 16,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 16,
  },
  statBox: {
    width: '47%',
    backgroundColor: Colors.dark.backgroundSecondary,
    padding: 20,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: Colors.dark.glassBorder,
    alignItems: 'center',
  },
  statValue: {
    fontSize: 22,
    fontWeight: '900',
    color: Colors.dark.text,
    marginTop: 12,
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: Colors.dark.textSecondary,
    textAlign: 'center',
  },
  insightCard: {
    flexDirection: 'row',
    backgroundColor: '#ffdd0015',
    padding: 20,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#ffdd0040',
    alignItems: 'flex-start',
    gap: 16,
  },
  insightContent: {
    flex: 1,
  },
  insightTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#ffdd00',
    marginBottom: 8,
  },
  insightText: {
    fontSize: 14,
    color: Colors.dark.text,
    lineHeight: 20,
  },
});
