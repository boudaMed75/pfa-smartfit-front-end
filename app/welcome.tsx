import { globalStyles } from '@/constants/globalStyles';
import { Colors } from '@/constants/theme';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import Animated, { FadeIn, FadeInDown, ZoomIn } from 'react-native-reanimated';
import React from 'react';
import {
  Dimensions,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const { width, height } = Dimensions.get('window');

const IMAGES = [
  'https://images.unsplash.com/photo-1581009146145-b5ef050c2e1e?q=80&w=300&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?q=80&w=300&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1526506190301-3ddf28a7e0ad?q=80&w=300&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1548690312-e3b507d8c110?q=80&w=300&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1605296867304-46d5465a13f1?q=80&w=300&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1583454110551-21f2fa2afe61?q=80&w=300&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1571019614242-c5c5dee9f50b?q=80&w=300&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?q=80&w=300&auto=format&fit=crop',
];

const COLUMNS = [
  [
    { uri: IMAGES[0], height: 120 },
    { uri: IMAGES[1], height: 180 },
    { uri: IMAGES[2], height: 150 },
  ],
  [
    { uri: IMAGES[3], height: 80 },
    { uri: IMAGES[4], height: 160 },
    { uri: IMAGES[5], height: 180 },
  ],
  [
    { uri: IMAGES[6], height: 160 },
    { uri: IMAGES[7], height: 140 },
    { uri: IMAGES[0], height: 130 },
  ],
  [
    { uri: IMAGES[2], height: 110 },
    { uri: IMAGES[3], height: 150 },
    { uri: IMAGES[4], height: 160 },
  ],
];

type AnimatedTouchableProps = {
  onPress: () => void;
  style?: any;
  children: React.ReactNode;
  delay?: number;
};

const AnimatedTouchable = ({ onPress, style, children, delay = 0 }: AnimatedTouchableProps) => (
  <Animated.View entering={ZoomIn.delay(delay).springify().damping(15)}>
    <TouchableOpacity
      onPress={onPress}
      style={style}
      activeOpacity={0.8}
    >
      {children}
    </TouchableOpacity>
  </Animated.View>
);

export default function WelcomeScreen() {
  const router = useRouter();

  return (
    <View style={globalStyles.root}>
      {/* Bouton de langue flottant */}
      <SafeAreaView edges={['top']} style={styles.floatingTopRight}>
        <Animated.View entering={FadeIn.delay(300).duration(400)}>
          <TouchableOpacity style={styles.langButton}>
            <Text style={styles.langEmoji}>🇺🇸</Text>
          </TouchableOpacity>
        </Animated.View>
      </SafeAreaView>

      {/* Background Elements du thème Coach */}
      <View style={styles.backgroundContainer}>
        <View style={[styles.circle, styles.circle1]} />
        <View style={[styles.circle, styles.circle2]} />
        <View style={[styles.circle, styles.circle3]} />
        <View style={[styles.glow, styles.glowRight]} />
      </View>

      {/* Grille d’images animée */}
      <View style={styles.gridContainer}>
        {COLUMNS.map((column, colIndex) => (
          <Animated.View
            key={colIndex}
            style={styles.column}
            entering={FadeInDown.delay(colIndex * 150).springify().damping(20).stiffness(120)}
          >
            {column.map((img, imgIndex) => (
              <Image
                key={`${colIndex}-${imgIndex}`}
                source={{ uri: img.uri }}
                style={[styles.image, { height: img.height }]}
                contentFit="cover"
              />
            ))}
          </Animated.View>
        ))}

        {/* Dégradé de fondu en bas */}
        <LinearGradient
          colors={['transparent', '#000000']}
          style={styles.bottomFade}
          pointerEvents="none"
        />
      </View>

      {/* Contenu du bas */}
      <SafeAreaView edges={['bottom']} style={styles.bottomSection}>
        <View style={styles.textContent}>
          <Animated.Text
            style={[globalStyles.titleLarge, { fontStyle: 'italic', textAlign: 'center' }]}
            entering={ZoomIn.delay(600).springify().damping(12)}
          >
            Lift more.{'\n'}Get stronger!
          </Animated.Text>
        </View>

        <View style={globalStyles.actionContainer}>
          <AnimatedTouchable
            onPress={() => router.push('/onboarding/gender')}
            style={[globalStyles.primaryButton, { backgroundColor: Colors.dark.primary }]}
            delay={800}
          >
            <Text style={[globalStyles.primaryButtonText, { color: '#000' }]}>GET STARTED</Text>
          </AnimatedTouchable>

          <AnimatedTouchable
            onPress={() => router.push('/login1')}
            style={globalStyles.secondaryButton}
            delay={1000}
          >
            <Text style={globalStyles.secondaryButtonText}>
              I already have an account
            </Text>
          </AnimatedTouchable>
        </View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  floatingTopRight: {
    position: 'absolute',
    top: 10,
    right: 20,
    zIndex: 10,
  },
  langButton: {
    backgroundColor: '#1E1E1E',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 16,
  },
  langEmoji: {
    fontSize: 18,
  },
  gridContainer: {
    height: height * 0.55,
    flexDirection: 'row',
    paddingHorizontal: 5,
    gap: 8,
    overflow: 'hidden',
    position: 'relative',
    marginTop: -20,
  },
  column: {
    flex: 1,
    gap: 8,
    paddingTop: 10,
  },
  image: {
    width: '100%',
    borderRadius: 8,
    backgroundColor: '#111111',
  },
  bottomFade: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 80,
  },
  backgroundContainer: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 0,
    backgroundColor: Colors.dark.background,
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
  bottomSection: {
    flex: 1,
    justifyContent: 'space-between',
    paddingHorizontal: 30,
    paddingBottom: Platform.OS === 'ios' ? 10 : 30,
  },
  textContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});