import { Platform } from 'react-native';

export const AppTheme = {
  colors: {
    primary: '#6366F1',
    primaryDark: '#4F46E5',
    primaryLight: '#EEF2FF',
    accent: '#F43F5E',
    accentSoft: '#FFF1F2',
    background: '#F4F6FB',
    backgroundDark: '#0F172A',
    surface: '#FFFFFF',
    surfaceMuted: '#F8FAFC',
    text: '#0F172A',
    textSecondary: '#475569',
    textMuted: '#94A3B8',
    border: '#E2E8F0',
    borderLight: '#F1F5F9',
    success: '#22C55E',
    successSoft: '#DCFCE7',
    warning: '#F59E0B',
    error: '#EF4444',
    overlay: 'rgba(15, 23, 42, 0.45)',
    chatMine: '#4F46E5',
    chatOther: '#FFFFFF',
    gradientStart: '#0F172A',
    gradientMid: '#312E81',
    gradientEnd: '#6366F1',
  },
  radii: {
    sm: 12,
    md: 16,
    lg: 20,
    xl: 24,
    '2xl': 28,
    full: 999,
  },
  spacing: {
    xs: 4,
    sm: 8,
    md: 12,
    lg: 16,
    xl: 24,
    '2xl': 32,
  },
  typography: {
    hero: { fontSize: 34, fontWeight: '800' as const, letterSpacing: -0.5 },
    title: { fontSize: 24, fontWeight: '800' as const, letterSpacing: -0.3 },
    subtitle: { fontSize: 16, fontWeight: '600' as const },
    body: { fontSize: 15, fontWeight: '400' as const, lineHeight: 22 },
    caption: { fontSize: 13, fontWeight: '500' as const },
    label: { fontSize: 14, fontWeight: '600' as const },
  },
  animation: {
    spring: { damping: 18, stiffness: 220, mass: 0.8 },
    pressScale: 0.97,
    stagger: 55,
  },
  shadows: Platform.select({
    ios: {
      card: {
        shadowColor: '#0F172A',
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.1,
        shadowRadius: 20,
      },
      fab: {
        shadowColor: '#4F46E5',
        shadowOffset: { width: 0, height: 12 },
        shadowOpacity: 0.35,
        shadowRadius: 16,
      },
    },
    default: {
      card: { elevation: 6 },
      fab: { elevation: 10 },
    },
  }),
};

const tintColorLight = AppTheme.colors.primary;
const tintColorDark = '#A5B4FC';

export const Colors = {
  light: {
    text: AppTheme.colors.text,
    background: AppTheme.colors.surface,
    tint: tintColorLight,
    icon: AppTheme.colors.textMuted,
    tabIconDefault: AppTheme.colors.textMuted,
    tabIconSelected: tintColorLight,
  },
  dark: {
    text: '#ECEDEE',
    background: '#151718',
    tint: tintColorDark,
    icon: '#9BA1A6',
    tabIconDefault: '#9BA1A6',
    tabIconSelected: tintColorDark,
  },
};

export const Fonts = Platform.select({
  ios: {
    sans: 'system-ui',
    serif: 'ui-serif',
    rounded: 'ui-rounded',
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

export const NavigationTheme = {
  light: {
    dark: false,
    colors: {
      primary: AppTheme.colors.primary,
      background: AppTheme.colors.background,
      card: AppTheme.colors.surface,
      text: AppTheme.colors.text,
      border: AppTheme.colors.border,
      notification: AppTheme.colors.accent,
    },
  },
  dark: {
    dark: true,
    colors: {
      primary: '#A5B4FC',
      background: '#0F172A',
      card: '#1E293B',
      text: '#F8FAFC',
      border: '#334155',
      notification: AppTheme.colors.accent,
    },
  },
};
