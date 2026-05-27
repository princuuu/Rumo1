import { LinearGradient } from 'expo-linear-gradient';
import { type ReactNode } from 'react';
import { ActivityIndicator, Text, type StyleProp, type ViewStyle } from 'react-native';

import { AppTheme } from '@/constants/theme';

import { AnimatedPressable } from './animated-pressable';

type PrimaryButtonProps = {
  label: string;
  onPress?: () => void;
  variant?: 'solid' | 'gradient' | 'outline' | 'ghost';
  loading?: boolean;
  disabled?: boolean;
  icon?: ReactNode;
  className?: string;
  style?: StyleProp<ViewStyle>;
};

export function PrimaryButton({
  label,
  onPress,
  variant = 'gradient',
  loading = false,
  disabled = false,
  icon,
  className = '',
  style,
}: PrimaryButtonProps) {
  const isDisabled = disabled || loading;

  const content = (
    <>
      {loading ? (
        <ActivityIndicator color={variant === 'outline' || variant === 'ghost' ? AppTheme.colors.primary : '#fff'} />
      ) : (
        <>
          {icon}
          <Text
            className={`text-base font-bold ${
              variant === 'outline' || variant === 'ghost' ? 'text-brand-600' : 'text-white'
            }`}>
            {label}
          </Text>
        </>
      )}
    </>
  );

  if (variant === 'gradient') {
    return (
      <AnimatedPressable
        disabled={isDisabled}
        onPress={onPress}
        style={style}
        className={`overflow-hidden rounded-2xl ${isDisabled ? 'opacity-60' : ''} ${className}`}>
        <LinearGradient
          colors={[AppTheme.colors.primary, AppTheme.colors.primaryDark]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          className="flex-row items-center justify-center gap-2 px-6 py-4">
          {content}
        </LinearGradient>
      </AnimatedPressable>
    );
  }

  const variantClass =
    variant === 'solid'
      ? 'bg-slate-900'
      : variant === 'outline'
        ? 'border border-slate-200 bg-white'
        : 'bg-brand-50';

  return (
    <AnimatedPressable
      disabled={isDisabled}
      onPress={onPress}
      style={style}
      className={`flex-row items-center justify-center gap-2 rounded-2xl px-6 py-4 ${variantClass} ${
        isDisabled ? 'opacity-60' : ''
      } ${className}`}>
      {content}
    </AnimatedPressable>
  );
}
