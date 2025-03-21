import { Linking } from 'react-native';
import { secureStorage } from 'lib/storage/secure';
import { StorageConfig } from 'lib/config/storage';
import messaging from '@react-native-firebase/messaging';
// import { handleResponse } from '@coinbase/wallet-mobile-sdk';
import { BASE_APP_URL_SCHEME, BASE_URL } from '@env';
import type { RootStackParamList } from 'types/navigation';
import type { LinkingOptions } from '@react-navigation/native';
import useFieldLinkAuth from 'store/link';
import { navigationRef } from 'lib/utils/navigation';

function handleReferralCode(url: string) {
  if (url && url.includes('user')) {
    const splittedUrl = url.split('/');
    const referralCode = splittedUrl[splittedUrl.length - 1];

    if (referralCode) {
      secureStorage.set(StorageConfig.installReferrer, referralCode);
    }
  }
}

export const APP_LINKS = {
  profile: 'user/',
  wallet: 'wallet/',
  watchAndEarn: 'watchearn/',
  messages: 'messages/',
  login: 'login/',
  register: 'register/'
} as const;

const APP_LINKING_CONFIG: LinkingOptions<RootStackParamList>['config'] = {
  screens: {
    PublicProfile: {
      screens: {
        Profile: {
          path: `${APP_LINKS.profile}:id/:refcode`
        }
      }
    },
    BottomTabs: {
      screens: {
        WalletStack: {
          path: APP_LINKS.wallet
        },
        ChatsStack: {
          screens: {
            Messages: {
              path: `${APP_LINKS.messages}:userId/:chatUser`
            }
          }
        }
      }
    },
    WatchAndEarn: {
      path: APP_LINKS.watchAndEarn
    },
    AuthStack: {
      screens: {
        Login: {
          path: `${APP_LINKS.login}:userId/:tempSession`
        },
        SignUp: {
          path: `${APP_LINKS.register}:userId/:tempSession`
        }
      }
    }
  }
};

// export const APP_LINKING: LinkingOptions<RootStackParamList> = {
//   prefixes: [BASE_APP_URL_SCHEME, BASE_URL],
//   config: APP_LINKING_CONFIG,
//   async getInitialURL() {
//     const url = await Linking.getInitialURL();

//     if (url) {
//       handleReferralCode(url);

//       return url;
//     }

//     const message = await messaging().getInitialNotification();

//     return message?.data?.url as string;
//   },
//   subscribe(listener) {
//     const onReceiveURL = ({ url }: { url: string }) => {
//       useFieldLinkAuth.getState().setFieldLinkAuth(url);

//       handleReferralCode(url);
//       listener(url);
//     };

//     const subscription = Linking.addEventListener('url', onReceiveURL);

//     const unsubscribeNotification = messaging().onNotificationOpenedApp(
//       message => {
//         const url = message.data?.url;

//         if (url) {
//           listener(url as string);
//         }
//       },
//     );

//     return () => {
//       subscription.remove();
//       unsubscribeNotification();
//     };
//   },
// };

export const APP_LINKING = {
  prefixes: [BASE_APP_URL_SCHEME, BASE_URL],
  config: APP_LINKING_CONFIG,
  async getInitialURL() {
    const url = await Linking.getInitialURL();

    if (url) {
      handleReferralCode(url);

      return url;
    }

    const message = await messaging().getInitialNotification();
    if (message?.data?.url) {
      return message.data.url;
    }

    return null;
  },
  subscribe(listener: any) {
    const onReceiveURL = ({ url }: { url: string }) => {
      useFieldLinkAuth.getState().setFieldLinkAuth(url);

      if (url && typeof url === 'string') {
        if (url.startsWith('alemx://posts/')) {
          const splittedUrl = url.split('/');
          const postId = splittedUrl[splittedUrl.length - 1];

          navigationRef.navigate('Post', { postId: postId as string });
        }
      }
      listener(url);
    };

    const subscription = Linking.addEventListener('url', onReceiveURL);

    const unsubscribeNotification = messaging().onNotificationOpenedApp(
      message => {
        const url = message.data?.url;
        if (url) {
          listener(url);
        }
      }
    );

    return () => {
      subscription.remove();
      unsubscribeNotification();
    };
  }
};
