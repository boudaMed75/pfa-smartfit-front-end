import React from 'react';
import { StyleSheet, View, Text, TouchableOpacity, ActivityIndicator } from 'react-native';
import { WebView } from 'react-native-webview';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/context/theme';
import { Fonts } from '@/constants/theme';

export default function WorkoutHistoryWebviewScreen() {
  const router = useRouter();
  const { colors } = useTheme();

  // Mock HTML Data for the WebView Dashboard
  const htmlContent = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
      <style>
        body {
          margin: 0;
          padding: 20px;
          background-color: ${colors.background};
          color: ${colors.text};
          font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
        }
        h2 {
          color: ${colors.text};
          font-size: 24px;
          margin-bottom: 20px;
        }
        .card {
          background-color: ${colors.backgroundSecondary};
          border: 1px solid ${colors.border};
          border-radius: 16px;
          padding: 20px;
          margin-bottom: 20px;
          box-shadow: 0 4px 6px rgba(0,0,0,0.1);
        }
        .stats-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 15px;
        }
        .stat-box {
          text-align: center;
          padding: 15px;
          background-color: ${colors.background};
          border-radius: 12px;
          border: 1px solid ${colors.border};
        }
        .stat-value {
          font-size: 24px;
          font-weight: bold;
          color: ${colors.primary};
          margin-bottom: 5px;
        }
        .stat-label {
          font-size: 12px;
          color: #888;
          text-transform: uppercase;
        }
        .chart-vertical-container {
          display: flex;
          justify-content: space-between;
          align-items: flex-end;
          height: 160px;
          margin-top: 20px;
        }
        .chart-bar-wrapper {
          display: flex;
          flex-direction: column;
          justify-content: flex-end;
          align-items: center;
          height: 100%;
          flex: 1;
        }
        .bar-bg {
          width: 14px;
          height: 120px;
          background-color: ${colors.background};
          border-radius: 7px;
          display: flex;
          align-items: flex-end;
          overflow: hidden;
        }
        .bar-fill {
          width: 100%;
          background-color: ${colors.primary};
          border-radius: 7px;
        }
        .bar-label {
          font-size: 10px;
          color: #888;
          margin-top: 8px;
        }
        table {
          width: 100%;
          border-collapse: collapse;
          margin-top: 10px;
        }
        th, td {
          text-align: left;
          padding: 12px 0;
          border-bottom: 1px solid ${colors.border};
        }
        th {
          font-size: 12px;
          color: #888;
          text-transform: uppercase;
        }
        td {
          font-size: 14px;
        }
        .workout-title {
          font-weight: bold;
          color: ${colors.text};
        }
        .workout-date {
          font-size: 12px;
          color: #888;
        }
        .badge {
          padding: 4px 8px;
          border-radius: 12px;
          font-size: 10px;
          font-weight: bold;
          background-color: ${colors.primary}20;
          color: ${colors.primary};
        }
      </style>
    </head>
    <body>
      <h2>Performance Overview</h2>
      
      <div class="card">
        <div class="stats-grid">
          <div class="stat-box">
            <div class="stat-value">176</div>
            <div class="stat-label">Workouts</div>
          </div>
          <div class="stat-box">
            <div class="stat-value">34k</div>
            <div class="stat-label">Calories</div>
          </div>
          <div class="stat-box">
            <div class="stat-value">42h</div>
            <div class="stat-label">Duration</div>
          </div>
          <div class="stat-box">
            <div class="stat-value">12</div>
            <div class="stat-label">Programs</div>
          </div>
        </div>
      </div>

      <div class="card">
        <h3 style="margin-top:0; font-size: 16px;">Past 12 Weeks Workouts</h3>
        <div class="chart-vertical-container">
          <div class="chart-bar-wrapper">
            <div class="bar-bg"><div class="bar-fill" style="height: 30%;"></div></div>
            <div class="bar-label">W1</div>
          </div>
          <div class="chart-bar-wrapper">
            <div class="bar-bg"><div class="bar-fill" style="height: 50%;"></div></div>
            <div class="bar-label">W2</div>
          </div>
          <div class="chart-bar-wrapper">
            <div class="bar-bg"><div class="bar-fill" style="height: 40%;"></div></div>
            <div class="bar-label">W3</div>
          </div>
          <div class="chart-bar-wrapper">
            <div class="bar-bg"><div class="bar-fill" style="height: 80%;"></div></div>
            <div class="bar-label">W4</div>
          </div>
          <div class="chart-bar-wrapper">
            <div class="bar-bg"><div class="bar-fill" style="height: 60%;"></div></div>
            <div class="bar-label">W5</div>
          </div>
          <div class="chart-bar-wrapper">
            <div class="bar-bg"><div class="bar-fill" style="height: 90%;"></div></div>
            <div class="bar-label">W6</div>
          </div>
          <div class="chart-bar-wrapper">
            <div class="bar-bg"><div class="bar-fill" style="height: 20%;"></div></div>
            <div class="bar-label">W7</div>
          </div>
          <div class="chart-bar-wrapper">
            <div class="bar-bg"><div class="bar-fill" style="height: 70%;"></div></div>
            <div class="bar-label">W8</div>
          </div>
          <div class="chart-bar-wrapper">
            <div class="bar-bg"><div class="bar-fill" style="height: 85%;"></div></div>
            <div class="bar-label">W9</div>
          </div>
          <div class="chart-bar-wrapper">
            <div class="bar-bg"><div class="bar-fill" style="height: 50%;"></div></div>
            <div class="bar-label">W10</div>
          </div>
          <div class="chart-bar-wrapper">
            <div class="bar-bg"><div class="bar-fill" style="height: 40%;"></div></div>
            <div class="bar-label">W11</div>
          </div>
          <div class="chart-bar-wrapper">
            <div class="bar-bg"><div class="bar-fill" style="height: 100%;"></div></div>
            <div class="bar-label">Now</div>
          </div>
        </div>
      </div>

      <div class="card">
        <h3 style="margin-top:0; font-size: 16px;">Recent Sessions</h3>
        <table>
          <tr>
            <th>Session</th>
            <th>Dur.</th>
            <th>Type</th>
          </tr>
          <tr>
            <td>
              <div class="workout-title">Upper Body Power</div>
              <div class="workout-date">Today, 08:30 AM</div>
            </td>
            <td>45m</td>
            <td><span class="badge">Strength</span></td>
          </tr>
          <tr>
            <td>
              <div class="workout-title">Morning Run</div>
              <div class="workout-date">Yesterday, 06:15 AM</div>
            </td>
            <td>32m</td>
            <td><span class="badge" style="background-color: #3B82F620; color: #3B82F6;">Cardio</span></td>
          </tr>
          <tr>
            <td>
              <div class="workout-title">Core Crusher</div>
              <div class="workout-date">May 28, 18:00 PM</div>
            </td>
            <td>20m</td>
            <td><span class="badge">Strength</span></td>
          </tr>
          <tr>
            <td style="border:none;">
              <div class="workout-title">Leg Day Heavy</div>
              <div class="workout-date">May 26, 17:30 PM</div>
            </td>
            <td style="border:none;">65m</td>
            <td style="border:none;"><span class="badge">Strength</span></td>
          </tr>
        </table>
      </div>
      
      <div style="height: 40px;"></div>
    </body>
    </html>
  `;

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top', 'bottom']}>
      {/* Top Bar */}
      <View style={[styles.topBar, { borderBottomColor: colors.border }]}>
        <TouchableOpacity style={styles.iconBtn} onPress={() => router.back()}>
          <Ionicons name="chevron-back" size={28} color={colors.text} />
        </TouchableOpacity>
        <Text style={[styles.topBarTitle, { color: colors.text }]}>Workout History Dashboard</Text>
        <View style={{ width: 28 }} />
      </View>

      {/* Web View */}
      <View style={styles.webviewContainer}>
        <WebView 
          originWhitelist={['*']}
          source={{ html: htmlContent }} 
          style={{ flex: 1, backgroundColor: colors.background }}
          startInLoadingState={true}
          renderLoading={() => (
            <View style={[styles.loadingOverlay, { backgroundColor: colors.background }]}>
              <ActivityIndicator size="large" color={colors.primary} />
            </View>
          )}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  iconBtn: {
    padding: 4,
  },
  topBarTitle: {
    fontSize: 18,
    fontFamily: Fonts.bold,
  },
  webviewContainer: {
    flex: 1,
  },
  loadingOverlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
  }
});
