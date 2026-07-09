import React, { useState, useEffect, useRef } from 'react';
import { StyleSheet, View, Text, TouchableOpacity, Alert, Dimensions, Platform } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons, MaterialCommunityIcons, FontAwesome5 } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Fonts } from '@/constants/theme';
import { useTheme } from '@/context/theme';
import * as Location from 'expo-location';
import MapView, { Polyline } from 'react-native-maps';
import Animated, { FadeInUp, FadeInDown, Layout } from 'react-native-reanimated';

const { width, height } = Dimensions.get('window');

function getDistanceFromLatLonInKm(lat1: number, lon1: number, lat2: number, lon2: number) {
  const R = 6371; 
  const dLat = (lat2 - lat1) * (Math.PI / 180);
  const dLon = (lon2 - lon1) * (Math.PI / 180);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * (Math.PI / 180)) * Math.cos(lat2 * (Math.PI / 180)) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

export default function RunningTrackerScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  const styles = makeStyles(colors);
  
  const [hasPermission, setHasPermission] = useState<boolean | null>(null);
  const [isTracking, setIsTracking] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  
  const [routeCoordinates, setRouteCoordinates] = useState<Location.LocationObjectCoords[]>([]);
  const [distanceKm, setDistanceKm] = useState(0); 
  const [elapsedTime, setElapsedTime] = useState(0); 
  const [currentLocation, setCurrentLocation] = useState<Location.LocationObjectCoords | null>(null);
  const [mapType, setMapType] = useState<'standard' | 'satellite' | 'hybrid'>('standard');
  const [gpsAcquired, setGpsAcquired] = useState(false);
  const [showMapTypeSelector, setShowMapTypeSelector] = useState(false);

  const mapRef = useRef<MapView>(null);
  const locationSubscription = useRef<Location.LocationSubscription | null>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    (async () => {
      const { status } = await Location.requestForegroundPermissionsAsync();
      setHasPermission(status === 'granted');
      if (status === 'granted') {
        const location = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.High });
        setCurrentLocation(location.coords);
        setGpsAcquired(true);
      }
    })();
    return () => {
      stopTracking();
    };
  }, []);

  useEffect(() => {
    if (isTracking && !isPaused) {
      timerRef.current = setInterval(() => {
        setElapsedTime(prev => prev + 1);
      }, 1000) as any;
    } else if (timerRef.current) {
      clearInterval(timerRef.current);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isTracking, isPaused]);

  const startTracking = async () => {
    if (!hasPermission) {
      Alert.alert("Permission Denied", "Location permissions are required.");
      return;
    }
    setIsTracking(true);
    setIsPaused(false);
    
    locationSubscription.current = await Location.watchPositionAsync(
      {
        accuracy: Location.Accuracy.BestForNavigation,
        timeInterval: 1000,
        distanceInterval: 1,
      },
      (location) => {
        const newCoord = location.coords;
        setCurrentLocation(newCoord);
        
        setRouteCoordinates(prev => {
          if (prev.length > 0) {
            const lastCoord = prev[prev.length - 1];
            const dist = getDistanceFromLatLonInKm(
              lastCoord.latitude, lastCoord.longitude,
              newCoord.latitude, newCoord.longitude
            );
            setDistanceKm(d => d + dist);
          }
          return [...prev, newCoord];
        });
        
        mapRef.current?.animateToRegion({
          latitude: newCoord.latitude,
          longitude: newCoord.longitude,
          latitudeDelta: 0.002,
          longitudeDelta: 0.002,
        });
      }
    );
  };

  const pauseTracking = () => {
    setIsPaused(true);
    if (locationSubscription.current) {
      locationSubscription.current.remove();
      locationSubscription.current = null;
    }
  };

  const resumeTracking = () => {
    startTracking();
  };

  const stopTracking = () => {
    setIsTracking(false);
    setIsPaused(false);
    if (locationSubscription.current) {
      locationSubscription.current.remove();
      locationSubscription.current = null;
    }
  };

  const finishRun = () => {
    pauseTracking();
    Alert.alert(
      "Run Finished", 
      `Distance: ${distanceKm.toFixed(2)} km\nTime: ${formatTime(elapsedTime)}\nAvg Pace: ${getPace()}`,
      [
        { text: "Discard", onPress: () => { stopTracking(); router.back(); }, style: 'destructive' },
        { text: "Save", onPress: () => { stopTracking(); router.back(); } }
      ]
    );
  };

  const centerMap = () => {
    if (currentLocation && mapRef.current) {
      mapRef.current.animateToRegion({
        latitude: currentLocation.latitude,
        longitude: currentLocation.longitude,
        latitudeDelta: 0.002,
        longitudeDelta: 0.002,
      });
    }
  };

  const formatTime = (seconds: number) => {
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    if (hrs > 0) {
      return `${hrs.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const getPace = () => {
    if (distanceKm === 0) return "--:--";
    const paceSeconds = elapsedTime / distanceKm;
    const mins = Math.floor(paceSeconds / 60);
    const secs = Math.floor(paceSeconds % 60);
    return `${mins}'${secs.toString().padStart(2, '0')}"`;
  };

  return (
    <View style={styles.root}>
      {/* MAP BACKGROUND */}
      <MapView
        ref={mapRef}
        style={styles.map}
        mapType={mapType}
        initialRegion={currentLocation ? {
          latitude: currentLocation.latitude,
          longitude: currentLocation.longitude,
          latitudeDelta: 0.01,
          longitudeDelta: 0.01,
        } : undefined}
        showsUserLocation={true}
        followsUserLocation={isTracking && !isPaused}
        showsCompass={false}
        showsMyLocationButton={false}
        userInterfaceStyle="dark"
      >
        {routeCoordinates.length > 0 && (
          <Polyline
            coordinates={routeCoordinates.map(c => ({ latitude: c.latitude, longitude: c.longitude }))}
            strokeColor={colors.primary}
            strokeWidth={5}
          />
        )}
      </MapView>

      {/* TOP LEFT BUTTON & BADGE */}
      <SafeAreaView style={styles.topContainer} pointerEvents="box-none">
        <TouchableOpacity style={styles.topBackButton} onPress={() => router.back()}>
          <Ionicons name="chevron-down" size={28} color={colors.text} />
        </TouchableOpacity>
        
        <View style={styles.popularBadge}>
          <MaterialCommunityIcons name="fire" size={16} color={colors.primary} />
          <View>
            <Text style={styles.popularBadgeTitle}>SmartFit Tracker</Text>
            <Text style={styles.popularBadgeSub}>Track your performance</Text>
          </View>
        </View>
      </SafeAreaView>

      {/* MAP CONTROLS (RIGHT) */}
      <View style={[styles.mapControls, { bottom: isTracking ? 300 : 250 }]}>
        <TouchableOpacity style={styles.mapControlButton} onPress={() => setShowMapTypeSelector(!showMapTypeSelector)}>
          <MaterialCommunityIcons name="layers-outline" size={24} color={colors.text} />
          <View style={styles.mapControlBadge}><Text style={styles.mapControlBadgeText}>1</Text></View>
        </TouchableOpacity>
        <TouchableOpacity style={styles.mapControlButton}>
          <Text style={styles.mapControlText3D}>3D</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.mapControlButton} onPress={centerMap}>
          <MaterialCommunityIcons name="crosshairs-gps" size={24} color={colors.text} />
        </TouchableOpacity>
      </View>

      {/* MAP TYPE SELECTOR */}
      {showMapTypeSelector && (
        <Animated.View entering={FadeInDown.duration(200)} style={[styles.mapTypeSelector, { bottom: isTracking ? 360 : 310 }]}>
          <Text style={[styles.mapTypeTitle, { color: colors.text }]}>Map Type</Text>
          <View style={styles.mapTypeOptions}>
            {(['standard', 'satellite', 'hybrid'] as const).map((type) => (
              <TouchableOpacity 
                key={type} 
                style={[styles.mapTypeOption, mapType === type && { borderColor: colors.primary }]}
                onPress={() => { setMapType(type); setShowMapTypeSelector(false); }}
              >
                <View style={[styles.mapTypeImage, { backgroundColor: type === 'standard' ? colors.border : '#4a5d23' }]} />
                <Text style={[styles.mapTypeText, { color: mapType === type ? colors.primary : colors.textMuted }]}>
                  {type.charAt(0).toUpperCase() + type.slice(1)}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </Animated.View>
      )}

      {/* BOTTOM SHEET OVERLAY */}
      <View style={styles.bottomSheet}>
        
        {/* GPS Acquired Bar */}
        <View style={[styles.gpsBar, { backgroundColor: gpsAcquired ? colors.primary + '25' : colors.border }]}>
          <MaterialCommunityIcons name={gpsAcquired ? "signal-cellular-3" : "signal-cellular-outline"} size={20} color={gpsAcquired ? colors.primary : colors.textMuted} />
          <Text style={[styles.gpsText, { color: gpsAcquired ? colors.primary : colors.textMuted }]}>
            {gpsAcquired ? 'GPS Ready' : 'Locating GPS...'}
          </Text>
          <View style={{ flex: 1 }} />
          <MaterialCommunityIcons name="satellite-variant" size={18} color={colors.primary} />
        </View>

        {/* Stats Panel */}
        <View style={styles.statsPanel}>
          <View style={styles.statColumn}>
            <Text style={styles.statValueMain}>{formatTime(elapsedTime)}</Text>
            <Text style={styles.statLabelMain}>Time</Text>
          </View>
          <View style={styles.statColumn}>
            <Text style={styles.statValue}>{getPace()}</Text>
            <Text style={styles.statLabel}>Split avg. (/km)</Text>
          </View>
          <View style={styles.statColumn}>
            <Text style={styles.statValue}>{distanceKm.toFixed(2)}</Text>
            <Text style={styles.statLabel}>Distance (km)</Text>
          </View>
        </View>

        {/* Actions Panel */}
        <View style={[styles.actionsPanel, { paddingBottom: insets.bottom > 0 ? insets.bottom : 20 }]}>
          <View style={styles.dragHandle} />
          
          <View style={styles.actionButtonsRow}>
            {/* Left Button */}
            <View style={styles.actionBtnWrapper}>
              <TouchableOpacity style={styles.sideActionBtn}>
                <FontAwesome5 name="shoe-prints" size={20} color={colors.primary} />
                <View style={[styles.checkBadge, { borderColor: colors.background }]}>
                  <MaterialCommunityIcons name="check" size={10} color={colors.background} />
                </View>
              </TouchableOpacity>
              <Text style={styles.actionBtnLabel}>Run</Text>
            </View>

            {/* Center Play/Pause Button */}
            {!isTracking && !isPaused ? (
              <TouchableOpacity style={styles.playButton} onPress={startTracking}>
                <Ionicons name="play" size={36} color={colors.background} style={{ marginLeft: 6 }} />
              </TouchableOpacity>
            ) : isTracking && !isPaused ? (
              <TouchableOpacity style={styles.pauseButton} onPress={pauseTracking}>
                <Ionicons name="square" size={24} color={colors.background} />
              </TouchableOpacity>
            ) : (
              <View style={styles.pausedControls}>
                <TouchableOpacity style={styles.resumeButton} onPress={resumeTracking}>
                  <Text style={[styles.resumeText, { color: colors.background }]}>Resume</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.finishButton} onPress={finishRun}>
                  <Text style={[styles.finishText, { color: colors.text }]}>Finish</Text>
                </TouchableOpacity>
              </View>
            )}

            {/* Right Button */}
            <View style={styles.actionBtnWrapper}>
              <TouchableOpacity style={styles.sideActionBtn}>
                <MaterialCommunityIcons name="map-marker-path" size={24} color={colors.text} />
              </TouchableOpacity>
              <Text style={styles.actionBtnLabel}>Add Route</Text>
            </View>
          </View>
        </View>

      </View>
    </View>
  );
}

function makeStyles(colors: any) {
  return StyleSheet.create({
    root: { flex: 1, backgroundColor: colors.background },
    map: { ...StyleSheet.absoluteFillObject },
    
    // Top UI
    topContainer: {
      position: 'absolute',
      top: 10,
      left: 20,
      right: 20,
      flexDirection: 'row',
      alignItems: 'center',
    },
    topBackButton: {
      width: 44,
      height: 44,
      borderRadius: 22,
      backgroundColor: colors.backgroundSecondary + 'CC', // 80% opacity
      justifyContent: 'center',
      alignItems: 'center',
      borderWidth: 1,
      borderColor: colors.border,
    },
    popularBadge: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: colors.backgroundSecondary + 'CC',
      paddingHorizontal: 16,
      paddingVertical: 8,
      borderRadius: 24,
      marginLeft: 16,
      gap: 10,
      borderWidth: 1,
      borderColor: colors.border,
    },
    popularBadgeTitle: {
      color: colors.text,
      fontFamily: Fonts.bold,
      fontSize: 14,
    },
    popularBadgeSub: {
      color: colors.textMuted,
      fontFamily: Fonts.regular,
      fontSize: 11,
    },

    // Map right controls
    mapControls: {
      position: 'absolute',
      right: 16,
      gap: 12,
    },
    mapControlButton: {
      width: 48,
      height: 48,
      borderRadius: 24,
      backgroundColor: colors.backgroundSecondary + 'CC',
      justifyContent: 'center',
      alignItems: 'center',
      borderWidth: 1,
      borderColor: colors.border,
    },
    mapControlBadge: {
      position: 'absolute',
      top: 0,
      right: 0,
      backgroundColor: colors.primary,
      width: 16,
      height: 16,
      borderRadius: 8,
      justifyContent: 'center',
      alignItems: 'center',
    },
    mapControlBadgeText: {
      color: colors.background,
      fontSize: 10,
      fontWeight: 'bold',
    },
    mapControlText3D: {
      color: colors.text,
      fontFamily: Fonts.bold,
      fontSize: 16,
    },

    // Bottom Sheet
    bottomSheet: {
      position: 'absolute',
      bottom: 0,
      left: 0,
      right: 0,
      borderTopLeftRadius: 24,
      borderTopRightRadius: 24,
      overflow: 'hidden',
      borderWidth: 1,
      borderColor: colors.border,
      backgroundColor: colors.backgroundSecondary,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: -5 },
      shadowOpacity: 0.3,
      shadowRadius: 10,
      elevation: 20,
    },
    
    gpsBar: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 20,
      paddingVertical: 12,
      gap: 8,
    },
    gpsText: {
      fontFamily: Fonts.bold,
      fontSize: 14,
      letterSpacing: 0.5,
    },

    statsPanel: {
      backgroundColor: colors.backgroundSecondary,
      flexDirection: 'row',
      paddingVertical: 24,
      paddingHorizontal: 10,
      justifyContent: 'space-between',
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },
    statColumn: {
      flex: 1,
      alignItems: 'center',
    },
    statValueMain: {
      color: colors.text,
      fontFamily: Fonts.bold,
      fontSize: 32,
    },
    statLabelMain: {
      color: colors.textMuted,
      fontFamily: Fonts.medium,
      fontSize: 13,
      marginTop: 4,
    },
    statValue: {
      color: colors.text,
      fontFamily: Fonts.bold,
      fontSize: 24,
      marginTop: 8,
    },
    statLabel: {
      color: colors.textMuted,
      fontFamily: Fonts.medium,
      fontSize: 12,
      marginTop: 4,
    },

    actionsPanel: {
      backgroundColor: colors.background,
      paddingTop: 12,
    },
    dragHandle: {
      width: 40,
      height: 4,
      backgroundColor: colors.border,
      borderRadius: 2,
      alignSelf: 'center',
      marginBottom: 20,
    },
    actionButtonsRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-around',
      paddingHorizontal: 20,
      height: 100,
    },
    actionBtnWrapper: {
      alignItems: 'center',
      width: 80,
    },
    sideActionBtn: {
      width: 60,
      height: 60,
      borderRadius: 30,
      backgroundColor: colors.backgroundSecondary,
      justifyContent: 'center',
      alignItems: 'center',
      marginBottom: 8,
      borderWidth: 1,
      borderColor: colors.border,
    },
    checkBadge: {
      position: 'absolute',
      top: 0,
      right: 0,
      backgroundColor: colors.primary,
      width: 18,
      height: 18,
      borderRadius: 9,
      justifyContent: 'center',
      alignItems: 'center',
      borderWidth: 2,
    },
    actionBtnLabel: {
      color: colors.textMuted,
      fontFamily: Fonts.medium,
      fontSize: 12,
    },
    
    playButton: {
      width: 86,
      height: 86,
      borderRadius: 43,
      backgroundColor: colors.primary,
      justifyContent: 'center',
      alignItems: 'center',
      shadowColor: colors.primary,
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.4,
      shadowRadius: 12,
      elevation: 8,
    },
    pauseButton: {
      width: 86,
      height: 86,
      borderRadius: 43,
      backgroundColor: colors.primary,
      justifyContent: 'center',
      alignItems: 'center',
      shadowColor: colors.primary,
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.4,
      shadowRadius: 12,
      elevation: 8,
    },
    pausedControls: {
      flexDirection: 'row',
      gap: 16,
    },
    resumeButton: {
      backgroundColor: colors.primary,
      paddingVertical: 16,
      paddingHorizontal: 30,
      borderRadius: 30,
      shadowColor: colors.primary,
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.4,
      shadowRadius: 10,
      elevation: 6,
    },
    resumeText: {
      fontFamily: Fonts.bold,
      fontSize: 16,
      letterSpacing: 0.5,
    },
    finishButton: {
      backgroundColor: colors.backgroundSecondary,
      paddingVertical: 16,
      paddingHorizontal: 30,
      borderRadius: 30,
      borderWidth: 1,
      borderColor: colors.border,
    },
    finishText: {
      fontFamily: Fonts.bold,
      fontSize: 16,
      letterSpacing: 0.5,
    },
    
    // Map Type Selector
    mapTypeSelector: {
      position: 'absolute',
      right: 70,
      backgroundColor: colors.backgroundSecondary,
      padding: 16,
      borderRadius: 16,
      borderWidth: 1,
      borderColor: colors.border,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.3,
      shadowRadius: 8,
      elevation: 10,
      width: 120,
    },
    mapTypeTitle: {
      fontFamily: Fonts.bold,
      fontSize: 14,
      marginBottom: 12,
      textAlign: 'center',
    },
    mapTypeOptions: {
      gap: 12,
    },
    mapTypeOption: {
      borderWidth: 2,
      borderColor: 'transparent',
      borderRadius: 8,
      padding: 4,
      alignItems: 'center',
    },
    mapTypeImage: {
      width: '100%',
      height: 40,
      borderRadius: 6,
      marginBottom: 6,
    },
    mapTypeText: {
      fontFamily: Fonts.medium,
      fontSize: 12,
    },
  });
}
