import React, { useMemo } from 'react';
import { View, StyleSheet, Dimensions } from 'react-native';
import { LineChart } from 'react-native-gifted-charts';

const { width } = Dimensions.get('window');

interface ActivityChartProps {
  data: number[];
  labels: string[];
  color: string;
  accentColor: string;
  label: string;
  unit?: string;
  isDark: boolean;
  textColor: string;
  mutedColor: string;
}

const ActivityChart: React.FC<ActivityChartProps> = ({
  data,
  labels,
  color,
  accentColor,
  label,
  unit = '',
  isDark,
  textColor,
  mutedColor,
}) => {
  const chartWidth = width - 80;

  const chartData = useMemo(() => {
    return data.map((value, index) => ({
      value,
      label: labels[index] || '',
      dataPointText: value > 0 ? (value >= 1000 ? `${(value / 1000).toFixed(1)}k` : value.toString()) : '',
    }));
  }, [data, labels]);

  const maxValue = Math.max(...data, 10); // Ensure at least 10 for Y axis scale

  return (
    <View style={styles.container}>
      <LineChart
        data={chartData}
        width={chartWidth}
        height={160}
        thickness={3}
        color={color}
        hideDataPoints={false}
        dataPointsColor={color}
        dataPointsRadius={4}
        hideRules={true}
        yAxisThickness={0}
        xAxisThickness={0}
        yAxisTextStyle={{ color: mutedColor, fontSize: 10 }}
        xAxisLabelTextStyle={{ color: mutedColor, fontSize: 10, textAlign: 'center' }}
        maxValue={maxValue}
        noOfSections={3}
        formatYLabel={(val) => (Number(val) >= 1000 ? `${(Number(val) / 1000).toFixed(0)}k` : val)}
        areaChart
        startFillColor={color}
        endFillColor={color}
        startOpacity={0.4}
        endOpacity={0.0}
        spacing={chartWidth / Math.max(chartData.length - 1, 1)}
        initialSpacing={10}
        isAnimated
        animationDuration={800}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingVertical: 10,
    alignItems: 'center',
    marginLeft: -10,
  },
});

export default ActivityChart;
