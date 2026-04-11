import React from 'react';
import MapView, { Polyline } from 'react-native-maps';
import { StyleSheet } from 'react-native';

const COLORS = {
  accent_brand: '#FC4C02',
};

const customMapStyle = [
  { elementType: 'geometry', stylers: [{ color: '#242f3e' }] },
  { elementType: 'labels.text.stroke', stylers: [{ color: '#242f3e' }] },
  { elementType: 'labels.text.fill', stylers: [{ color: '#746855' }] },
  {
    featureType: 'water',
    elementType: 'geometry',
    stylers: [{ color: '#17263c' }],
  },
];

interface ActivityMapProps {
  mapCoordinates: { latitude: number; longitude: number }[];
}

const ActivityMap = ({ mapCoordinates }: ActivityMapProps) => {
  return (
    <MapView
      style={styles.map}
      customMapStyle={customMapStyle}
      initialRegion={{
        latitude: 33.905,
        longitude: -5.54,
        latitudeDelta: 0.05,
        longitudeDelta: 0.05,
      }}
      scrollEnabled={false}
      zoomEnabled={false}
      pitchEnabled={false}
      rotateEnabled={false}
    >
      <Polyline
        coordinates={mapCoordinates}
        strokeColor={COLORS.accent_brand}
        strokeWidth={3}
      />
    </MapView>
  );
};

const styles = StyleSheet.create({
  map: {
    width: '100%',
    height: '100%',
  },
});

export default ActivityMap;
