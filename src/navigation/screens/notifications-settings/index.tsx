import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CompositeScreenProps, useFocusEffect } from '@react-navigation/native';

import { showSuccessToast } from 'lib/utils/toast';

import ScreenHeader from 'components/screen-header';
import ToggleSwitch from 'components/toggle-switch';

import useUser from 'store/user';

import type {
  MyProfileStackScreenProps,
  RootStackScreenProps
} from 'types/navigation';
import type { User } from 'types/base/User';
import { updateNotificationForElement } from 'services/user/notification-subtype-settings';
import { updateGlobalNotificationSettings, getNotificationPreferences } from 'services/user/global-notification-settings';
import { getNotificationCategories, getNotificationStatus, type CategoryData, type GlobalSettings } from 'services/user/notification-categories';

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
  const [isLoading, setIsLoading] = useState(true);


  // Load initial data function
  async function loadInitialData() {
    try {
      setIsLoading(true);
      
      // Fetch notification categories and preferences in parallel
      const [categoriesResponse, preferencesResponse] = await Promise.all([
        getNotificationCategories(),
        getNotificationPreferences()
      ]);
      
      
      // Update notification settings based on categories API data
      if (categoriesResponse.success && categoriesResponse.data.categories) {
        setNotifyMeData(prevState => ({
          ...prevState,
          values: prevState.values.map((item) => {
            const enabled = getNotificationStatus(categoriesResponse.data.categories, item.title as any);
            return { ...item, value: enabled };
          })
        }));
      }

      // Update global settings (push/email) from preferences API
      if (preferencesResponse.success && preferencesResponse.data.global_settings) {
        setNotifyThroughData(prevState => ({
          ...prevState,
          values: prevState.values.map((item) => {
            if (item.title === 'Push messages') {
              return { ...item, value: preferencesResponse.data.global_settings.push_notifications };
            } else if (item.title === 'Email') {
              return { ...item, value: preferencesResponse.data.global_settings.email_notifications };
            }
            return item;
          })
        }));
      }

      // Update user store with the latest data from API
      if (user) {
        const updatedUserData = { ...user };
        
        // Update notification fields based on categories API response
        if (categoriesResponse.success && categoriesResponse.data.categories) {
          notifyMeData.values.forEach((item) => {
            const enabled = getNotificationStatus(categoriesResponse.data.categories, item.title as any);
            const fieldMapping = getNotificationFieldMapping(item.title, enabled);
            Object.assign(updatedUserData, fieldMapping);
          });
        }

        // Update global settings from preferences API
        if (preferencesResponse.success && preferencesResponse.data.global_settings) {
          updatedUserData.notify_push_messages = preferencesResponse.data.global_settings.push_notifications;
          updatedUserData.notify_email = preferencesResponse.data.global_settings.email_notifications;
        }

        setUser(updatedUserData);
      }
    } catch (error: any) {
      console.error('Error loading notification settings:', error);
      
      // Only show error message for network issues, not for database conflicts
      if (error?.code === 'NETWORK_ERROR' || !error?.response) {
        showSuccessToast('Unable to load settings. Using saved preferences.');
      }
      
      // Fallback to user data if API fails
      if (user) {
        setNotifyMeData(prevState => ({
          ...prevState,
          values: prevState.values.map((item) => {
            switch (item.title) {
              case 'Likes':
                return { ...item, value: user.notify_likes || false };
              case 'New comments':
                return { ...item, value: user.notify_comment_on_my_post || false };
              case 'Replies on my comments':
                return { ...item, value: user.notify_reply_to_my_comment || false };
              case 'Somebody mentioned me':
                return { ...item, value: user.notify_mention || false };
              case 'Reactions to my posts':
                return { ...item, value: user.notify_reaction_on_my_post || false };
              case 'New subscribers':
                return { ...item, value: user.notify_new_sub || false };
              default:
                return item;
            }
          })
        }));

        setNotifyThroughData(prevState => ({
          ...prevState,
          values: prevState.values.map((item) => {
            if (item.title === 'Push messages') {
              return { ...item, value: user.notify_push_messages || false };
            } else if (item.title === 'Email') {
              return { ...item, value: user.notify_email || false };
            }
            return item;
          })
        }));
      }
    } finally {
      setIsLoading(false);
    }
  }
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
    }
    
    return mapping;
  }

  async function toggleMeNotification(notificationTitle: string) {
    if (!user?.user_id) {
      console.error('User ID not available');
      showSuccessToast('User not available. Please try again.');
      return;
    }

    // Find the current notification to get its new value
    const currentNotification = notifyMeData.values.find(n => n.title === notificationTitle);
    if (!currentNotification) {
      console.error('Notification not found:', notificationTitle);
      showSuccessToast('Notification setting not found. Please try again.');
      return;
    }

    const newValue = !currentNotification.value;
    const previousValue = currentNotification.value;

    // Optimistically update UI first for better UX
    setNotifyMeData(prevState => {
      const updatedValues = prevState.values.map(notification => {
        if (notification.title === notificationTitle) {
          return { ...notification, value: newValue };
        }
        return notification;
      });
      return { ...prevState, values: updatedValues };
    });

    try {
      // Make API call to update the specific notification setting
      await updateNotificationForElement(user.user_id, notificationTitle, newValue);
      
      // Update user store to persist settings across navigation
      setUser({
        ...(user as User),
        ...getNotificationFieldMapping(notificationTitle, newValue)
      });

      showSuccessToast(`${notificationTitle} notification ${newValue ? 'enabled' : 'disabled'}`);
    } catch (error: any) {
      console.error('Error updating notification setting:', error);
      
      // Revert the toggle state on error
      setNotifyMeData(prevState => {
        const revertedValues = prevState.values.map(notification => {
          if (notification.title === notificationTitle) {
            return { ...notification, value: previousValue };
          }
          return notification;
        });
        return { ...prevState, values: revertedValues };
      });
      
      // Provide user-friendly error messages
      if (error?.response?.status === 409) {
        showSuccessToast('Unable to update setting. Please try again.');
      } else if (error?.response?.status >= 500) {
        showSuccessToast('Server temporarily unavailable. Please try again later.');
      } else if (error?.code === 'NETWORK_ERROR' || !error?.response) {
        showSuccessToast('Please check your internet connection and try again.');
      } else if (error?.message?.includes('transaction') || error?.message?.includes('Row was updated')) {
        // Handle database transaction conflicts silently
        showSuccessToast('Setting updated. Please refresh if needed.');
      } else {
        showSuccessToast('Unable to update setting. Please try again.');
      }
    }
  }

  async function toggleThroughNotification(notificationTitle: string) {
    if (!user?.user_id) {
      console.error('User ID not available');
      showSuccessToast('User not available. Please try again.');
      return;
    }

    // Find the current notification to get its new value
    const currentNotification = notifyThroughData.values.find(n => n.title === notificationTitle);
    if (!currentNotification) {
      console.error('Notification not found:', notificationTitle);
      showSuccessToast('Notification setting not found. Please try again.');
      return;
    }

    const newValue = !currentNotification.value;
    const previousValue = currentNotification.value;

    // Optimistically update UI first for better UX
    setNotifyThroughData(prevState => {
      const updatedState = {
        ...prevState,
        values: prevState.values.map(notification => {
          if (notification.title === notificationTitle) {
            return { ...notification, value: newValue };
          }
          return notification;
        })
      };
      return updatedState;
    });

    try {
      let updateData = {};
      
      if (notificationTitle === 'Push messages') {
        updateData = { push_notifications: newValue };
      } else if (notificationTitle === 'Email') {
        updateData = { email_notifications: newValue };
      }

      // Make the API call
      const response = await updateGlobalNotificationSettings(updateData);
      console.log('Global settings update response:', response);

      // Update user store to persist settings across navigation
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
    } catch (error: any) {
      console.error('Error updating notification setting:', error);
      
      // Revert the toggle state on error
      setNotifyThroughData(prevState => {
        const revertedState = {
          ...prevState,
          values: prevState.values.map(notification => {
            if (notification.title === notificationTitle) {
              return { ...notification, value: previousValue };
            }
            return notification;
          })
        };
        return revertedState;
      });
      
      // Provide user-friendly error messages
      if (error?.response?.status === 409) {
        showSuccessToast('Unable to update setting. Please try again.');
      } else if (error?.response?.status >= 500) {
        showSuccessToast('Server temporarily unavailable. Please try again later.');
      } else if (error?.code === 'NETWORK_ERROR' || !error?.response) {
        showSuccessToast('Please check your internet connection and try again.');
      } else if (error?.message?.includes('transaction') || error?.message?.includes('Row was updated')) {
        // Handle database transaction conflicts silently
        showSuccessToast('Setting updated. Please refresh if needed.');
      } else {
        showSuccessToast('Unable to update setting. Please try again.');
      }
    }
  }
     // Load initial data when component mounts or user changes
     useEffect(() => {
       loadInitialData();
     }, [user?.user_id]); // Reload when user changes

     // Reload data when screen comes into focus to ensure latest state
     useFocusEffect(
       React.useCallback(() => {
         if (user?.user_id) {
           loadInitialData();
         }
       }, [user?.user_id])
     );

     // No need for separate user data loading since we're using API data
    if (isLoading) {
      return (
        <SafeAreaView className='flex-1' edges={['bottom']}>
          <ScreenHeader
            title='Notifications Settings'
            customHandle={() => navigation.goBack()}
          />
          <View className="flex-1 justify-center items-center">
            <Text className='font-inter text-sm font-normal text-white'>Loading...</Text>
          </View>
        </SafeAreaView>
      );
    }
  
  return (
    <SafeAreaView className='flex-1' edges={['bottom']}>
      <ScreenHeader
        title='Notifications Settings'
          textStyles='text-xl font-int-medium text-center'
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