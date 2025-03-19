import { useState } from 'react';

import { Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { changeAdvIntensity } from 'services/user/change-adv-intensity';
import { showSuccessToast } from 'lib/utils/toast';
import ScreenHeader from 'components/screen-header';
import useUser from 'store/user';
import type { User } from 'types/base/User';
import type { UserIntensityData } from 'types/services/user';
import SuccessIcon from 'assets/svgs/success-tick.svg';

const types = ['EASY', 'MIDDLE', 'PRO', 'WITHOUT'] as const;

function AdsIntensityScreen() {
  const user = useUser(state => state.user);
  const setUser = useUser(state => state.setUser);
  const [type, setType] = useState<UserIntensityData>(
    user?.ad_intensity || types[0]
  );
  const navigation = useNavigation();

  function transformType(type: UserIntensityData) {
    if (type === 'WITHOUT') {
      return 'Do not show';
    }
    return type.charAt(0).toUpperCase() + type.slice(1).toLowerCase();
  }

  function handleBack() {
    navigation.goBack();
  }

  async function handleChageType() {
    try {
      const res = await changeAdvIntensity(type);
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

  console.log('type: ' + JSON.stringify(type, null, 2));
  console.log('user: ' + JSON.stringify(user, null, 2));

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
              {transformType(item)}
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
        className={`bg-red-1 rounded-lg justify-center items-center h-[49px] mx-4 ${
          user?.ad_intensity === type ? 'opacity-50' : 'opacity-100'
        }`}
        onPress={handleChageType}
        disabled={user?.ad_intensity === type}>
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
