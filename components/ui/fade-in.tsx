import { type ReactNode } from 'react';
import { type StyleProp, type ViewStyle } from 'react-native';
import Animated, { FadeInDown, FadeInUp } from 'react-native-reanimated';

import { AppTheme } from '@/constants/theme';

type FadeInProps = {
  children: ReactNode;
  index?: number;
  style?: StyleProp<ViewStyle>;
  className?: string;
  direction?: 'up' | 'down';
};

export function FadeIn({ children, index = 0, style, className, direction = 'up' }: FadeInProps) {
  const entering =
    direction === 'down'
      ? FadeInDown.delay(index * AppTheme.animation.stagger).springify().damping(18)
      : FadeInUp.delay(index * AppTheme.animation.stagger).springify().damping(18);

  return (
    <Animated.View entering={entering} style={style} className={className}>
      {children}
    </Animated.View>
  );
}
