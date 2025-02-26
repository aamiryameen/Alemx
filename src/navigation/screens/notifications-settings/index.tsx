import React, { useMemo, useState, useCallback, useRef } from 'react';
import {
  TouchableOpacity,
  View,
  findNodeHandle,
  UIManager,
  Text,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { CompositeScreenProps } from '@react-navigation/native';
import {
  MyProfileStackScreenProps,
  RootStackScreenProps,
} from 'types/navigation';
import ScreenHeader from 'components/screen-header';
import ToggleSwitch from 'components/toggle-switch';

type ScreenProps = CompositeScreenProps<
  RootStackScreenProps<'MyProfile'>,
  MyProfileStackScreenProps<'MyFollowers'>
>;

function NotificationsSettingsScreen({ navigation }: ScreenProps) {
  const [notifyMeData, setNotifyMeData] = useState({
    title: 'Notify me about',
    values: [
      {
        title: 'Likes',
        value: false,
      },
      {
        title: 'New comments',
        value: false,
      },
      {
        title: 'Replies on my comments',
        value: false,
      },
      {
        title: 'Somebody mentioned me',
        value: true,
      },
      {
        title: 'Reactions to my posts',
        value: true,
      },
      {
        title: 'New subscribers',
        value: true,
      },
      {
        title: 'Important events',
        value: false,
      },
    ],
  });
  const [notifyThroughData, setNotifyThroughData] = useState({
    title: 'Notify through',
    values: [
      {
        title: 'Push messages',
        value: true,
      },
      {
        title: 'Email',
        value: true,
      },
    ],
  });

  const toggleMeNotification = (notificationTitle: string) => {
    setNotifyMeData(prevState => {
      const updatedValues = prevState.values.map(notification => {
        if (notification.title === notificationTitle) {
          return { ...notification, value: !notification.value };
        }
        return notification;
      });
      return { ...prevState, values: updatedValues };
    });
  };

  const toggleThroughNotification = (notificationTitle: string) => {
    setNotifyThroughData(prevState => {
      const updatedValues = prevState.values.map(notification => {
        if (notification.title === notificationTitle) {
          return { ...notification, value: !notification.value };
        }
        return notification;
      });
      return { ...prevState, values: updatedValues };
    });
  };

  return (
    <SafeAreaView className="flex-1" edges={['bottom']}>
      <ScreenHeader
        title="Notifications Settings"
        customHandle={() => navigation.goBack()}
      />
      <ScrollView>
        <View className="bg-dm-primary rounded-2xl border border-gray-2 m-4 pt-6 pb-5">
          <View className="border-b border-blue-2 pb-4">
            <Text className="px-4 font-inter text-xl font-medium text-lm-primary ">
              {notifyMeData.title}
            </Text>
          </View>
          {notifyMeData.values.map((item, index) => (
            <View
              className="flex-row items-center justify-between py-5 border-b border-blue-2 px-4"
              key={index}>
              <Text className="font-inter text-sm font-normal text-gray-5">
                {item.title}
              </Text>
              <ToggleSwitch
                value={item.value}
                onToggle={() => toggleMeNotification(item.title)}
                isLight
              />
            </View>
          ))}
        </View>
        <View className="bg-dm-primary rounded-2xl border border-gray-2 m-4 mt-0 pt-6 pb-5">
          <View className="border-b border-blue-2 pb-4">
            <Text className="px-4 font-inter text-xl font-medium text-lm-primary ">
              {notifyMeData.title}
            </Text>
          </View>
          {notifyThroughData.values.map((item, index) => (
            <View
              className="flex-row items-center justify-between py-5 border-b border-blue-2 px-4"
              key={index}>
              <Text className="font-inter text-sm font-normal text-gray-5">
                {item.title}
              </Text>
              <ToggleSwitch
                value={item.value}
                onToggle={() => toggleThroughNotification(item.title)}
                isLight
              />
            </View>
          ))}
        </View>
        <TouchableOpacity className="bg-red-1 rounded-lg justify-center items-center h-[49px] mx-4 mt-[17px]">
          <Text className="font-inter text-sm font-semibold text-lm-primary">
            UPDATE SETTINGS
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          className="rounded-lg justify-center items-center h-[49px] mx-4 mt-2"
          onPress={() => navigation.goBack()}>
          <Text className="font-inter text-sm font-semibold text-lm-primary">
            Cancel
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

export default NotificationsSettingsScreen;
