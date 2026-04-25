import { Colors } from '@/constants/theme';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useEffect } from 'react';
import {
    Animated,
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
    Dimensions,
} from 'react-native';
import { ProgressChart } from 'react-native-chart-kit';
import GlassCard from '@/components/GlassCard';

const { width } = Dimensions.get('window');

export default function CoachDashboardScreen() {
  const router = useRouter();
  const fadeAnim = React.useRef(new Animated.Value(0)).current;
  const slideAnim = React.useRef(new Animated.Value(30)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 800,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  return (
    <View style={styles.container}>
      {/* Background Elements */}
      <View style={styles.backgroundContainer}>
        <View style={[styles.circle, styles.circle1]} />
        <View style={[styles.circle, styles.circle2]} />
        <View style={[styles.circle, styles.circle3]} />
        <View style={[styles.glow, styles.glowRight]} />
      </View>

      <SafeAreaView style={styles.safeArea}>
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <Animated.View
            style={[
              styles.content,
              {
                opacity: fadeAnim,
                transform: [{ translateY: slideAnim }]
              }
            ]}
          >
            {/* Header */}
            <View style={styles.header}>
              <View style={styles.headerContent}>
                <Text style={styles.title}>Tableau de bord</Text>
                <Text style={styles.subtitle}>Bienvenue Coach</Text>
              </View>
              <TouchableOpacity style={styles.profileButton} onPress={() => {}}>
                <MaterialCommunityIcons name="account-circle" size={36} color={Colors.dark.primary} />
              </TouchableOpacity>
            </View>

            {/* Stats Preview */}
            <GlassCard style={styles.statsContainer}>
              <Text style={styles.statsTitle}>Engagement Clientèle</Text>
              
              <View style={{ alignItems: 'center', marginBottom: 16 }}>
                <ProgressChart
                  data={{
                    labels: ["Assiduité", "Réussite", "Rétention"], // optional
                    data: [0.85, 0.92, 0.78]
                  }}
                  width={width - 80}
                  height={120}
                  strokeWidth={12}
                  radius={24}
                  chartConfig={{
                    backgroundColor: 'transparent',
                    backgroundGradientFrom: Colors.dark.glassBg,
                    backgroundGradientTo: Colors.dark.glassBg,
                    backgroundGradientFromOpacity: 0,
                    backgroundGradientToOpacity: 0,
                    color: (opacity = 1, index) => {
                      const colors = ['rgba(0, 255, 136, ', 'rgba(68, 170, 255, ', 'rgba(255, 215, 0, '];
                      return `${colors[index % 3]}${opacity})`;
                    },
                    labelColor: (opacity = 1) => `rgba(255, 255, 255, ${opacity})`,
                  }}
                  hideLegend={false}
                />
              </View>

              <View style={styles.statsGrid}>
                <View style={styles.statItem}>
                  <Text style={styles.statNumber}>12</Text>
                  <Text style={styles.statLabel}>Clients actifs</Text>
                </View>
                <View style={styles.statItem}>
                  <Text style={styles.statNumber}>8</Text>
                  <Text style={styles.statLabel}>Séances prévues</Text>
                </View>
                <View style={styles.statItem}>
                  <Text style={styles.statNumber}>95%</Text>
                  <Text style={styles.statLabel}>Taux de réussite</Text>
                </View>
              </View>
            </GlassCard>

            {/* Coach Features */}
            <View style={styles.featuresContainer}>
              <TouchableOpacity style={styles.featureCard} onPress={() => router.push('/(coach-tabs)/clients')} activeOpacity={0.7}>
                <View style={styles.featureIcon}>
                  <MaterialCommunityIcons name="account-group" size={32} color="#00ff88" />
                </View>
                <View style={styles.featureContent}>
                  <Text style={styles.featureTitle}>Gérer vos clients</Text>
                  <Text style={styles.featureDescription}>Suivez les progrès de vos sportifs et personnalisez leurs programmes</Text>
                </View>
                <MaterialCommunityIcons name="chevron-right" size={24} color={Colors.dark.textSecondary} />
              </TouchableOpacity>

              <TouchableOpacity style={styles.featureCard} onPress={() => router.push('/(coach-tabs)/feedback')} activeOpacity={0.7}>
                <View style={styles.featureIcon}>
                  <MaterialCommunityIcons name="message-text" size={32} color="#00ff88" />
                </View>
                <View style={styles.featureContent}>
                  <Text style={styles.featureTitle}>Feedback et Messages</Text>
                  <Text style={styles.featureDescription}>Échangez avec vos clients et partagez vos conseils d'expert</Text>
                </View>
                <MaterialCommunityIcons name="chevron-right" size={24} color={Colors.dark.textSecondary} />
              </TouchableOpacity>
              
              <View style={styles.featureCard}>
                <View style={styles.featureIcon}>
                  <MaterialCommunityIcons name="calendar-check" size={32} color="#00ff88" />
                </View>
                <View style={styles.featureContent}>
                  <Text style={styles.featureTitle}>Prochaines séances</Text>
                  <Text style={styles.featureDescription}>Aujourd'hui à 18:00 - Session avec Alex</Text>
                </View>
              </View>
            </View>
          </Animated.View>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    overflow: 'hidden',
    backgroundColor: Colors.dark.background,
  },
  backgroundContainer: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 0,
  },
  // Floating circles
  circle: {
    position: 'absolute',
    borderRadius: 999,
  },
  circle1: {
    width: 300,
    height: 300,
    top: -120,
    right: -100,
    borderWidth: 2,
    borderColor: '#00ff8822',
    opacity: 0.25,
  },
  circle2: {
    width: 220,
    height: 220,
    bottom: 120,
    left: -80,
    borderWidth: 1.5,
    borderColor: '#00ff8811',
    opacity: 0.15,
  },
  circle3: {
    width: 160,
    height: 160,
    bottom: 20,
    right: 20,
    borderWidth: 1,
    borderColor: '#00ff8811',
    opacity: 0.1,
  },
  glow: {
    position: 'absolute',
    borderRadius: 999,
  },
  glowRight: {
    width: 280,
    height: 280,
    top: 100,
    right: -80,
    backgroundColor: '#00ff8805',
    shadowColor: '#00ff88',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.12,
    shadowRadius: 50,
    elevation: 15,
  },
  safeArea: {
    flex: 1,
    zIndex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 20,
    paddingVertical: 12,
    paddingBottom: 100, // For bottom tab
  },
  content: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 32,
    paddingTop: 12,
  },
  headerContent: {
    flex: 1,
  },
  title: {
    fontSize: 28,
    fontWeight: '900',
    color: Colors.dark.text,
    marginBottom: 4,
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 14,
    color: Colors.dark.textSecondary,
    fontWeight: '500',
  },
  profileButton: {
    padding: 4,
  },
  statsContainer: {
    marginBottom: 24,
    padding: 20,
  },
  statsTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: Colors.dark.text,
    marginBottom: 16,
  },
  statsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  statItem: {
    alignItems: 'center',
    flex: 1,
  },
  statNumber: {
    fontSize: 24,
    fontWeight: '900',
    color: '#00ff88',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 11,
    color: Colors.dark.textSecondary,
    textAlign: 'center',
    fontWeight: '500',
  },
  featuresContainer: {
    gap: 16,
    marginBottom: 32,
  },
  featureCard: {
    flexDirection: 'row',
    backgroundColor: Colors.dark.backgroundSecondary,
    borderRadius: 16,
    padding: 20,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.dark.glassBorder,
  },
  featureIcon: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#00ff8810',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  featureContent: {
    flex: 1,
    paddingRight: 8,
  },
  featureTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.dark.text,
    marginBottom: 4,
  },
  featureDescription: {
    fontSize: 13,
    color: Colors.dark.textSecondary,
    lineHeight: 18,
  },
});
