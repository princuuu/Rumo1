import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { Modal, Pressable, Text, View } from 'react-native';
import Animated, { FadeIn, FadeOut, SlideInDown } from 'react-native-reanimated';

import { AnimatedPressable } from '@/components/ui/animated-pressable';
import { AppTheme } from '@/constants/theme';

type PostAdMenuProps = {
  visible: boolean;
  onClose: () => void;
};

export function PostAdMenu({ visible, onClose }: PostAdMenuProps) {
  const goRoommate = () => {
    onClose();
    router.navigate('/post-roommate');
  };

  const goProperty = () => {
    onClose();
    router.navigate('/post-property');
  };

  return (
    <Modal visible={visible} transparent animationType="none" onRequestClose={onClose}>
      <Animated.View entering={FadeIn.duration(200)} exiting={FadeOut} className="flex-1 justify-end bg-black/45">
        <Pressable className="absolute inset-0" onPress={onClose} />
        <Animated.View
          entering={SlideInDown.duration(280)}
          className="rounded-t-3xl bg-white px-5 pb-10 pt-3">
          <View className="mb-5 h-1 w-12 self-center rounded-full bg-slate-200" />
          <Text className="text-center text-xl font-extrabold text-slate-900">Post an ad</Text>
          <Text className="mt-1 text-center text-sm text-slate-500">Choose what you want to list</Text>

          <View className="mt-6 gap-3">
            <AnimatedPressable onPress={goRoommate} className="overflow-hidden rounded-3xl">
              <LinearGradient
                colors={['#6366F1', '#7C3AED']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                className="flex-row items-center gap-4 p-5">
                <View className="h-14 w-14 items-center justify-center rounded-2xl bg-white/20">
                  <Ionicons name="people" size={28} color="#fff" />
                </View>
                <View className="flex-1">
                  <Text className="text-lg font-extrabold text-white">Roommates</Text>
                  <Text className="mt-0.5 text-sm text-indigo-100">Find people who match your lifestyle</Text>
                </View>
                <Ionicons name="chevron-forward" size={22} color="#fff" />
              </LinearGradient>
            </AnimatedPressable>

            <AnimatedPressable onPress={goProperty} className="overflow-hidden rounded-3xl">
              <LinearGradient
                colors={['#F43F5E', '#E11D48']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                className="flex-row items-center gap-4 p-5">
                <View className="h-14 w-14 items-center justify-center rounded-2xl bg-white/20">
                  <Ionicons name="home" size={28} color="#fff" />
                </View>
                <View className="flex-1">
                  <Text className="text-lg font-extrabold text-white">Properties</Text>
                  <Text className="mt-0.5 text-sm text-rose-100">List flats, rooms, or PG spaces</Text>
                </View>
                <Ionicons name="chevron-forward" size={22} color="#fff" />
              </LinearGradient>
            </AnimatedPressable>
          </View>

          <AnimatedPressable onPress={onClose} className="mt-4 items-center py-3">
            <Text className="text-base font-semibold text-slate-500">Cancel</Text>
          </AnimatedPressable>
        </Animated.View>
      </Animated.View>
    </Modal>
  );
}
