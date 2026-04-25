import React from 'react';
import { StyleSheet, Text, TextStyle, ViewStyle } from 'react-native';
import Animated, { 
  useAnimatedStyle, 
  useSharedValue, 
  withSpring,
  withTiming
} from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { Colors } from '@/constants/theme';
import { MaterialCommunityIcons } from '@expo/vector-icons';

interface AnimatedButtonProps {
  title: string;
  onPress: () => void;
  style?: ViewStyle;
  textStyle?: TextStyle;
  icon?: keyof typeof MaterialCommunityIcons.glyphMap;
  variant?: 'primary' | 'secondary' | 'glass';
  hapticFeedback?: boolean;
}

export default function AnimatedButton({ 
  title, 
  onPress, 
  style, 
  textStyle, 
  icon,
  variant = 'primary',
  hapticFeedback = true
}: AnimatedButtonProps) {
  const scale = useSharedValue(1);

  const handlePressIn = () => {
    scale.value = withSpring(0.95, { damping: 10, stiffness: 300 });
    if (hapticFeedback) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
  };

  const handlePressOut = () => {
    scale.value = withSpring(1, { damping: 10, stiffness: 300 });
  };

  const handlePress = () => {
    if (hapticFeedback) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }
    onPress();
  };

  const animatedStyle = useAnimatedStyle(() => {
    return {
      transform: [{ scale: scale.value }],
    };
  });

  const getVariantStyles = () => {
    switch (variant) {
      case 'primary':
        return {
          container: { backgroundColor: Colors.dark.primary, borderColor: Colors.dark.primary },
          text: { color: Colors.dark.background },
          iconColor: Colors.dark.background
        };
      case 'secondary':
        return {
          container: { backgroundColor: 'transparent', borderColor: Colors.dark.primary },
          text: { color: Colors.dark.primary },
          iconColor: Colors.dark.primary
        };
      case 'glass':
        return {
          container: { backgroundColor: Colors.dark.glassBg, borderColor: Colors.dark.glassBorder },
          text: { color: Colors.dark.text },
          iconColor: Colors.dark.primary
        };
    }
  };

  const currentVariant = getVariantStyles();

  return (
    <Animated.View style={[animatedStyle, style]}>
      <Animated.View
        accessible={true}
        accessibilityRole="button"
        onTouchStart={handlePressIn}
        onTouchEnd={() => {
          handlePressOut();
          handlePress();
        }}
        onTouchCancel={handlePressOut}
        style={[styles.button, currentVariant.container]}
      >
        {icon && (
          <MaterialCommunityIcons 
            name={icon} 
            size={20} 
            color={currentVariant.iconColor} 
            style={styles.icon}
          />
        )}
        <Text style={[styles.text, currentVariant.text, textStyle]}>
          {title}
        </Text>
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  button: {
    flexDirection: 'row',
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderRadius: 16,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#00ff88',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 10,
    elevation: 5,
  },
  text: {
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  icon: {
    marginRight: 8,
  },
});
