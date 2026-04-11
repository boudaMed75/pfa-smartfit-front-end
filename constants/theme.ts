/**
 * FitSphere Design System - Dark neon green theme with glassmorphism.
 */

import { Platform } from 'react-native';


export const Colors = {
  light: {
    text: '#11181C',
    background: '#fff',
    tint: '#00FF88',
    icon: '#687076',
    tabIconDefault: '#687076',
    tabIconSelected: '#00FF88',
  },
  dark: {
    text: '#FFFFFF',
    textSecondary: '#A0AAB2',
    background: '#0D1317',
    backgroundSecondary: '#152026',
    primary: '#00FF88',
    tint: '#00FF88',
    icon: '#A0AAB2',
    tabIconDefault: '#A0AAB2',
    tabIconSelected: '#00FF88',
    glassBg: 'rgba(255, 255, 255, 0.05)',
    glassBorder: 'rgba(255, 255, 255, 0.1)',
    glow: 'rgba(0, 255, 136, 0.3)',
  },
};

export const Fonts = Platform.select({
  ios: {
    /** iOS `UIFontDescriptorSystemDesignDefault` */
    sans: 'system-ui',
    /** iOS `UIFontDescriptorSystemDesignSerif` */
    serif: 'ui-serif',
    /** iOS `UIFontDescriptorSystemDesignRounded` */
    rounded: 'ui-rounded',
    /** iOS `UIFontDescriptorSystemDesignMonospaced` */
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
    serif: "Georgia, 'Times New Roman', serif",
    rounded: "'SF Pro Rounded', 'Hiragino Maru Gothic ProN', Meiryo, 'MS PGothic', sans-serif",
    mono: "SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace",
  },
});
