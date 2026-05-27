import { Ionicons } from '@expo/vector-icons';
import { Text, View } from 'react-native';
import Animated, { FadeInRight, ZoomIn } from 'react-native-reanimated';

import { AnimatedPressable } from '@/components/ui/animated-pressable';
import { FadeIn } from '@/components/ui/fade-in';
import { AppTheme } from '@/constants/theme';

type OptionSectionProps = {
  title: string;
  subtitle?: string;
  options: readonly string[];
  value: string | string[];
  onChange: (value: string | string[]) => void;
  multiple?: boolean;
  index?: number;
  required?: boolean;
  error?: string;
};

export function OptionSection({
  title,
  subtitle,
  options,
  value,
  onChange,
  multiple = false,
  index = 0,
  required,
  error,
}: OptionSectionProps) {
  const selectedSet = new Set(Array.isArray(value) ? value : value ? [value] : []);

  const toggle = (option: string) => {
    if (multiple) {
      const current = Array.isArray(value) ? value : [];
      if (current.includes(option)) {
        onChange(current.filter((item) => item !== option));
      } else {
        onChange([...current, option]);
      }
      return;
    }
    onChange(option);
  };

  return (
    <FadeIn index={index} className="mb-6">
      <View className="mb-3 flex-row items-start justify-between">
        <View className="flex-1 pr-2">
          <Text className="text-base font-bold text-slate-900">
            {title}
            {required ? <Text className="text-accent-500"> *</Text> : null}
          </Text>
          {subtitle ? <Text className="mt-1 text-sm text-slate-500">{subtitle}</Text> : null}
        </View>
        {multiple ? (
          <View className="rounded-full bg-brand-50 px-2.5 py-1">
            <Text className="text-[11px] font-semibold text-brand-700">Multi</Text>
          </View>
        ) : null}
      </View>

      <View className="flex-row flex-wrap gap-2">
        {options.map((option) => {
          const active = selectedSet.has(option);
          return (
            <AnimatedPressable
              key={option}
              onPress={() => toggle(option)}
              className={`flex-row items-center gap-1.5 rounded-2xl border px-3.5 py-2.5 ${
                active ? 'border-brand-600 bg-brand-600' : 'border-slate-200 bg-white'
              }`}>
              {active ? (
                <Animated.View entering={ZoomIn.springify()}>
                  <Ionicons name="checkmark-circle" size={16} color="#fff" />
                </Animated.View>
              ) : null}
              <Text className={`text-sm font-semibold ${active ? 'text-white' : 'text-slate-700'}`}>{option}</Text>
            </AnimatedPressable>
          );
        })}
      </View>

      {error ? (
        <Animated.Text entering={FadeInRight} className="mt-2 text-sm font-medium text-accent-500">
          {error}
        </Animated.Text>
      ) : null}
    </FadeIn>
  );
}
