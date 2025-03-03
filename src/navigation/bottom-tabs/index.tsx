import React, { useCallback, useRef, useState } from 'react';
import { TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';

import BottomBtns from 'components/bottom-btns';
import ChatsStack from 'navigation/stacks/chats';

import { COLORS } from 'lib/colors';
import HomeStack from 'navigation/stacks/home';
import { IS_IOS } from 'lib/constants/platform';
import WalletStack from 'navigation/stacks/wallet';
import { navigationRef } from 'lib/utils/navigation';
import { showTabBarOnChats, showTabBarOnWallet } from 'lib/utils/bottom-tabs';

import type { BottomTabsParamList } from 'types/navigation';
import type { BottomSheetModal } from '@gorhom/bottom-sheet';

import HomeIcon from 'assets/svgs/home.svg';
import BtnPlusIcon from 'assets/svgs/btnPlus.svg';
import ChatIcon from 'assets/svgs/chat.svg';
import WalletIcon from 'assets/svgs/wallet.svg';

const Tab = createBottomTabNavigator<BottomTabsParamList>();

const TabBarCircle = ({ focused }: { focused: boolean }) => (
  <View
    className={`w-2 h-2 rounded-full mt-1 ${
      focused ? 'bg-red' : 'bg-transparent'
    }`}
  />
);

function BottomTabs() {
  const { bottom } = useSafeAreaInsets();
  const menuSheetRef = useRef<BottomSheetModal>(null);

  const handleMenuPress = useCallback(() => {
    menuSheetRef.current?.present();
  }, []);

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
                <TabBarCircle focused={focused} />
              </View>
            ),
            tabBarLabel: () => null,
            headerShown: false
          }}
        />
        <Tab.Screen
          name='ActionButton'
          component={() => null}
          options={{
            tabBarButton: props => (
              <TouchableOpacity
                {...props}
                className='justify-center items-center top-[-15px]'
                onPress={handleMenuPress}>
                <BtnPlusIcon color='#4E455A' />
              </TouchableOpacity>
            )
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
                  <TabBarCircle focused={focused} />
                </View>
              ),
              tabBarLabel: () => null,
              headerShown: false,
              ...showTabBarOnWallet(route)
            };
          }}
        />
        <Tab.Screen
          name='ChatsStack'
          component={ChatsStack}
          options={({ route }) => {
            return {
              tabBarIcon: ({ focused }) => (
                <View className='justify-center items-center'>
                  <ChatIcon color={focused ? 'white' : '#4E455A'} />
                  <TabBarCircle focused={focused} />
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
      <BottomBtns menuSheetRef={menuSheetRef} />
    </>
  );
}

export default BottomTabs;
