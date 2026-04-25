import React from 'react';
import { StyleSheet, ViewStyle, ViewProps } from 'react-native';
import { BlurView } from 'expo-blur';
import { Colors } from '@/constants/theme';

interface GlassCardProps extends ViewProps {
  style?: ViewStyle | ViewStyle[];
  children: React.ReactNode;
  intensity?: number;
}

export default function GlassCard({ style, children, intensity = 15, ...props }: GlassCardProps) {
  return (
    <BlurView 
      intensity={intensity} 
      tint="dark" 
      style={[styles.card, style]} 
      {...props}
    >
      {children}
    </BlurView>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.dark.glassBg,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: Colors.dark.glassBorder,
    padding: 20,
    overflow: 'hidden',
  },
});
