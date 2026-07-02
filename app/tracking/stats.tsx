import React, { useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { WebView } from 'react-native-webview';

import { useTheme } from '@/context/theme';
import { Fonts } from '@/constants/theme';

export default function StatsScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const styles = makeStyles(colors);
  
  const [activeTab, setActiveTab] = useState('Volume');

  const chartData = React.useMemo(() => {
    switch (activeTab) {
      case 'Volume':
        return {
          labels: ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Juin', 'Juil'],
          data: [12000, 19000, 15000, 22000, 18000, 28000, 25000],
          title: '25.0t',
          subtitle: '+12% par rapport au mois dernier'
        };
      case 'Workouts':
        return {
          labels: ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Juin', 'Juil'],
          data: [12, 14, 10, 18, 15, 20, 22],
          title: '22 Séances',
          subtitle: '+2 séances par rapport au mois dernier'
        };
      case 'Calories':
        return {
          labels: ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Juin', 'Juil'],
          data: [5000, 6200, 5800, 7000, 6500, 8000, 8500],
          title: '8,500 kcal',
          subtitle: '+500 kcal par rapport au mois dernier'
        };
      default:
        return { labels: [], data: [], title: '', subtitle: '' };
    }
  }, [activeTab]);

  const chartHtml = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
      <script src="https://cdn.jsdelivr.net/npm/chart.js"></script>
      <style>
        body { margin: 0; padding: 0; background-color: transparent; display: flex; justify-content: center; align-items: center; height: 100vh; overflow: hidden; }
        canvas { width: 100% !important; height: 100% !important; }
      </style>
    </head>
    <body>
      <canvas id="myChart"></canvas>
      <script>
        const ctx = document.getElementById('myChart').getContext('2d');
        const gradient = ctx.createLinearGradient(0, 0, 0, 400);
        gradient.addColorStop(0, '${colors.primary}50');
        gradient.addColorStop(1, '${colors.primary}00');

        new Chart(ctx, {
          type: 'bar',
          data: {
            labels: ${JSON.stringify(chartData.labels)},
            datasets: [{
              data: ${JSON.stringify(chartData.data)},
              backgroundColor: gradient,
              borderColor: '${colors.primary}',
              borderWidth: 1,
              borderRadius: 6,
              hoverBackgroundColor: '${colors.primary}',
            }]
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
              legend: { display: false },
              tooltip: {
                backgroundColor: '${colors.card}',
                titleColor: '${colors.textMuted}',
                bodyColor: '${colors.text}',
                borderColor: '${colors.border}',
                borderWidth: 1,
                displayColors: false,
                padding: 12,
                cornerRadius: 12,
              }
            },
            scales: {
              x: { 
                grid: { display: false, drawBorder: false },
                ticks: { color: '${colors.textMuted}', font: { family: 'sans-serif', size: 12 } }
              },
              y: { 
                grid: { color: '${colors.border}40', drawBorder: false },
                ticks: { color: '${colors.textMuted}', font: { family: 'sans-serif', size: 12 } },
                beginAtZero: true
              }
            },
            layout: {
              padding: { top: 20, bottom: 10, left: 10, right: 10 }
            }
          }
        });
      </script>
    </body>
    </html>
  `;

  return (
    <View style={styles.container}>
      {/* Background Decorations */}
      <View style={styles.bgDecor}>
        <View style={styles.circle1} />
        <View style={styles.circle2} />
      </View>

      <SafeAreaView style={styles.safeArea} edges={['top']}>
        {/* Header */}
        <Animated.View entering={FadeInDown.delay(100).duration(400)} style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <MaterialCommunityIcons name="arrow-left" size={24} color={colors.text} />
          </TouchableOpacity>
          <View>
            <Text style={styles.title}>Statistiques</Text>
            <Text style={styles.subtitle}>Analyse de vos performances</Text>
          </View>
        </Animated.View>

        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
          {/* Tabs */}
          <Animated.View entering={FadeInDown.delay(200).duration(400)} style={styles.tabsContainer}>
            {['Volume', 'Workouts', 'Calories'].map((tab) => (
              <TouchableOpacity
                key={tab}
                style={[
                  styles.tabButton,
                  activeTab === tab && { backgroundColor: colors.primary }
                ]}
                onPress={() => setActiveTab(tab)}
              >
                <Text
                  style={[
                    styles.tabText,
                    activeTab === tab ? { color: colors.background } : { color: colors.textMuted }
                  ]}
                >
                  {tab}
                </Text>
              </TouchableOpacity>
            ))}
          </Animated.View>

          {/* Chart Card */}
          <Animated.View entering={FadeInDown.delay(300).duration(400)} style={styles.card}>
            <View style={styles.chartHeader}>
              <Text style={styles.chartTitle}>{chartData.title}</Text>
              <View style={styles.badgeContainer}>
                <MaterialCommunityIcons name="trending-up" size={16} color={colors.primary} />
                <Text style={[styles.chartSubtitle, { color: colors.primary }]}>
                  {chartData.subtitle}
                </Text>
              </View>
            </View>

            <View style={styles.chartContainer}>
              <WebView
                originWhitelist={['*']}
                source={{ html: chartHtml }}
                style={{ backgroundColor: 'transparent' }}
                scrollEnabled={false}
                showsHorizontalScrollIndicator={false}
                showsVerticalScrollIndicator={false}
              />
            </View>
          </Animated.View>

          {/* Highlights */}
          <Animated.View entering={FadeInDown.delay(400).duration(400)} style={styles.highlightsContainer}>
            <Text style={styles.sectionTitle}>Points forts (Ce mois)</Text>
            
            <View style={styles.highlightGrid}>
              <View style={styles.highlightBox}>
                <View style={[styles.iconWrap, { backgroundColor: '#FF6B6B20' }]}>
                  <MaterialCommunityIcons name="fire" size={28} color="#FF6B6B" />
                </View>
                <Text style={styles.highlightValue}>12 Jours</Text>
                <Text style={styles.highlightLabel}>Série en cours</Text>
              </View>

              <View style={styles.highlightBox}>
                <View style={[styles.iconWrap, { backgroundColor: '#44AAFF20' }]}>
                  <MaterialCommunityIcons name="timer-outline" size={28} color="#44AAFF" />
                </View>
                <Text style={styles.highlightValue}>45 min</Text>
                <Text style={styles.highlightLabel}>Durée moyenne</Text>
              </View>
              
              <View style={styles.highlightBox}>
                <View style={[styles.iconWrap, { backgroundColor: '#00FF8820' }]}>
                  <MaterialCommunityIcons name="weight-lifter" size={28} color="#00FF88" />
                </View>
                <Text style={styles.highlightValue}>+15%</Text>
                <Text style={styles.highlightLabel}>Progression Force</Text>
              </View>
              
              <View style={styles.highlightBox}>
                <View style={[styles.iconWrap, { backgroundColor: '#FFD93D20' }]}>
                  <MaterialCommunityIcons name="trophy-outline" size={28} color="#FFD93D" />
                </View>
                <Text style={styles.highlightValue}>3</Text>
                <Text style={styles.highlightLabel}>Nouveaux records</Text>
              </View>
            </View>
          </Animated.View>

        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

function makeStyles(colors: ReturnType<typeof useTheme>['colors']) {
  return StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background,
    },
    bgDecor: { 
      ...StyleSheet.absoluteFillObject, 
      zIndex: 0, 
      overflow: 'hidden' 
    },
    circle1: { 
      position: 'absolute', 
      width: 300, 
      height: 300, 
      borderRadius: 150, 
      top: -100, 
      left: -100, 
      backgroundColor: `${colors.primary}08` 
    },
    circle2: { 
      position: 'absolute', 
      width: 250, 
      height: 250, 
      borderRadius: 125, 
      bottom: 200, 
      right: -100, 
      backgroundColor: `${colors.primary}08` 
    },
    safeArea: {
      flex: 1,
      zIndex: 1,
    },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 20,
      paddingTop: 12,
      paddingBottom: 24,
      gap: 16,
    },
    backButton: {
      width: 44,
      height: 44,
      borderRadius: 16,
      backgroundColor: colors.backgroundSecondary,
      borderWidth: 1,
      borderColor: colors.border,
      justifyContent: 'center',
      alignItems: 'center',
    },
    title: {
      fontSize: 28,
      fontFamily: Fonts.bold,
      color: colors.text,
      marginBottom: 2,
    },
    subtitle: {
      fontSize: 14,
      fontFamily: Fonts.medium,
      color: colors.textMuted,
    },
    scrollContent: {
      paddingHorizontal: 20,
      paddingBottom: 40,
    },
    tabsContainer: {
      flexDirection: 'row',
      backgroundColor: colors.backgroundSecondary,
      borderRadius: 16,
      padding: 4,
      marginBottom: 24,
      borderWidth: 1,
      borderColor: colors.border,
    },
    tabButton: {
      flex: 1,
      paddingVertical: 12,
      borderRadius: 12,
      alignItems: 'center',
    },
    tabText: {
      fontFamily: Fonts.bold,
      fontSize: 14,
    },
    card: {
      backgroundColor: colors.backgroundSecondary,
      padding: 20,
      borderRadius: 24,
      borderWidth: 1,
      borderColor: colors.border,
      marginBottom: 24,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.1,
      shadowRadius: 12,
      elevation: 3,
    },
    chartHeader: {
      marginBottom: 20,
    },
    chartTitle: {
      fontSize: 32,
      fontFamily: Fonts.bold,
      color: colors.text,
      marginBottom: 8,
    },
    badgeContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: `${colors.primary}15`,
      alignSelf: 'flex-start',
      paddingHorizontal: 12,
      paddingVertical: 6,
      borderRadius: 12,
      gap: 6,
    },
    chartSubtitle: {
      fontSize: 13,
      fontFamily: Fonts.semiBold,
    },
    chartContainer: {
      height: 220,
    },
    highlightsContainer: {
      marginTop: 8,
    },
    sectionTitle: {
      fontSize: 20,
      fontFamily: Fonts.bold,
      color: colors.text,
      marginBottom: 16,
    },
    highlightGrid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 16,
    },
    highlightBox: {
      width: '47%',
      backgroundColor: colors.backgroundSecondary,
      padding: 16,
      borderRadius: 20,
      borderWidth: 1,
      borderColor: colors.border,
    },
    iconWrap: {
      width: 48,
      height: 48,
      borderRadius: 14,
      justifyContent: 'center',
      alignItems: 'center',
      marginBottom: 12,
    },
    highlightValue: {
      fontSize: 20,
      fontFamily: Fonts.bold,
      color: colors.text,
      marginBottom: 4,
    },
    highlightLabel: {
      fontSize: 13,
      fontFamily: Fonts.medium,
      color: colors.textMuted,
    },
  });
}
