import React from 'react';
import { StyleSheet, View, Text } from 'react-native';

const COLORS = {
  surface_level_2: '#1E1E1E',
  text_secondary: '#A3A3A3',
  accent_brand: '#FC4C02',
};

interface ActivityMapProps {
  mapCoordinates: { latitude: number; longitude: number }[];
}

const ActivityMap = ({ mapCoordinates }: ActivityMapProps) => {
  return (
    <View style={styles.webPlaceholder}>
      <Text style={styles.placeholderText}>Map View (Native Only)</Text>
      <View style={styles.routePlaceholder}>
        <Text style={styles.coordinatesCount}>{mapCoordinates.length} tracking points</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  webPlaceholder: {
    flex: 1,
    backgroundColor: COLORS.surface_level_2,
    justifyContent: 'center',
    alignItems: 'center',
    width: '100%',
    height: '100%',
  },
  placeholderText: {
    color: COLORS.text_secondary,
    fontSize: 14,
    fontWeight: '600',
  },
  routePlaceholder: {
    marginTop: 8,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 4,
    backgroundColor: 'rgba(252, 76, 2, 0.1)',
  },
  coordinatesCount: {
    color: COLORS.accent_brand,
    fontSize: 12,
  },
});

export default ActivityMap;
