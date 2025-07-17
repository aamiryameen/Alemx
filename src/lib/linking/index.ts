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
  register: 'register/',
  post: 'post/',
  reels: 'reels/'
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
        },
        ReelsStack: {
          screens: {
            Reels: {
              path: APP_LINKS.reels
            },
            ReelView: {
              path: `${APP_LINKS.reels}:reelId`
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
    },
    Post: {
      path: `${APP_LINKS.post}:postId`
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
//       }
//     );

//     return () => {
//       subscription.remove();
//       unsubscribeNotification();
//     };
//   }
// };

export const APP_LINKING = {
  prefixes: ['alemx://', BASE_APP_URL_SCHEME, BASE_URL],
  config: APP_LINKING_CONFIG,
  async getInitialURL() {
    console.log('getInitialURL called');
    const url = await Linking.getInitialURL();
    console.log('getInitialURL called, result:', url);
    if (url) {
      console.log('Initial URL:', url);
      console.log('Initial URL type:', typeof url);
      console.log(
        'Initial URL starts with alemx://:',
        url?.startsWith('alemx://')
      );

      // Обрабатываем reels ссылки при запуске
      if (url.startsWith('alemx://reels/')) {
        console.log('Processing initial reels URL');
        const splittedUrl = url.split('/');
        const reelId = splittedUrl[splittedUrl.length - 1];
        console.log('Initial reel ID:', reelId);

        if (reelId === 'reels' || !reelId) {
          console.log('Will navigate to Reels list on app start');
        } else {
          console.log('Will navigate to specific reel on app start:', reelId);
        }
      }

      return url;
    }

    const message = await messaging().getInitialNotification();
    console.log('Initial notification message:', message);
    if (message?.data?.url) {
      console.log('Initial URL from notification:', message.data.url);
      return message.data.url;
    }

    console.log('No initial URL found');
    return null;
  },
  subscribe(listener: any) {
    const onReceiveURL = ({ url }: { url: string }) => {
      console.log('Received URL:', url);
      console.log('URL type:', typeof url);
      console.log('URL starts with alemx://:', url?.startsWith('alemx://'));

      if (url && typeof url === 'string') {
        console.log('Processing URL:', url);

        if (url.startsWith('alemx://posts/')) {
          console.log('Processing posts URL');
          const splittedUrl = url.split('/');
          const postId = splittedUrl[splittedUrl.length - 1];
          console.log('Post ID:', postId);

          navigationRef.navigate('Post', { postId: postId as string });
        }

        if (url.startsWith('alemx://reels/')) {
          console.log('Processing reels URL');
          const splittedUrl = url.split('/');
          const reelId = splittedUrl[splittedUrl.length - 1];
          console.log('Reel ID:', reelId);

          // Если это просто /reels без ID, открываем список reels
          if (reelId === 'reels' || !reelId) {
            console.log('Navigating to Reels list');
            navigationRef.navigate('BottomTabs', {
              screen: 'ReelsStack',
              params: {
                screen: 'Reels',
                params: {}
              }
            });
          } else {
            // Если есть ID, открываем конкретный reel
            console.log('Navigating to specific reel:', reelId);
            navigationRef.navigate('BottomTabs', {
              screen: 'ReelsStack',
              params: {
                screen: 'ReelView',
                params: { reelId }
              }
            });
          }
        }
      } else {
        console.log('URL is not valid string:', url);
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
