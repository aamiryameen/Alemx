import {
  type RouteProp,
  getFocusedRouteNameFromRoute
} from '@react-navigation/native';
import type { BottomTabsParamList } from 'types/navigation';

export const HIDE_TABBAR_CHATS_ROUTE_NAMES = ['Messages'];
export const HIDE_TABBAR_WALLET_ROUTE_NAMES = ['EarningHistory'];

export function showTabBarOnWallet(
  route: RouteProp<BottomTabsParamList, 'WalletStack'>
) {
  const routeName = getFocusedRouteNameFromRoute(route) ?? '';

  if (HIDE_TABBAR_WALLET_ROUTE_NAMES.includes(routeName)) {
    return {
      tabBarStyle: {
        display: 'none' as const
      }
    };
  } else {
    return {};
  }
}

export function showTabBarOnChats(
  route: RouteProp<BottomTabsParamList, 'ChatsStack'>
) {
  const routeName = getFocusedRouteNameFromRoute(route) ?? '';

  if (HIDE_TABBAR_CHATS_ROUTE_NAMES.includes(routeName)) {
    return {
      tabBarStyle: {
        display: 'none' as const
      }
    };
  } else {
    return {};
  }
}

export function showTabBarOnReels(
  route: RouteProp<BottomTabsParamList, 'ReelsStack'>
) {
  const routeName = getFocusedRouteNameFromRoute(route) ?? '';

  if (HIDE_TABBAR_CHATS_ROUTE_NAMES.includes(routeName)) {
    return {
      tabBarStyle: {
        display: 'none' as const
      }
    };
  } else {
    return {};
  }
}
