import { useState } from 'react';

import { Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';

import { changeAdvIntensity } from 'services/user/change-adv-intensity';

import { showSuccessToast } from 'lib/utils/toast';

import ScreenHeader from 'components/screen-header';
import useUser from 'store/user';

import type { User } from 'types/base/User';

import SuccessIcon from 'assets/svgs/success-tick.svg';

const types = ['Easy', 'Middle', 'Pro', 'Do not show'] as const;

function AdsIntensityScreen() {
  const user = useUser(state => state.user);
  const setUser = useUser(state => state.setUser);
  const [type, setType] = useState<'Easy' | 'Middle' | 'Pro' | 'Do not show'>(
    capitalizeFirstLetterAdIntersity(user?.ad_intensity || '') || types[0]
  );
  const navigation = useNavigation();

  function capitalizeFirstLetterAdIntersity(
    input: string
  ): 'Easy' | 'Middle' | 'Pro' | 'Do not show' | undefined {
    const capitalized =
      input.charAt(0).toUpperCase() + input.slice(1).toLowerCase();
    if (
      types.includes(capitalized as 'Easy' | 'Middle' | 'Pro' | 'Do not show')
    ) {
      return capitalized as 'Easy' | 'Middle' | 'Pro' | 'Do not show';
    }
    return undefined;
  }

  function getUppercaseType(
    type: 'Easy' | 'Middle' | 'Pro' | 'Do not show'
  ): string {
    if (type === 'Do not show') {
      return 'WITHOUT';
    }

    return type.toUpperCase();
  }

  function handleBack() {
    navigation.goBack();
  }

  async function handleChageType() {
    try {
      const res = await changeAdvIntensity(
        getUppercaseType(type) as 'EASY' | 'MIDDLE' | 'POR' | 'WITHOUT'
      );

      if (res) {
        setUser({
          ...(user as User),
          ...res
        });

        showSuccessToast(
          'You have successfully replaced Advertising Intensity'
        );
        handleBack();
      }
    } catch (e) {
      console.log('Error change ads intensity');
    }
  }

  return (
    <SafeAreaView className='flex-1' edges={['bottom']}>
      <ScreenHeader title='Advertisement intensity' />
      <Text className='font-inter font-medium text-xs mt-5 text-center mx-[52px] text-gray-1'>
        Lorem ipsum dolor sit amet, sea simul facilisis vituperata ea, mea
        eirmod prompta invenire te.
      </Text>
      <View className='border-t border-gray-2 mt-8 mx-4 flex-1'>
        {types.map((item, index) => (
          <TouchableOpacity
            key={index}
            className='flex-row items-center justify-between p-4 border-b border-gray-2'
            onPress={() => setType(item)}>
            <Text className='font-inter font-light text-sm text-gray-1'>
              {item}
            </Text>
            <View
              className={`rounded-full border ${
                type === item ? 'border-red' : 'border-gray-2'
              }`}>
              <SuccessIcon color={type === item ? '#C11B17' : 'transparent'} />
            </View>
          </TouchableOpacity>
        ))}
      </View>
      <TouchableOpacity
        className='bg-red-1 rounded-lg justify-center items-center h-[49px] mx-4'
        onPress={handleChageType}>
        <Text className='font-inter text-sm font-semibold text-lm-primary'>
          UPDATE
        </Text>
      </TouchableOpacity>
      <TouchableOpacity
        className='rounded-lg justify-center items-center h-[49px] mx-4 mt-2'
        onPress={handleBack}>
        <Text className='font-inter text-sm font-semibold text-lm-primary'>
          Cancel
        </Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
}

export default AdsIntensityScreen;
