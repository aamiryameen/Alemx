import React, {
  useMemo,
  useState,
  useEffect,
} from 'react';
import { useMMKVString } from 'react-native-mmkv';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import {
  getFCMToken,
  listenForegroundNotifications,
  requestNotificationPermission,
} from 'lib/utils/fcm-messaging';
import useUser from 'store/user';
import { COLORS } from 'lib/colors';
import AuthStack from 'navigation/stacks/auth';
import BottomTabs from 'navigation/bottom-tabs';
import { StorageConfig } from 'lib/config/storage';
import StoriesScreen from 'navigation/screens/stories';
import GalleryScreen from 'navigation/screens/gallery';
import AddPostScreen from 'navigation/screens/add-post';
import MyProfileStack from 'navigation/stacks/my-profile';
import FillProfileScreen from 'navigation/screens/fill-profile';
import UsersSearchScreen from 'navigation/screens/users-search';
import WatchAndEarnScreen from 'navigation/screens/watch-and-earn';
import NotificationsScreen from 'navigation/screens/notifications';
import { ACCOUNT_STATUS_DATA } from 'lib/constants/account-status';
import PublicProfileScreen from 'navigation/screens/public-profile';
import { sendFcmToken } from 'services/notification/send-fcm-token';
import type { RootStackParamList } from 'types/navigation';
  

const Stack = createNativeStackNavigator<RootStackParamList>();

function RootContainer() {
  const user = useUser(state => state.user);
  const loggedIn = useUser(state => state.loggedIn);

  const [savedFcmToken, setSavedFcmToken] = useMMKVString(StorageConfig.fcmToken);
  const [hasNotificationPermission, setHasNotificationPermission] = useState(false);

  const userStatusActive = useMemo(
    () => user?.account_status === ACCOUNT_STATUS_DATA.active, [user]
  );

  const initialRouteName = useMemo(
    () => user ? (userStatusActive ? 'BottomTabs' : 'FillProfile') : 'AuthStack', []
  );

  useEffect(() => {
    if (loggedIn) {
      (async () => {
        try {
          const granted = await requestNotificationPermission();

          if (!granted) return;

          setHasNotificationPermission(true);

          const fcmToken = await getFCMToken();

          if (fcmToken) {
            await sendFcmToken(fcmToken);

            setSavedFcmToken(fcmToken);
          }
        } catch (error) {
          // @ts-ignore
          console.log(error.response.data);
        }      
      })();
    }
  }, [loggedIn]);

  useEffect(() => {
    if (loggedIn && savedFcmToken && hasNotificationPermission) {
      const unsubscribe = listenForegroundNotifications();

      return () => unsubscribe;
    }
  }, [loggedIn, savedFcmToken, hasNotificationPermission]);

  return (
    <Stack.Navigator
      initialRouteName={initialRouteName}
      screenOptions={{
        headerShown: false,
        navigationBarColor: COLORS.primaryBg,
      }}
    >
      {!user && (
        <>
          <Stack.Screen
            name='AuthStack'
            component={AuthStack}
          />
        </>
      )}
      {(user && !userStatusActive) && (
        <Stack.Screen
          name='FillProfile'
          component={FillProfileScreen}
        />
      )}
      {user && userStatusActive && (
        <>
          <Stack.Screen
            name='BottomTabs'
            component={BottomTabs}
          />
          <Stack.Screen
            name='MyProfile'
            component={MyProfileStack}
          />
          <Stack.Screen
            name='PublicProfile'
            component={PublicProfileScreen}
          />
          <Stack.Screen
            name='WatchAndEarn'
            component={WatchAndEarnScreen}
          />
          <Stack.Screen
            name='AddPost'
            component={AddPostScreen}
          />
          <Stack.Screen
            name='Stories'
            component={StoriesScreen}
            options={{
              animation: 'fade',
            }}
          />
          <Stack.Screen
            name='UsersSearch'
            component={UsersSearchScreen}
          />
          <Stack.Screen
            name='Notifications'
            component={NotificationsScreen}
          />
          <Stack.Screen
            name='ImageGallery'
            component={GalleryScreen}
            options={{
              animation: 'fade',
              gestureEnabled: false,
            }}
          />
        </>
      )}
    </Stack.Navigator>
  );
}

export default RootContainer;
