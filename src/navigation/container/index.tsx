import React, { useMemo, useState, useEffect } from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { AxiosError } from 'axios';

import {
  getFCMToken,
  listenForegroundNotifications,
  requestNotificationPermission,
  listenForTokenRefresh,
  handleBackgroundNotifications
} from 'lib/utils/fcm-messaging';
import useUser from 'store/user';
import { COLORS } from 'lib/colors';
import AuthStack from 'navigation/stacks/auth';
import BottomTabs from 'navigation/bottom-tabs';
import StoriesScreen from 'navigation/screens/stories';
import GalleryScreen from 'navigation/screens/gallery';
import AddPostScreen from 'navigation/screens/add-post';
import MyProfileStack from 'navigation/stacks/my-profile';
import FillProfileScreen from 'navigation/screens/fill-profile';
import UsersSearchScreen from 'navigation/screens/users-search';
import PublicProfileStack from 'navigation/stacks/public-profile';
import WatchAndEarnScreen from 'navigation/screens/watch-and-earn';
import NotificationsScreen from 'navigation/screens/notifications';
import { ACCOUNT_STATUS_DATA } from 'lib/constants/account-status';
import { sendFcmToken } from 'services/notification/send-fcm-token';
import { storeFCMToken } from 'lib/utils/fcm-token-manager';
import type { RootStackParamList } from 'types/navigation';
import AddStoryScreen from 'navigation/screens/add-story';
import {
  registerMirrorFlyUser,
  setMirrorFlyProfileData
} from 'services/mirrorfly';
import PreviewStoryScreen from 'navigation/screens/preview-story';
import PostScreen from 'navigation/screens/post';
import AddAdvScreen from 'navigation/screens/add-adv';
import AdCampaignsScreen from 'navigation/screens/ad-campaigns';
import PreviewCompanyScreen from 'navigation/screens/preview-company';
import RefundCompanyScreen from 'navigation/screens/refund-company';
import ChoosePublicationScreen from 'navigation/screens/choose-publication';
import EditAdvScreen from 'navigation/screens/edit-adv';
import EditPostScreen from 'navigation/screens/edit-post';
import BlockAccessStory from 'navigation/screens/block-access-story';
import AddLocationScreen from 'navigation/screens/add-location';
import AddReelScreen from 'navigation/screens/add-reel';
import LocationReelsScreen from 'navigation/screens/location-reels';
import PreviewPublishReelsScreen from 'navigation/screens/preview-publish-reels';
import BalanceDetailScreen from 'navigation/screens/wallet';
import EarningHistoryScreen from 'navigation/screens/earning-history';
import ScreenHeader from 'components/screen-header';
import MyReelsScreen from 'navigation/screens/my-reels';
import StatsReelScreen from 'navigation/screens/stats-reel';
import EditReelScreen from 'navigation/screens/edit-reel';
import ReelViewScreen from 'navigation/screens/reel-view';
import SelectDraftScreen from 'navigation/screens/select-draft';
import CaptionReelScreen from 'navigation/screens/caption-reel';
import NotFoundScreen from 'navigation/screens/not-found';
import StoryStatsScreen from 'navigation/screens/story-stats';
import ReportScreen from 'navigation/screens/report-profile';
import ReportDetailsScreen from 'navigation/screens/report-details';
import { STATUS_CODES } from 'http';
import MyProfileSettings from 'navigation/screens/my-profile-settings';

const Stack = createNativeStackNavigator<RootStackParamList>();

