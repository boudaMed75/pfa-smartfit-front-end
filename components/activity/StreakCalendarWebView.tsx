import React from 'react';
import { View, StyleSheet, Dimensions } from 'react-native';
import WebView from 'react-native-webview';

const { width } = Dimensions.get('window');

interface StreakCalendarWebViewProps {
  workoutDays: number[]; // Day-of-month numbers with workouts
  totalWorkouts: number;
  currentStreak: number;
  isDark: boolean;
  backgroundColor: string;
  primaryColor: string;
  textColor: string;
  mutedColor: string;
  cardColor: string;
  borderColor: string;
}

const StreakCalendarWebView: React.FC<StreakCalendarWebViewProps> = ({
  workoutDays,
  totalWorkouts,
  currentStreak,
  isDark,
  backgroundColor,
  primaryColor,
  textColor,
  mutedColor,
  cardColor,
  borderColor,
}) => {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth();
  const today = now.getDate();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const monthName = now.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

  const htmlContent = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0" />
  <style>
    @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap');

    * { margin: 0; padding: 0; box-sizing: border-box; -webkit-tap-highlight-color: transparent; }
    html, body {
      background: transparent;
      font-family: 'Inter', -apple-system, sans-serif;
      color: ${textColor};
      overflow: hidden;
      width: 100%;
    }

    .container {
      padding: 0px 4px 8px 4px;
    }

    /* ── Stats row ── */
    .stats-row {
      display: flex;
      gap: 12px;
      margin-bottom: 20px;
    }
    .stat-card {
      flex: 1;
      background: ${isDark ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.03)'};
      border: 1px solid ${isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.07)'};
      border-radius: 16px;
      padding: 14px 16px;
      display: flex;
      align-items: center;
      gap: 12px;
      backdrop-filter: blur(10px);
    }
    .stat-icon {
      width: 40px;
      height: 40px;
      border-radius: 12px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 20px;
      background: linear-gradient(135deg, ${primaryColor}22, ${primaryColor}44);
      flex-shrink: 0;
    }
    .stat-info { display: flex; flex-direction: column; gap: 2px; }
    .stat-label { font-size: 11px; color: ${mutedColor}; font-weight: 500; letter-spacing: 0.5px; }
    .stat-value { font-size: 22px; font-weight: 800; color: ${textColor}; line-height: 1; }
    .stat-unit { font-size: 12px; color: ${mutedColor}; font-weight: 500; }

    /* ── Calendar ── */
    .calendar-wrapper {
      background: ${isDark ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.02)'};
      border: 1px solid ${isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)'};
      border-radius: 20px;
      padding: 16px;
      overflow: hidden;
    }

    .day-headers {
      display: grid;
      grid-template-columns: repeat(7, 1fr);
      margin-bottom: 10px;
    }
    .day-header {
      text-align: center;
      font-size: 11px;
      font-weight: 600;
      color: ${mutedColor};
      letter-spacing: 0.5px;
      padding: 4px 0;
    }

    .calendar-grid {
      display: grid;
      grid-template-columns: repeat(7, 1fr);
      gap: 5px;
    }

    .day-cell {
      aspect-ratio: 1;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 13px;
      font-weight: 500;
      color: ${textColor};
      cursor: pointer;
      transition: all 0.2s ease;
      position: relative;
    }

    .day-cell.empty { background: transparent; }

    .day-cell.regular {
      border: 1px solid ${isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.08)'};
      color: ${isDark ? 'rgba(255,255,255,0.5)' : 'rgba(0,0,0,0.4)'};
    }

    .day-cell.today {
      border: 2px solid ${primaryColor};
      color: ${primaryColor};
      font-weight: 700;
      box-shadow: 0 0 12px ${primaryColor}44;
    }

    .day-cell.workout {
      background: linear-gradient(135deg, ${primaryColor}, ${primaryColor}CC);
      border: none;
      color: ${isDark ? '#000' : '#000'};
      font-weight: 700;
      box-shadow: 0 4px 15px ${primaryColor}55;
      animation: pulse 2.5s infinite ease-in-out;
    }

    .day-cell.workout.today {
      background: linear-gradient(135deg, ${primaryColor}, ${primaryColor}EE);
      box-shadow: 0 0 20px ${primaryColor}66, 0 4px 15px ${primaryColor}55;
    }

    .workout-icon {
      font-size: 14px;
    }

    @keyframes pulse {
      0%, 100% { transform: scale(1); box-shadow: 0 4px 15px ${primaryColor}55; }
      50% { transform: scale(1.05); box-shadow: 0 6px 20px ${primaryColor}77; }
    }

    /* ── Streak flame row ── */
    .streak-flame-row {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      margin-top: 16px;
      padding: 12px;
      background: linear-gradient(135deg, ${primaryColor}11, ${primaryColor}22);
      border: 1px solid ${primaryColor}33;
      border-radius: 16px;
    }
    .flame {
      font-size: 28px;
      animation: flicker 1.5s infinite alternate;
    }
    @keyframes flicker {
      from { transform: scale(1) rotate(-3deg); }
      to { transform: scale(1.1) rotate(3deg); filter: brightness(1.2); }
    }
    .streak-text {
      font-size: 16px;
      font-weight: 700;
      color: ${textColor};
    }
    .streak-highlight {
      color: ${primaryColor};
    }
  </style>
</head>
<body>
<div class="container">

  <!-- Stats Row -->
  <div class="stats-row">
    <div class="stat-card">
      <div class="stat-icon">🏋️</div>
      <div class="stat-info">
        <span class="stat-label">WORKOUTS</span>
        <span class="stat-value">${totalWorkouts}</span>
        <span class="stat-unit">this month</span>
      </div>
    </div>
    <div class="stat-card">
      <div class="stat-icon">🔥</div>
      <div class="stat-info">
        <span class="stat-label">STREAK</span>
        <span class="stat-value">${currentStreak}</span>
        <span class="stat-unit">weeks active</span>
      </div>
    </div>
  </div>

  <!-- Calendar -->
  <div class="calendar-wrapper">
    <div class="day-headers">
      ${['M','T','W','T','F','S','S'].map(d => `<div class="day-header">${d}</div>`).join('')}
    </div>
    <div class="calendar-grid" id="grid"></div>
  </div>

  <!-- Streak flame -->
  <div class="streak-flame-row">
    <div class="flame">🔥</div>
    <div class="streak-text">
      <span class="streak-highlight">${currentStreak} week</span> training streak — Keep it up!
    </div>
  </div>

</div>

<script>
  const year = ${year};
  const month = ${month};
  const today = ${today};
  const daysInMonth = ${daysInMonth};
  const workoutDays = new Set(${JSON.stringify(workoutDays)});

  const grid = document.getElementById('grid');

  // First day offset (Monday-based)
  const firstDay = new Date(year, month, 1).getDay();
  const offset = (firstDay + 6) % 7;

  // Empty cells
  for (let i = 0; i < offset; i++) {
    const cell = document.createElement('div');
    cell.className = 'day-cell empty';
    grid.appendChild(cell);
  }

  // Day cells
  for (let d = 1; d <= daysInMonth; d++) {
    const cell = document.createElement('div');
    const isWorkout = workoutDays.has(d);
    const isToday = d === today;

    let cls = 'day-cell';
    if (isWorkout) cls += ' workout';
    else if (isToday) cls += ' today';
    else cls += ' regular';
    if (isToday && isWorkout) cls += ' today';

    cell.className = cls;

    if (isWorkout) {
      cell.innerHTML = '<span class="workout-icon">⚡</span>';
    } else {
      cell.textContent = d;
    }

    // Stagger animation
    cell.style.animationDelay = (d * 30) + 'ms';
    grid.appendChild(cell);
  }
</script>
</body>
</html>
`;

  return (
    <View style={styles.container}>
      <WebView
        source={{ html: htmlContent }}
        style={styles.webview}
        scrollEnabled={false}
        overScrollMode="never"
        showsVerticalScrollIndicator={false}
        showsHorizontalScrollIndicator={false}
        originWhitelist={['*']}
        javaScriptEnabled
        domStorageEnabled
        setBuiltInZoomControls={false}
        setDisplayZoomControls={false}
        scalesPageToFit={false}
        opaque={false}
        backgroundColor="transparent"
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: width - 40,
    height: 380,
    overflow: 'hidden',
    borderRadius: 4,
  },
  webview: {
    flex: 1,
    backgroundColor: 'transparent',
  },
});

export default StreakCalendarWebView;
