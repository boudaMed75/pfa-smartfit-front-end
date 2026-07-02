import { Colors } from '@/constants/theme';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import React from 'react';
import {
    Animated,
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';

type UserRole = 'sportif' | 'coach';

export default function ProfileSelectionScreen() {
  const router = useRouter();
  const [selectedRole, setSelectedRole] = React.useState<UserRole | null>(null);
  const fadeAnim = React.useRef(new Animated.Value(0)).current;
  const slideAnim = React.useRef(new Animated.Value(30)).current;

  React.useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 800,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  const handleRoleSelect = (role: UserRole) => {
    setSelectedRole(role);
  };

  const handleContinue = async () => {
    if (selectedRole) {
      try {
        await AsyncStorage.setItem('selectedRole', selectedRole);
        router.push('/auth/login');
      } catch (error) {
        console.error('Error saving role:', error);
        router.push('/auth/login');
      }
    }
  };

  const RoleCard = ({ 
    role, 
    title, 
    description, 
    icon,
    isSelected 
  }: { 
    role: UserRole;
    title: string;
    description: string;
    icon: string;
    isSelected: boolean;
  }) => (
    <TouchableOpacity
      style={[styles.card, isSelected && styles.cardSelected]}
      onPress={() => handleRoleSelect(role)}
      activeOpacity={0.7}
    >
      <View
        style={[styles.cardGradient, isSelected && styles.cardGradientSelected]}
      >
        <View style={styles.iconContainer}>
          <View style={[styles.iconBg, isSelected && styles.iconBgSelected]}>
            <MaterialCommunityIcons
              name={icon as any}
              size={56}
              color={isSelected ? '#00ff88' : Colors.dark.primary}
            />
          </View>
        </View>

        <Text style={[styles.cardTitle, isSelected && styles.cardTitleSelected]}>
          {title}
        </Text>
        <Text style={styles.cardDescription}>
          {description}
        </Text>

        {isSelected && (
          <View style={styles.checkmarkContainer}>
            <MaterialCommunityIcons
              name="check-circle"
              size={28}
              color="#00ff88"
            />
          </View>
        )}
      </View>
    </TouchableOpacity>
  );

  return (
    <View
      style={styles.container}
    >
      {/* Background Elements */}
      <View style={styles.backgroundContainer}>
        <View style={[styles.circle, styles.circle1]} />
        <View style={[styles.circle, styles.circle2]} />
        <View style={[styles.circle, styles.circle3]} />
        <View style={[styles.glow, styles.glowRight]} />
      </View>

      <SafeAreaView style={styles.safeArea}>
        <ScrollView 
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <Animated.View 
            style={[
              styles.content,
              {
                opacity: fadeAnim,
                transform: [{ translateY: slideAnim }]
              }
            ]}
          >
            {/* Header */}
            <View style={styles.header}>
              <View style={styles.decorTopContainer}>
                <View style={styles.decorLine} />
                <Text style={styles.decorText}>REJOIGNEZ-NOUS</Text>
                <View style={styles.decorLine} />
              </View>
              
              <Text style={styles.title}>Bienvenue</Text>
              <Text style={styles.subtitle}>Sélectionnez votre profil</Text>
            </View>

            {/* Role Cards */}
            <View style={styles.cardsContainer}>
              <RoleCard
                role="sportif"
                title="SPORTIF"
                description="Je veux m'entraîner et progresser"
                icon="dumbbell"
                isSelected={selectedRole === 'sportif'}
              />
              <RoleCard
                role="coach"
                title="COACH"
                description="Je veux coacher et partager mon expertise"
                icon="human-greeting-variant"
                isSelected={selectedRole === 'coach'}
              />
            </View>

            {/* Info Text */}
            <Text style={styles.infoText}>
              Vous pouvez changer votre rôle ultérieurement dans les paramètres
            </Text>
          </Animated.View>
        </ScrollView>

        {/* Continue Button - Fixed at bottom */}
        <View style={styles.buttonContainer}>
          <TouchableOpacity
            style={[
              styles.continueButton,
              !selectedRole && styles.continueButtonDisabled,
            ]}
            onPress={handleContinue}
            disabled={!selectedRole}
            activeOpacity={0.8}
          >
            <View
              style={[
                styles.buttonGradient,
                selectedRole ? styles.buttonGradientActive : styles.buttonGradientInactive
              ]}
            >
              <View style={styles.buttonContent}>
                <Text style={styles.continueButtonText}>Continuer</Text>
                <MaterialCommunityIcons 
                  name="arrow-right" 
                  size={20} 
                  color={selectedRole ? '#0a0e27' : '#0a0e27'}
                />
              </View>
            </View>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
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
  safeArea: {
    flex: 1,
    zIndex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  content: {
    flex: 1,
    justifyContent: 'space-between',
  },
  decorTopContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 16,
  },
  decorLine: {
    width: 28,
    height: 1,
    backgroundColor: '#00ff88',
    opacity: 0.4,
  },
  decorText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#00ff88',
    letterSpacing: 2,
  },
  header: {
    alignItems: 'center',
    marginBottom: 36,
  },
  title: {
    fontSize: 38,
    fontWeight: '900',
    color: Colors.dark.text,
    marginBottom: 6,
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 15,
    color: Colors.dark.textSecondary,
    fontWeight: '500',
  },
  cardsContainer: {
    gap: 14,
    marginBottom: 24,
  },
  card: {
    borderRadius: 18,
    overflow: 'hidden',
    shadowColor: '#00ff88',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0,
    shadowRadius: 0,
    elevation: 0,
  },
  cardSelected: {
    shadowOpacity: 0.2,
    shadowRadius: 20,
    elevation: 8,
  },
  cardGradient: {
    paddingVertical: 28,
    paddingHorizontal: 20,
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: '#00ff8800',
    position: 'relative',
    backgroundColor: '#1a2332',
  },
  cardGradientSelected: {
    backgroundColor: '#0f131f',
    borderColor: '#00ff8844',
  },
  iconContainer: {
    marginBottom: 16,
    position: 'relative',
  },
  iconBg: {
    width: 90,
    height: 90,
    borderRadius: 22,
    backgroundColor: '#00ff8808',
    borderWidth: 1.5,
    borderColor: '#00ff8820',
    justifyContent: 'center',
    alignItems: 'center',
  },
  iconBgSelected: {
    backgroundColor: '#00ff8820',
    borderColor: '#00ff8844',
    shadowColor: '#00ff88',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.3,
    shadowRadius: 15,
    elevation: 6,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: Colors.dark.text,
    marginBottom: 8,
    letterSpacing: 0.5,
  },
  cardTitleSelected: {
    color: '#00ff88',
  },
  cardDescription: {
    fontSize: 13,
    color: Colors.dark.textSecondary,
    textAlign: 'center',
    lineHeight: 18,
    fontWeight: '500',
  },
  checkmarkContainer: {
    position: 'absolute',
    top: 12,
    right: 12,
    backgroundColor: '#0a0e27',
    borderRadius: 50,
    padding: 2,
  },
  infoText: {
    fontSize: 12,
    color: Colors.dark.textSecondary,
    textAlign: 'center',
    fontStyle: 'italic',
    marginTop: 8,
    opacity: 0.7,
  },
  buttonContainer: {
    paddingHorizontal: 20,
    paddingBottom: 16,
    paddingTop: 12,
  },
  continueButton: {
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#00ff88',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 10,
  },
  continueButtonDisabled: {
    opacity: 0.4,
    shadowOpacity: 0,
    elevation: 0,
  },
  buttonGradient: {
    paddingVertical: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  buttonGradientActive: {
    backgroundColor: '#00ff88',
  },
  buttonGradientInactive: {
    backgroundColor: '#00ff8844',
  },
  buttonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  continueButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0a0e27',
    letterSpacing: 0.5,
  },
});
