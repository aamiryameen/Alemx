import {
  type RouteProp,
  getFocusedRouteNameFromRoute,
} from '@react-navigation/native';
import type { BottomTabsParamList } from 'types/navigation';


const CHATS_ROUTE_NAMES = ['Messages'];
const WALLET_ROUTE_NAMES = ['EarningHistory'];

export function showTabBarOnWallet(route: RouteProp<BottomTabsParamList, 'WalletStack'>) {
  const routeName = getFocusedRouteNameFromRoute(route) ?? '';

  if (WALLET_ROUTE_NAMES.includes(routeName)) {
    return {
      tabBarStyle: {
        display: 'none' as const,
      }
    }
  } else {
    return {}
  }
}

export function showTabBarOnChats(route: RouteProp<BottomTabsParamList, 'ChatsStack'>) {
  const routeName = getFocusedRouteNameFromRoute(route) ?? '';

  if (CHATS_ROUTE_NAMES.includes(routeName)) {
    return {
      tabBarStyle: {
        display: 'none' as const,
      }
    }
  } else {
    return {}
  }
}