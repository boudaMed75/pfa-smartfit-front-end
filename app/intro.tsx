import { Colors } from '@/constants/theme';
import { useRouter } from 'expo-router';
import React, { useEffect } from 'react';
import {
    Animated,
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from 'react-native';

export default function IntroScreen() {
  const router = useRouter();
  const fadeAnim = React.useRef(new Animated.Value(0)).current;
  const slideAnim = React.useRef(new Animated.Value(50)).current;
  const scaleAnim = React.useRef(new Animated.Value(0.8)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 1000,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 1000,
        useNativeDriver: true,
      }),
      Animated.timing(scaleAnim, {
        toValue: 1,
        duration: 1200,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  const handleGetStarted = () => {
    router.replace('/profile-selection');
  };

  return (
    <View style={styles.container}>
      {/* Animated Background Elements */}
      <View style={styles.backgroundContainer}>
        <View style={[styles.circle, styles.circle1]} />
        <View style={[styles.circle, styles.circle2]} />
        <View style={[styles.circle, styles.circle3]} />
        <View style={[styles.circle, styles.circle4]} />
        <View style={[styles.circle, styles.circle5]} />
        
        {/* Glow effect */}
        <View style={[styles.glow, styles.glowTop]} />
        <View style={[styles.glow, styles.glowBottom]} />
      </View>

      {/* Content */}
      <Animated.View 
        style={[
          styles.content,
          {
            opacity: fadeAnim,
            transform: [
              { translateY: slideAnim },
              { scale: scaleAnim }
            ]
          }
        ]}
      >
        {/* Logo with Glow */}
        <TouchableOpacity 
          style={styles.logoContainer}
          onPress={handleGetStarted}
          activeOpacity={0.9}
        >
          <View style={styles.logoBgGlow} />
          <View style={styles.logoBg}>
            <View style={styles.logo}>
              <Text style={styles.logoText}>F</Text>
            </View>
          </View>
        </TouchableOpacity>

        {/* Title Section */}
        <View style={styles.titleContainer}>
          <Text style={styles.title}>FitSphere</Text>
          <Text style={styles.subtitle}>Smart Fitness Coach AI</Text>
        </View>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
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
    width: 400,
    height: 400,
    top: -180,
    left: -120,
    borderWidth: 1.5,
    borderColor: '#00ff8810',
    opacity: 0.35,
  },
  circle2: {
    width: 280,
    height: 280,
    top: 120,
    right: -100,
    borderWidth: 1,
    borderColor: '#00ff8815',
    opacity: 0.25,
  },
  circle3: {
    width: 220,
    height: 220,
    bottom: 60,
    left: 20,
    borderWidth: 1,
    borderColor: '#00ff8810',
    opacity: 0.2,
  },
  circle4: {
    width: 180,
    height: 180,
    bottom: 220,
    right: 60,
    borderWidth: 1,
    borderColor: '#00ff880a',
    opacity: 0.15,
  },
  circle5: {
    width: 150,
    height: 150,
    top: 300,
    right: 30,
    borderWidth: 0.5,
    borderColor: '#00ff8808',
    opacity: 0.12,
  },
  glow: {
    position: 'absolute',
    borderRadius: 999,
  },
  glowTop: {
    width: 400,
    height: 400,
    top: -120,
    right: -100,
    backgroundColor: '#00ff8808',
    borderRadius: 999,
    shadowColor: '#00ff88',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.2,
    shadowRadius: 80,
    elevation: 25,
  },
  glowBottom: {
    width: 350,
    height: 350,
    bottom: -80,
    left: -80,
    backgroundColor: '#00ff8806',
    borderRadius: 999,
    shadowColor: '#00ff88',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.12,
    shadowRadius: 70,
    elevation: 20,
  },
  content: {
    alignItems: 'center',
    paddingHorizontal: 24,
    zIndex: 1,
    flex: 1,
    justifyContent: 'center',
  },
  logoContainer: {
    position: 'relative',
    marginBottom: 40,
  },
  logoBgGlow: {
    position: 'absolute',
    width: 280,
    height: 280,
    borderRadius: 140,
    backgroundColor: '#00ff88',
    opacity: 0.08,
    top: -30,
    left: -30,
    shadowColor: '#00ff88',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.6,
    shadowRadius: 80,
    elevation: 30,
  },
  logoBg: {
    width: 220,
    height: 220,
    borderRadius: 110,
    padding: 3,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#00ff88',
    shadowColor: '#00ff88',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 60,
    elevation: 25,
  },
  logo: {
    width: '100%',
    height: '100%',
    borderRadius: 107,
    backgroundColor: Colors.dark.background,
    justifyContent: 'center',
    alignItems: 'center',
  },
  logoText: {
    fontSize: 100,
    fontWeight: '900',
    color: '#00ff88',
    letterSpacing: -3,
  },
  titleContainer: {
    alignItems: 'center',
  },
  title: {
    fontSize: 36,
    fontWeight: '900',
    color: Colors.dark.text,
    letterSpacing: -0.5,
    marginBottom: 6,
  },
  subtitle: {
    fontSize: 14,
    color: Colors.dark.textSecondary,
    fontWeight: '500',
    letterSpacing: 0.3,
  },
});
