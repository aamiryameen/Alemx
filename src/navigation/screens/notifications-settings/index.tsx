import React, { useState, useEffect } from 'react';
import { TouchableOpacity, View, Text, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CompositeScreenProps } from '@react-navigation/native';

import { showSuccessToast } from 'lib/utils/toast';

import ScreenHeader from 'components/screen-header';
import ToggleSwitch from 'components/toggle-switch';

import {
  changeNotificationsUser,
  type NotificationsUserData
} from 'services/user/change-notifications-user';
import useUser from 'store/user';

import type {
  MyProfileStackScreenProps,
  RootStackScreenProps
} from 'types/navigation';
import type { User } from 'types/base/User';
import { updateNotificationForElement } from 'services/user/notification-subtype-settings';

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
        value: true
      },
      {
        title: 'New comments',
        value: true
      },
      {
        title: 'Replies on my comments',
        value: true
      },
      {
        title: 'Somebody mentioned me',
        value: true
      },
      {
        title: 'Reactions to my posts',
        value: true
      },
      {
        title: 'New subscribers',
        value: true
      },
      {
        title: 'Important events',
        value: true
      }
    ]
  });
  const [notifyThroughData, setNotifyThroughData] = useState({
    title: 'Notify through',
    values: [
      {
        title: 'Push messages',
        value: true
      },
      {
        title: 'Email',
        value: true
      }
    ]
  });
  const user = useUser(state => state.user);
  const setUser = useUser(state => state.setUser);

  // Helper function to map notification titles to user field names
  function getNotificationFieldMapping(notificationTitle: string, value: boolean) {
    const mapping: Record<string, any> = {};
    
    switch (notificationTitle) {
      case 'Likes':
        mapping.notify_likes = value;
        break;
      case 'New comments':
        mapping.notify_comment_on_my_post = value;
        break;
      case 'Replies on my comments':
        mapping.notify_reply_to_my_comment = value;
        break;
      case 'Somebody mentioned me':
        mapping.notify_mention = value;
        break;
      case 'Reactions to my posts':
        mapping.notify_reaction_on_my_post = value;
        break;
      case 'New subscribers':
        mapping.notify_new_sub = value;
        break;
      case 'Important events':
        mapping.notify_important_events = value;
        break;
    }
    
    return mapping;
  }

  async function toggleMeNotification(notificationTitle: string) {
    if (!user?.user_id) {
      console.error('User ID not available');
      return;
    }

    // Find the current notification to get its new value
    const currentNotification = notifyMeData.values.find(n => n.title === notificationTitle);
    if (!currentNotification) {
      console.error('Notification not found:', notificationTitle);
      return;
    }

    const newValue = !currentNotification.value;

    try {
      // Make API call to update the specific notification setting
      await updateNotificationForElement(user.user_id, notificationTitle, newValue);
      
      // Update local state only after successful API call
      setNotifyMeData(prevState => {
        const updatedValues = prevState.values.map(notification => {
          if (notification.title === notificationTitle) {
            return { ...notification, value: newValue };
          }
          return notification;
        });
        return { ...prevState, values: updatedValues };
      });

      // Update user store with the new value
      setUser({
        ...(user as User),
        ...getNotificationFieldMapping(notificationTitle, newValue)
      });

      showSuccessToast(`${notificationTitle} notification ${newValue ? 'enabled' : 'disabled'}`);
    } catch (error) {
      console.error('Error updating notification setting:', error);
      showSuccessToast('Failed to update notification setting');
    }
  }

  async function toggleThroughNotification(notificationTitle: string) {
    if (!user?.user_id) {
      console.error('User ID not available');
      return;
    }

    // Find the current notification to get its new value
    const currentNotification = notifyThroughData.values.find(n => n.title === notificationTitle);
    if (!currentNotification) {
      console.error('Notification not found:', notificationTitle);
      return;
    }

    const newValue = !currentNotification.value;

    try {
      // For "Notify through" settings, we might need a different API endpoint
      // For now, we'll update the local state and user store
      // You may need to create a separate API call for these settings
      
      setNotifyThroughData(prevState => {
        const updatedValues = prevState.values.map(notification => {
          if (notification.title === notificationTitle) {
            return { ...notification, value: newValue };
          }
          return notification;
        });

        const pushMessagesToggled = updatedValues.find(
          notification => notification.title === 'Push messages'
        )?.value;

        if (pushMessagesToggled !== undefined) {
          setNotifyMeData(prevNotifyMeData => ({
            ...prevNotifyMeData,
            values: prevNotifyMeData.values.map(notification => ({
              ...notification,
              value: pushMessagesToggled
            }))
          }));
        }

        return { ...prevState, values: updatedValues };
      });

      // Update user store
      const fieldMapping: Record<string, any> = {};
      if (notificationTitle === 'Push messages') {
        fieldMapping.notify_push_messages = newValue;
      } else if (notificationTitle === 'Email') {
        fieldMapping.notify_email = newValue;
      }

      setUser({
        ...(user as User),
        ...fieldMapping
      });

      showSuccessToast(`${notificationTitle} ${newValue ? 'enabled' : 'disabled'}`);
    } catch (error) {
      console.error('Error updating notification setting:', error);
      showSuccessToast('Failed to update notification setting');
    }
  }

  // This function is no longer needed since we're using individual API calls
  // But keeping it for backward compatibility or as a fallback
  async function handleChangeNotificationsUser() {
    try {
      const data: NotificationsUserData = {
        notify_likes: notifyMeData.values[0]?.value || false,
        notify_comment_on_my_post: notifyMeData.values[1]?.value || false,
        notify_reply_to_my_comment: notifyMeData.values[2]?.value || false,
        notify_mention: notifyMeData.values[3]?.value || false,
        notify_reaction_on_my_post: notifyMeData.values[4]?.value || false,
        notify_new_sub: notifyMeData.values[5]?.value || false,
        notify_important_events: notifyMeData.values[6]?.value || false,
        notify_push_messages: notifyThroughData.values[0]?.value || false,
        notify_email: notifyThroughData.values[1]?.value || false
      };

      await changeNotificationsUser(data);
      showSuccessToast('Notification settings updated');

      setUser({
        ...(user as User),
        ...data
      });

      navigation.goBack();
    } catch (e) {
      console.log('Error change notifications user: ' + e);
    }
  }

  useEffect(() => {
    const isAnyNotificationActive = notifyMeData.values.some(
      notification => notification.value
    );

    setNotifyThroughData(prevState => {
      const updatedValues = prevState.values.map(notification => {
        if (notification.title === 'Push messages') {
          return { ...notification, value: isAnyNotificationActive };
        }
        return notification;
      });
      return { ...prevState, values: updatedValues };
    });
  }, [notifyMeData]);

  useEffect(() => {
    user &&
      setNotifyMeData(prevState => ({
        ...prevState,
        values: prevState.values.map((item, index) => {
          switch (item.title) {
            case 'Likes':
              return { ...item, value: user.notify_likes };
            case 'New comments':
              return { ...item, value: user.notify_comment_on_my_post };
            case 'Replies on my comments':
              return { ...item, value: user.notify_reply_to_my_comment };
            case 'Somebody mentioned me':
              return { ...item, value: user.notify_mention };
            case 'Reactions to my posts':
              return { ...item, value: user.notify_reaction_on_my_post };
            case 'New subscribers':
              return { ...item, value: user.notify_new_sub };
            case 'Important events':
              return { ...item, value: user.notify_important_events };
            default:
              return item;
          }
        })
      }));
    user &&
      setNotifyThroughData(prevState => ({
        ...prevState,
        values: prevState.values.map((item, index) => {
          switch (item.title) {
            case 'Push messages':
              return { ...item, value: user.notify_push_messages };
            case 'Email':
              return { ...item, value: user.notify_email };
            default:
              return item;
          }
        })
      }));
  }, [user]);

  return (
    <SafeAreaView className='flex-1' edges={['bottom']}>
      <ScreenHeader
        title='Notifications Settings'
        customHandle={() => navigation.goBack()}
      />
      <ScrollView>
        <View className='bg-dm-primary rounded-2xl border border-gray-2 m-4 pt-6 pb-5'>
          <View className='border-b border-blue-2 pb-4'>
            <Text className='px-4 font-inter text-xl font-medium text-lm-primary '>
              {notifyMeData.title}
            </Text>
          </View>
          {notifyMeData.values.map((item, index) => (
            <View
              className='flex-row items-center justify-between py-5 border-b border-blue-2 px-4'
              key={index}>
              <Text className='font-inter text-sm font-normal text-gray-5'>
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
        <View className='bg-dm-primary rounded-2xl border border-gray-2 m-4 mt-0 pt-6 pb-5'>
          <View className='border-b border-blue-2 pb-4'>
            <Text className='px-4 font-inter text-xl font-medium text-lm-primary '>
              {notifyThroughData.title}
            </Text>
          </View>
          {notifyThroughData.values.map((item, index) => (
            <View
              className='flex-row items-center justify-between py-5 border-b border-blue-2 px-4'
              key={index}>
              <Text className='font-inter text-sm font-normal text-gray-5'>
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
      </ScrollView>
    </SafeAreaView>
  );
}

export default NotificationsSettingsScreen;
