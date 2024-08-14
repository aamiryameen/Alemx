import {
  type RouteProp,
  getFocusedRouteNameFromRoute,
} from '@react-navigation/native';
import type { BottomTabsParamList } from 'types/navigation';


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
