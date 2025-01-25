import React, { useState, useCallback } from 'react';
import { View, Text, TouchableOpacity, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { CompositeScreenProps } from '@react-navigation/native';
import {
  MyProfileStackScreenProps,
  RootStackScreenProps,
} from 'types/navigation';
import ScreenHeader from 'components/screen-header';
import useBlockUsers from 'services/user/block-users';
import { unBlockUser } from 'services/user/block-user';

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
    'Healthcare',
  ];
  const [activeAttions, setAttions] = useState<string[]>([]);

  const handleCLickAttention = (action: string) => {
    setAttions(prevActions => {
      if (prevActions.includes(action)) {
        return prevActions.filter(a => a !== action);
      } else {
        return [...prevActions, action];
      }
    });
  };

  return (
    <SafeAreaView
      className="flex-1"
      edges={['bottom', 'left', 'right']}
      style={{ paddingBottom: 130 }}>
      <ScreenHeader
        title="Paid Attention Settings"
        customHandle={() => navigation.goBack()}
      />
      <View className="bg-dm-primary rounded-2xl mx-4 px-4 pt-[43px] pb-4 border border-gray-2 flex-col justify-between h-full ">
        <View className="px-5">
          <Text className="font-sans text-xl font-normal text-center text-lm-primary">
            Attention Filter
          </Text>
          <Text className="font-sans text-base font-light text-center text-gray-14 mt-4">
            Set up your interests to choose subjects you want to pay attention
          </Text>
          <View
            className="flex-row flex-wrap justify-center mt-12"
            style={{
              gap: 12,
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
          <TouchableOpacity className="bg-red-1 rounded-lg justify-center items-center h-[49px] mx-4 mt-9">
            <Text className="font-inter text-sm font-semibold text-lm-primary">
              CONTINUE
            </Text>
          </TouchableOpacity>
          <TouchableOpacity className="rounded-lg justify-center items-center h-[49px] mt-2">
            <Text className="font-inter text-sm font-semibold text-lm-primary">
              Skip
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
}

export default AttentionSettingsScreen;
