import { useState } from 'react';

import { Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useNavigation } from '@react-navigation/native';

import ScreenHeader from 'components/screen-header';
import ToggleSwitch from 'components/toggle-switch';
import TogglePrice from 'components/toggle-price';

import ChatsIcon from 'assets/svgs/chats.svg';

function AttentionPriceScreen() {
  const [isAllow, setIsAllow] = useState(false);
  const [price, setPrice] = useState(0);
  const navigate = useNavigation();

  function toggleAllowComments() {
    setIsAllow(!isAllow);
  }

  function handleChangePrice(newValue: string) {
    const numericValue = parseFloat(newValue.replace(/[^0-9.]/g, ''));
    if (!isNaN(numericValue)) {
      setPrice(numericValue);
    } else {
      setPrice(0);
    }
  }

  function handlePlusOrMinus(operation: '+' | '-') {
    setPrice(
      operation === '+'
        ? price + 5
        : operation === '-' && price > 0
        ? price - 5
        : price
    );
  }

  return (
    <SafeAreaView className='flex-1' edges={['bottom']}>
      <ScreenHeader title='Attention price' />
      <View className='flex-1 px-4'>
        <Text className='text-gray-11 font-inter font-light text-base text-center mx-[33px] mt-2'>
          Set how much AlemX users need to pay for your attention
        </Text>
        <View className='mt-6 flex-row justify-between items-center p-4 border-b border-gray-2'>
          <View className='flex-row items-center'>
            <ChatsIcon />
            <Text className='text-lm-primary font-inter font-normal text-base ml-2'>
              Messages
            </Text>
          </View>
          <View className='flex-row items-center'>
            <TogglePrice
              value={price}
              handleChange={handleChangePrice}
              handlePlusOrMinus={handlePlusOrMinus}
              isVisibleBg={false}
            />
            <View className='ml-6'>
              <ToggleSwitch value={isAllow} onToggle={toggleAllowComments} />
            </View>
          </View>
        </View>
        <Text className='font-inter font-thin text-xs text-gray-5 mt-4 mx-5'>
          Set a fee for receiving messages from unknown users
        </Text>
      </View>
      <TouchableOpacity className='bg-red-1 rounded-lg justify-center items-center h-[49px] mx-4 mt-12'>
        <Text className='font-inter text-sm font-semibold text-lm-primary'>
          UPDATE
        </Text>
      </TouchableOpacity>
      <TouchableOpacity
        className='rounded-lg justify-center items-center h-[49px] mx-4 mt-2'
        onPress={() => navigate.goBack()}>
        <Text className='font-inter text-sm font-semibold text-lm-primary'>
          Cancel
        </Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
}

export default AttentionPriceScreen;
