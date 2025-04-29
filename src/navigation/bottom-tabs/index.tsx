import React from 'react';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';

import ChatsStack from 'navigation/stacks/chats';

import TabBarActionButton from 'components/tab-bar-action-button';

import { COLORS } from 'lib/colors';
import HomeStack from 'navigation/stacks/home';
import { IS_IOS } from 'lib/constants/platform';
import WalletStack from 'navigation/stacks/wallet';
import ReelsStack from 'navigation/stacks/reels';
import { navigationRef } from 'lib/utils/navigation';
import {
  showTabBarOnChats,
  showTabBarOnWallet,
  showTabBarOnReels
} from 'lib/utils/bottom-tabs';

import type { BottomTabsParamList } from 'types/navigation';

import HomeIcon from 'assets/svgs/home.svg';
import ChatIcon from 'assets/svgs/chat.svg';
import WalletIcon from 'assets/svgs/wallet.svg';
import ReelsIcon from 'assets/svgs/reels.svg';

const Tab = createBottomTabNavigator<BottomTabsParamList>();

function BottomTabs() {
  const { bottom } = useSafeAreaInsets();

  return (
    <>
      <Tab.Navigator
        screenOptions={{
          tabBarStyle: {
            backgroundColor: COLORS.primaryBg,
            borderTopColor: IS_IOS ? COLORS.primaryBg : COLORS.brdrPrimaryDm,
            borderTopWidth: IS_IOS ? 0 : 1,
            height: bottom + 60,
            paddingTop: 10,
            shadowColor: COLORS.gray50,
            shadowOpacity: 0.1,
            shadowRadius: 0.1,
            elevation: 5
          },
          tabBarActiveTintColor: COLORS.lightBlue,
          tabBarInactiveTintColor: COLORS.txtDmPrimary,
          tabBarAllowFontScaling: false,
          tabBarHideOnKeyboard: true,
          tabBarLabelStyle: {
            fontSize: 12,
            fontFamily: 'Inter-Medium'
          }
        }}
        initialRouteName='HomeStack'>
        <Tab.Screen
          name='HomeStack'
          component={HomeStack}
          options={{
            tabBarIcon: ({ focused }) => (
              <View className='justify-center items-center'>
                <HomeIcon color={focused ? 'white' : '#4E455A'} />
              </View>
            ),
            tabBarLabel: () => null,
            headerShown: false
          }}
        />

        <Tab.Screen
          name='WalletStack'
          component={WalletStack}
          options={({ route }) => {
            return {
              tabBarIcon: ({ focused }) => (
                <View className='justify-center items-center'>
                  <WalletIcon color={focused ? 'white' : '#4E455A'} />
                </View>
              ),
              tabBarLabel: () => null,
              headerShown: false,
              ...showTabBarOnWallet(route)
            };
          }}
        />
        <Tab.Screen
          name='ActionButton'
          component={() => null}
          options={{
            tabBarButton: props => (
              <View {...props}>
                <TabBarActionButton />
              </View>
            )
          }}
        />
        {/* <Tab.Screen
          name='ReelsStack'
          component={ReelsStack}
          options={({ route }) => {
            return {
              tabBarIcon: ({ focused }) => (
                <View className='justify-center items-center'>
                  <ReelsIcon color={focused ? 'white' : '#4E455A'} />
                </View>
              ),
              tabBarLabel: () => null,
              headerShown: false,
              ...showTabBarOnReels(route)
            };
          }}
          listeners={{
            tabPress: e => {
              e.preventDefault();

              navigationRef.reset({
                index: 0,
                routes: [
                  {
                    name: 'ReelsStack',
                    params: {
                      screen: 'Reels'
                    }
                  }
                ]
              });
            }
          }}
        /> */}
        <Tab.Screen
          name='ChatsStack'
          component={ChatsStack}
          options={({ route }) => {
            return {
              tabBarIcon: ({ focused }) => (
                <View className='justify-center items-center'>
                  <ChatIcon color={focused ? 'white' : '#4E455A'} />
                </View>
              ),
              tabBarLabel: () => null,
              headerShown: false,
              ...showTabBarOnChats(route)
            };
          }}
          listeners={{
            tabPress: e => {
              e.preventDefault();

              navigationRef.reset({
                index: 0,
                routes: [
                  {
                    name: 'ChatsStack',
                    params: {
                      screen: 'Chats'
                    }
                  }
                ]
              });
            }
          }}
        />
      </Tab.Navigator>
    </>
  );
}

export default BottomTabs;
