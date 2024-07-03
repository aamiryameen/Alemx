import { Linking } from 'react-native';
import { handleResponse } from '@coinbase/wallet-mobile-sdk';
import { BASE_APP_URL_SCHEME } from '@env';
import type { RootStackParamList } from 'types/navigation';
import type { LinkingOptions } from '@react-navigation/native';


export const APP_LINKS = {
  profile: 'user/',
  wallet: 'wallet/'
} as const;

const APP_LINKING_CONFIG: LinkingOptions<RootStackParamList>['config'] = {
  screens: {
    PublicProfile: {
      path: `${APP_LINKS.profile}:id/:refcode`,
    },
    BottomTabs: {
      screens: {
        WalletStack: {
          path: APP_LINKS.wallet,
        },
      },
    },
  },
};

export const APP_LINKING: LinkingOptions<RootStackParamList> = {
  prefixes: [
    BASE_APP_URL_SCHEME,
  ],
  config: APP_LINKING_CONFIG,
  subscribe(listener) {
    const onReceiveURL = ({ url }: { url: string }) => {
      const handleByCoinbaseSdk = handleResponse(new URL(url));

      if (!handleByCoinbaseSdk) {
        listener(url);
      }
    };

    const subscription = Linking.addEventListener('url', onReceiveURL);

    return () => {
      subscription.remove();
    };
  },
};