function RootContainer() {
  const user = useUser(state => state.user);

  const loggedIn = useUser(state => state.loggedIn);
  const [hasNotificationPermission, setHasNotificationPermission] =
    useState(false);

  const userStatusActive = useMemo(
    () => user?.account_status === ACCOUNT_STATUS_DATA.active,
    [user]
  );

  const initialRouteName = useMemo(
    () =>
      user ? (userStatusActive ? 'BottomTabs' : 'FillProfile') : 'AuthStack',
    []
  );

  useEffect(() => {
    if (loggedIn) {
      (async () => {
        try {
          const granted = await requestNotificationPermission();

          if (!granted) return;

          setHasNotificationPermission(true);

          const fcmToken = await getFCMToken();

          if (!fcmToken) return;

          await sendFcmToken(fcmToken);
        } catch (error) {
          if (error instanceof AxiosError) {
            console.log(error.response?.data);
          } else {
            console.log('An unexpected error occurred:', error);
          }
        }
      })();
    }
  }, [loggedIn]);

  // Set up background notification handler (only once)
  useEffect(() => {
    handleBackgroundNotifications();
  }, []);

  useEffect(() => {
    if (loggedIn && hasNotificationPermission) {
      const unsubscribe = listenForegroundNotifications();

      return () => unsubscribe;
    }
  }, [loggedIn, hasNotificationPermission]);

  // Handle FCM token refresh
  useEffect(() => {
    if (loggedIn) {
      const unsubscribe = listenForTokenRefresh(async (newToken) => {
        try {
          // Store the new token
          await storeFCMToken(newToken);
          
          // Send the new token to backend
          await sendFcmToken(newToken);
          
          console.log('FCM token refreshed and sent to backend');
        } catch (error) {
          console.error('Error handling FCM token refresh:', error);
        }
      });

      return () => unsubscribe();
    }
  }, [loggedIn]);

  useEffect(() => {
    if (user) {
      async function registerUser() {
        try {
          const res = await registerMirrorFlyUser(user?.user_id!);

          if (res) {
            await setMirrorFlyProfileData({
              nickName: user?.nickname || '',
              email: user?.email || '',
              image: user?.profile_photo || ''
            });
          }
        } catch (error) {
          console.log(error);
        }
      }

      registerUser();
    }
  }, [user]);

  return (
    <Stack.Navigator
      initialRouteName={initialRouteName}
      screenOptions={{
        headerShown: false,
        navigationBarColor: COLORS.primaryBg
      }}>
      {!user && (
        <>
          <Stack.Screen name='AuthStack' component={AuthStack} />
        </>
      )}
      {user && !userStatusActive && (
        <>
          <Stack.Screen name='FillProfile' component={FillProfileScreen} />
        </>
      )}
      {user && userStatusActive && (
        <>
          <Stack.Screen name='BottomTabs' component={BottomTabs} />
          <Stack.Screen name='MyProfile' component={MyProfileStack} />
          <Stack.Screen name='MyProfileSettings' component={MyProfileSettings} />
          <Stack.Screen name='PublicProfile' component={PublicProfileStack} />
          <Stack.Screen name='WatchAndEarn' component={WatchAndEarnScreen} />
          <Stack.Screen name='AddPost' component={AddPostScreen} />
          <Stack.Screen name='EditPost' component={EditPostScreen} />
          <Stack.Screen name='PreviewStory' component={PreviewStoryScreen} />
          <Stack.Screen name='AddStory' component={AddStoryScreen} />
          <Stack.Screen name='StoryStats' component={StoryStatsScreen} />
          <Stack.Screen name='AddAdv' component={AddAdvScreen} />
          <Stack.Screen name='EditAdv' component={EditAdvScreen} />
          <Stack.Screen name='BlockAccessStory' component={BlockAccessStory} />
          <Stack.Screen
            name='ChoosePublication'
            component={ChoosePublicationScreen}
          />
          <Stack.Screen name='AdCampaigns' component={AdCampaignsScreen} />
          <Stack.Screen
            name='PreviewCompany'
            component={PreviewCompanyScreen}
          />
          <Stack.Screen name='RefundCompany' component={RefundCompanyScreen} />
          <Stack.Screen
            name='Stories'
            component={StoriesScreen}
            options={{
              animation: 'fade'
            }}
          />
          <Stack.Screen name='UsersSearch' component={UsersSearchScreen} />
          <Stack.Screen name='Notifications' component={NotificationsScreen} />
          <Stack.Screen name='ReportProfile' component={ReportScreen} />
          <Stack.Screen name='ReportDetails' component={ReportDetailsScreen} />
          <Stack.Screen
            name='ImageGallery'
            component={GalleryScreen}
            options={{
              animation: 'fade',
              gestureEnabled: false
            }}
          />
          <Stack.Screen name='Post' component={PostScreen} />
          <Stack.Screen name='AddLocation' component={AddLocationScreen} />
          <Stack.Screen name='AddReel' component={AddReelScreen} />
          <Stack.Screen name='SelectDraft' component={SelectDraftScreen} />
          <Stack.Screen name='MyReels' component={MyReelsScreen} />
          <Stack.Screen name='StatsReel' component={StatsReelScreen} />
          <Stack.Screen name='EditReel' component={EditReelScreen} />
          <Stack.Screen name='LocationReels' component={LocationReelsScreen} />
          <Stack.Screen
            name='PreviewPublishReels'
            component={PreviewPublishReelsScreen}
          />
          <Stack.Screen name='BalanceDetail' component={BalanceDetailScreen} />
          <Stack.Screen
            name='EarningHistory'
            component={EarningHistoryScreen}
          />
          <Stack.Screen name='CaptionReel' component={CaptionReelScreen} />
          <Stack.Screen name='NotFound' component={NotFoundScreen} />
        </>
      )}
    </Stack.Navigator>
  );
}

export default RootContainer;
