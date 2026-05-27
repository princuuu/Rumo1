import { LinearGradient } from 'expo-linear-gradient';
import { useEffect } from 'react';
import { Text, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';

import { AppTheme } from '@/constants/theme';

type RumoSplashProps = {
  onFinish?: () => void;
};

export default function Rumosplash({ onFinish }: RumoSplashProps) {
  const logoScale = useSharedValue(0.82);
  const logoOpacity = useSharedValue(0);
  const ringScale = useSharedValue(0.6);
  const ringOpacity = useSharedValue(0.5);
  const taglineOpacity = useSharedValue(0);
  const taglineY = useSharedValue(12);

  useEffect(() => {
    logoOpacity.value = withTiming(1, { duration: 500, easing: Easing.out(Easing.cubic) });
    logoScale.value = withTiming(1, { duration: 650, easing: Easing.out(Easing.back(1.4)) });
    ringScale.value = withRepeat(
      withSequence(
        withTiming(1.15, { duration: 900, easing: Easing.inOut(Easing.ease) }),
        withTiming(0.95, { duration: 900, easing: Easing.inOut(Easing.ease) })
      ),
      -1,
      true
    );
    ringOpacity.value = withRepeat(
      withSequence(withTiming(0.15, { duration: 900 }), withTiming(0.45, { duration: 900 })),
      -1,
      true
    );
    taglineOpacity.value = withDelay(350, withTiming(1, { duration: 450 }));
    taglineY.value = withDelay(350, withTiming(0, { duration: 450, easing: Easing.out(Easing.cubic) }));

    const timer = setTimeout(() => onFinish?.(), 2400);
    return () => clearTimeout(timer);
  }, [logoOpacity, logoScale, onFinish, ringOpacity, ringScale, taglineOpacity, taglineY]);

  const logoStyle = useAnimatedStyle(() => ({
    opacity: logoOpacity.value,
    transform: [{ scale: logoScale.value }],
  }));

  const ringStyle = useAnimatedStyle(() => ({
    opacity: ringOpacity.value,
    transform: [{ scale: ringScale.value }],
  }));

  const taglineStyle = useAnimatedStyle(() => ({
    opacity: taglineOpacity.value,
    transform: [{ translateY: taglineY.value }],
  }));

  return (
    <LinearGradient
      colors={[AppTheme.colors.gradientStart, AppTheme.colors.gradientMid, AppTheme.colors.gradientEnd]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      className="flex-1 items-center justify-center">
      <Animated.View
        style={ringStyle}
        className="absolute h-56 w-56 rounded-full border border-white/30 bg-white/5"
      />
      <Animated.View style={logoStyle} className="items-center">
        <View className="mb-4 h-20 w-20 items-center justify-center rounded-3xl bg-white/15">
          <Text className="text-4xl font-black text-white">R</Text>
        </View>
        <Text className="text-4xl font-black tracking-tight text-white">Rumo</Text>
      </Animated.View>
      <Animated.View style={taglineStyle} className="absolute bottom-28">
        <Text className="text-base font-medium text-indigo-100">Find flats. Find flatmates.</Text>
      </Animated.View>
    </LinearGradient>
  );
}
