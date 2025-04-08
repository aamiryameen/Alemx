import React from 'react';

import { Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import Toast from 'react-native-toast-message';
import { BlurView } from '@react-native-community/blur';

import { IS_IOS } from 'lib/constants/platform';

import SuccessIcon from 'assets/svgs/success-icon.svg';
import ErrorIcon from 'assets/svgs/error-icon.svg';
import WarningIcon from 'assets/svgs/warning-icon.svg';
import IconButton from 'components/icon-button';

import PointsIcon from 'assets/svgs/undo.svg';

interface ToastContentProps {
  icon: React.ReactNode;
  text1: string;
  text2: string;
}

function ToastContent({ icon, text1, text2 }: ToastContentProps) {
  return (
    <View className='w-full px-4 max-h-16'>
      <View className='w-full h-auto border border-gray-2 rounded-lg'>
        {IS_IOS ? (
          <BlurView
            blurType='light'
            blurAmount={10}
            style={{
              padding: 16,
              borderRadius: 8
            }}>
            <View className='flex-row items-center'>
              {icon}
              <View className='flex-col'>
                <Text
                  className='font-inter font-normal text-sm text-lm-primary'
                  numberOfLines={1}
                  ellipsizeMode='tail'
                  style={{ flexShrink: 1 }}>
                  {text1}
                </Text>
                <Text
                  className='font-inter font-light text-xs text-lm-primary'
                  numberOfLines={1}
                  ellipsizeMode='tail'
                  style={{ flexShrink: 1 }}>
                  {text2}
                </Text>
              </View>
            </View>
          </BlurView>
        ) : (
          <View className='p-4 rounded-lg bg-[#6a6f7d]'>
            <View className='flex-row items-center'>
              {icon}
              <View className='flex-col'>
                <Text
                  className='font-inter font-normal text-sm text-lm-primary'
                  numberOfLines={1}
                  ellipsizeMode='tail'
                  style={{ flexShrink: 1 }}>
                  {text1}
                </Text>
                <Text
                  className='font-inter font-light text-xs text-lm-primary'
                  numberOfLines={1}
                  ellipsizeMode='tail'
                  style={{ flexShrink: 1 }}>
                  {text2}
                </Text>
              </View>
            </View>
          </View>
        )}
      </View>
    </View>
  );
}

function ToastUndoContent({
  text1,
  text2,
  onPress
}: {
  text1: string;
  text2: string;
  onPress: () => void;
}) {
  return (
    <View className='w-full px-4 max-h-16'>
      <View className='w-full h-auto border border-gray-2 rounded-lg'>
        {IS_IOS ? (
          <BlurView
            blurType='light'
            blurAmount={10}
            style={{
              padding: 16,
              borderRadius: 8
            }}>
            <View className='flex-row items-center justify-between'>
              <View className='flex-col'>
                <Text
                  className='font-inter font-normal text-sm text-lm-primary'
                  numberOfLines={1}
                  ellipsizeMode='tail'
                  style={{ flexShrink: 1 }}>
                  {text1}
                </Text>
                <Text
                  className='font-inter font-light text-xs text-lm-primary'
                  numberOfLines={1}
                  ellipsizeMode='tail'
                  style={{ flexShrink: 1 }}>
                  {text2}
                </Text>
              </View>
              <IconButton onPress={onPress}>
                <PointsIcon color='white' width={20} height={20} />
              </IconButton>
            </View>
          </BlurView>
        ) : (
          <View className='p-4 rounded-lg bg-[#6a6f7d]'>
            <View className='flex-row items-center justify-between flex-1'>
              <View className='flex-col'>
                <Text
                  className='font-inter font-normal text-sm text-lm-primary'
                  numberOfLines={1}
                  ellipsizeMode='tail'
                  style={{ flexShrink: 1 }}>
                  {text1}
                </Text>
                <Text
                  className='font-inter font-light text-xs text-lm-primary'
                  numberOfLines={1}
                  ellipsizeMode='tail'
                  style={{ flexShrink: 1 }}>
                  {text2}
                </Text>
              </View>
              <IconButton onPress={onPress}>
                <PointsIcon color='white' width={20} height={20} />
              </IconButton>
            </View>
          </View>
        )}
      </View>
    </View>
  );
}

function ToastContainer() {
  const { top, bottom } = useSafeAreaInsets();

  const toastConfig = {
    success: ({ text1, text2 }: { text1: string; text2: string }) => (
      <ToastContent
        icon={<SuccessIcon className='mr-2' />}
        text1={text1}
        text2={text2}
      />
    ),
    error: ({ text1, text2 }: { text1: string; text2: string }) => (
      <ToastContent
        icon={<ErrorIcon className='mr-2' width={32} height={32} />}
        text1={text1}
        text2={text2}
      />
    ),
    warning: ({ text1, text2 }: { text1: string; text2: string }) => (
      <ToastContent
        icon={<WarningIcon className='mr-2' width={32} height={32} />}
        text1={text1}
        text2={text2}
      />
    ),
    undo: ({
      text1,
      text2,
      onPress,
      visibilityTime
    }: {
      text1: string;
      text2: string;
      onPress: () => void;
      visibilityTime: number;
    }) => <ToastUndoContent text1={text1} text2={text2} onPress={onPress} />
  };

  return (
    <Toast
      position='top'
      topOffset={top + 10}
      bottomOffset={bottom + 20}
      visibilityTime={2000}
      config={toastConfig}
    />
  );
}

export default ToastContainer;
