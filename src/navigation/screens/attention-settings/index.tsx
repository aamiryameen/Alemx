import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CompositeScreenProps } from '@react-navigation/native';

import type {
  MyProfileStackScreenProps,
  RootStackScreenProps
} from 'types/navigation';

import ScreenHeader from 'components/screen-header';

import { changeInterestsUser } from 'services/user/change-interests';
import useUser from 'store/user';

import { showSuccessToast } from 'lib/utils/toast';

type ScreenProps = CompositeScreenProps<
  RootStackScreenProps<'MyProfile'>,
  MyProfileStackScreenProps<'MyFollowers'>
>;

function AttentionSettingsScreen({ navigation }: ScreenProps) {
  const attentionData = [
    'Tech',
    'Influencers',
    'Fashion',
    'Finance',
    'Real Estate',
    'Travel',
    'Beauty',
    'Education',
    'Food',
    'Gadgets',
    'Healthcare'
  ];
  const [activeAttions, setAttions] = useState<string[]>([]);
  const [isChangesMade, setIsChangesMade] = useState(false);
  const user = useUser(state => state.user);
  const { updateUserField } = useUser();

  function handleCLickAttention(action: string) {
    setAttions(prevActions => {
      if (prevActions.includes(action)) {
        return prevActions.filter(a => a !== action);
      } else {
        return [...prevActions, action];
      }
    });
  }

  async function handleChangeAttentions() {
    try {
      const data = {
        interests: activeAttions
      };

      await changeInterestsUser(data);
      showSuccessToast('Interests successfully changed');

      const formattedInterests =
        activeAttions.length > 0
          ? `{'interests': [${activeAttions
              .map(att => `'${att}'`)
              .join(', ')}]}`
          : 'None';

      updateUserField('interests', formattedInterests);
    } catch (e) {
      console.error('Error change interests: ' + e);
    }
  }

  useEffect(() => {
    if (
      user?.interests &&
      user.interests !== 'None' &&
      typeof user.interests === 'string'
    ) {
      try {
        const validJsonString = user.interests.replace(/'/g, '"');
        const parsedInterests = JSON.parse(validJsonString);

        if (
          parsedInterests?.interests &&
          Array.isArray(parsedInterests.interests)
        ) {
          setAttions(parsedInterests.interests);
        }
      } catch (error) {
        console.error('Parsing error:', error);
      }
    } else {
      setAttions([]);
    }
  }, [user]);

  useEffect(() => {
    if (typeof user?.interests === 'string') {
      try {
        const userInterests =
          JSON.parse(user?.interests.replace(/'/g, '"'))?.interests || [];

        const areInterestsEqual =
          activeAttions.length === userInterests.length &&
          activeAttions
            .sort()
            .every((item, index) => item === userInterests.sort()[index]);

        setIsChangesMade(!areInterestsEqual);
      } catch (error) {
        console.error('Error parsing interests:', error);
        setIsChangesMade(true);
      }
    } else {
      setIsChangesMade(true);
    }
  }, [activeAttions, user?.interests]);

  return (
    <SafeAreaView
      className='flex-1'
      edges={['bottom', 'left', 'right']}
      style={{ paddingBottom: 130 }}>
      <ScreenHeader
        title='Paid Attention Settings'
        customHandle={() => navigation.goBack()}
      />
      <View className='bg-dm-primary rounded-2xl mx-4 px-4 pt-[43px] pb-4 border border-gray-2 flex-col justify-between h-full '>
        <View className='px-5'>
          <Text className='font-sans text-xl font-normal text-center text-lm-primary'>
            Attention Filter
          </Text>
          <Text className='font-sans text-base font-light text-center text-gray-14 mt-4'>
            Set up your interests to choose subjects you want to pay attention
          </Text>
          <View
            className='flex-row flex-wrap justify-center mt-12'
            style={{
              gap: 12
            }}>
            {attentionData?.map((item, index) => (
              <TouchableOpacity
                key={index}
                className={`py-3 px-4 rounded-lg border border-gray-15 ${
                  activeAttions.includes(item) && 'bg-red-1 border-red-1'
                }`}
                onPress={() => handleCLickAttention(item)}>
                <Text
                  className={`font-sans text-sm font-normal text-gray-15 ${
                    activeAttions.includes(item) && 'text-lm-primary'
                  }`}>
                  {item}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
        <View>
          <TouchableOpacity
            className='bg-red-1 rounded-lg justify-center items-center h-[49px] mx-4 mt-9'
            onPress={handleChangeAttentions}
            disabled={!isChangesMade}
            style={{
              opacity: isChangesMade ? 1 : 0.5
            }}>
            <Text className='font-inter text-sm font-semibold text-lm-primary'>
              CHANGE ATTENTIONS
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            className='rounded-lg justify-center items-center h-[49px] mt-2'
            onPress={() => navigation.goBack()}>
            <Text className='font-inter text-sm font-semibold text-lm-primary'>
              Cancel
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
}

export default AttentionSettingsScreen;
