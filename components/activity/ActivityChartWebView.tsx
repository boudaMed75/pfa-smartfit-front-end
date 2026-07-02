import React, { useRef, useEffect } from 'react';
import { View, StyleSheet, Dimensions } from 'react-native';
import WebView from 'react-native-webview';

const { width } = Dimensions.get('window');

interface ActivityChartWebViewProps {
  data: number[];
  labels: string[];
  color: string;
  accentColor: string;
  label: string;
  unit?: string;
  isDark: boolean;
  backgroundColor: string;
  textColor: string;
  mutedColor: string;
  height?: number;
}

const ActivityChartWebView: React.FC<ActivityChartWebViewProps> = ({
  data,
  labels,
  color,
  accentColor,
  label,
  unit = '',
  isDark,
  backgroundColor,
  textColor,
  mutedColor,
  height = 160,
}) => {
  const chartWidth = width - 48;

  const htmlContent = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0" />
  <script src="https://cdn.jsdelivr.net/npm/chart.js@4.4.2/dist/chart.umd.min.js"></script>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    html, body {
      width: 100%;
      height: 100%;
      background: transparent;
      overflow: hidden;
    }
    canvas { display: block; }
  </style>
</head>
<body>
<canvas id="chart"></canvas>
<script>
  const ctx = document.getElementById('chart').getContext('2d');
  const data = ${JSON.stringify(data)};
  const labels = ${JSON.stringify(labels)};
  const color = '${color}';
  const accentColor = '${accentColor}';
  const textColor = '${textColor}';
  const mutedColor = '${mutedColor}';
  const unit = '${unit}';

  // Create gradient
  const grad = ctx.createLinearGradient(0, 0, 0, ${height});
  grad.addColorStop(0, color + 'AA');
  grad.addColorStop(0.6, color + '33');
  grad.addColorStop(1, color + '00');

  const chart = new Chart(ctx, {
    type: 'line',
    data: {
      labels: labels,
      datasets: [{
        label: '${label}',
        data: data,
        fill: true,
        backgroundColor: grad,
        borderColor: color,
        borderWidth: 2.5,
        tension: 0.45,
        pointRadius: data.map(v => v > 0 ? 4 : 0),
        pointHoverRadius: 7,
        pointBackgroundColor: color,
        pointBorderColor: '#ffffff',
        pointBorderWidth: 2,
        pointHoverBackgroundColor: accentColor,
        pointHoverBorderColor: '#ffffff',
        pointHoverBorderWidth: 2.5,
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      animation: {
        duration: 900,
        easing: 'easeInOutQuart',
      },
      interaction: {
        mode: 'index',
        intersect: false,
      },
      plugins: {
        legend: { display: false },
        tooltip: {
          backgroundColor: '${isDark ? 'rgba(28,28,30,0.95)' : 'rgba(255,255,255,0.95)'}',
          borderColor: color,
          borderWidth: 1,
          titleColor: textColor,
          bodyColor: mutedColor,
          padding: 10,
          cornerRadius: 10,
          callbacks: {
            label: function(ctx) {
              const val = ctx.raw;
              return ' ' + (val >= 1000 ? (val/1000).toFixed(1) + 'k' : val) + (unit ? ' ' + unit : '');
            }
          }
        },
      },
      scales: {
        x: {
          grid: { display: false },
          border: { display: false },
          ticks: {
            color: mutedColor,
            font: { size: 10, family: 'system-ui' },
            maxRotation: 0,
            autoSkip: true,
            maxTicksLimit: 6,
          }
        },
        y: {
          display: true,
          position: 'right',
          grid: {
            color: '${isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)'}',
            drawBorder: false,
          },
          border: { display: false, dash: [4, 4] },
          ticks: {
            color: mutedColor,
            font: { size: 10, family: 'system-ui' },
            maxTicksLimit: 3,
            callback: function(val) {
              return val >= 1000 ? (val/1000).toFixed(0) + 'k' : val;
            }
          }
        }
      }
    }
  });

  // Tap interaction to show tooltip
  document.getElementById('chart').addEventListener('click', function(e) {
    const rect = e.target.getBoundingClientRect();
    const point = { x: e.clientX - rect.left, y: e.clientY - rect.top };
    const elements = chart.getElementsAtEventForMode(e, 'index', { intersect: false }, false);
    if (elements.length > 0) {
      const idx = elements[0].index;
      window.ReactNativeWebView && window.ReactNativeWebView.postMessage(JSON.stringify({ type: 'tap', index: idx }));
    }
  });
</script>
</body>
</html>
`;

  return (
    <View style={[styles.container, { height, width: chartWidth }]}>
      <WebView
        source={{ html: htmlContent }}
        style={[styles.webview, { backgroundColor: 'transparent' }]}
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
    overflow: 'hidden',
    borderRadius: 8,
  },
  webview: {
    flex: 1,
    backgroundColor: 'transparent',
  },
});

export default ActivityChartWebView;
