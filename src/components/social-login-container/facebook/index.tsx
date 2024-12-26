// import axios from 'axios';
// import LoadingModal from 'components/modals/loading';
// import SocialButton from 'components/social-button';
// import React, {useState} from 'react';
// import {LoginManager, AccessToken} from 'react-native-fbsdk-next';
// import FBAccessToken from 'react-native-fbsdk-next/lib/typescript/src/FBAccessToken';
// import {oauthLogin, oauthRegister} from 'services/user';

// const FacebookButton = ({authType}: {authType: string}) => {
//   const [isLoading, setIsLoading] = useState(false);

//   const loginWithFacebook = async () => {
//     setIsLoading(true);
//     try {
//       const result = await LoginManager.logInWithPermissions([
//         'public_profile',
//         'email',
//       ]);
//       if (result.isCancelled) {
//         console.log('Авторизация отменена');
//         setIsLoading(false);
//         return;
//       }

//       const data: FBAccessToken | null =
//         await AccessToken.getCurrentAccessToken();
//       if (!data) {
//         console.log('Не удалось получить токен');
//         setIsLoading(false);
//         return;
//       }

//       // const userInfo = await fetch(
//       //   `https://graph.facebook.com/me?access_token=${data.accessToken}&fields=id,name,email,picture.type(large)`,
//       // );
//       // const profile = await userInfo.json();
//       // console.log(JSON.stringify(profile, null, 2));

//       if (authType === 'register') {
//         await facebookRegister(data.userID, data.accessToken);
//       }
//     } catch (error) {
//       console.error('Ошибка авторизации:', error);
//     } finally {
//       setIsLoading(false);
//     }
//   };

//   const facebookRegister = async (user_id: string, access_token: string) => {
//     try {
//       const data = {
//         provider: 'facebook',
//         user_id,
//       };

//       const res = await oauthRegister({
//         // @ts-ignore
//         data,
//         idToken: access_token,
//       });

//       console.log('Backend res: ' + JSON.stringify(res, null, 2));
//     } catch (error) {
//       console.log('Unknown error: ' + JSON.stringify(error, null, 2));
//     }
//   };

//   // const registerWithOAuth = async (
//   //   user_id: string,
//   //   access_token: string,
//   // ): Promise<FBAccessToken | null> => {
//   //   try {
//   //     const response = await axios.post<FBAccessToken>(
//   //       'https://api-dev.alemx.com/user/oauth-register', // Замените на свой URL API
//   //       {
//   //         provider: 'facebook',
//   //         user_id: user_id,
//   //       },
//   //       {
//   //         headers: {
//   //           'f-access-token': access_token, // Заголовок с токеном
//   //         },
//   //       },
//   //     );

//   //     console.log("Response: " + JSON.stringify(response.data, null, 2));
//   //     return response.data;
//   //   } catch (error) {
//   //     // Обработка ошибок
//   //     if (axios.isAxiosError(error)) {
//   //       console.error('Axios error:', error.response?.data || error.message);
//   //     } else {
//   //       console.error('Unknown error:', error);
//   //       console.log("Unknown error: " + JSON.stringify(error, null, 2));
//   //     }
//   //     return null;
//   //   }
//   // };

//   return (
//     <>
//       {isLoading && <LoadingModal />}
//       <SocialButton
//         onPress={loginWithFacebook}
//         className="mx-3"
//         iconClassName="w-6 h-6"
//         source={require('assets/images/facebook.png')}
//       />
//     </>
//   );
// };

// export default FacebookButton;

import axios from 'axios';
import LoadingModal from 'components/modals/loading';
import SocialButton from 'components/social-button';
import React, {useState} from 'react';
import {LoginManager, AccessToken} from 'react-native-fbsdk-next';
import FBAccessToken from 'react-native-fbsdk-next/lib/typescript/src/FBAccessToken';
import useUser from 'store/user';
import {useFocusEffect, useNavigation} from '@react-navigation/native';
import {RootStackScreenProps} from 'types/navigation';
import {showErrorToast} from 'lib/utils/toast';
import {LoginReqResponse, OauthRegisterReqData} from 'types/services/user';
import {BASE_URL} from '@env';
import {setUserCredentials} from 'lib/utils/user';
import {UserConfig} from 'services/user/config';
import {oauthRegister} from 'services/user';

const FacebookButton = ({authType}: {authType: string}) => {
  const [isLoading, setIsLoading] = useState(false);
  const setUser = useUser(state => state.setUser);
  const navigation =
    useNavigation<RootStackScreenProps<'AuthStack'>['navigation']>();

  const loginWithFacebook = async () => {
    setIsLoading(true);
    try {
      const result = await LoginManager.logInWithPermissions([
        'public_profile',
        'email',
      ]);
      if (result.isCancelled) {
        console.log('Авторизация отменена');
        setIsLoading(false);
        return;
      }

      const data: FBAccessToken | null =
        await AccessToken.getCurrentAccessToken();
      if (!data) {
        console.log('Не удалось получить токен');
        setIsLoading(false);
        return;
      }

      if (authType === 'register') {
        if (!data) {
          showErrorToast('Can not use Facebook Sign in now');

          return;
        }
        await facebookRegister(data.userID, data.accessToken);
      }
    } catch (error) {
      showErrorToast('Unknown error');
    } finally {
      setIsLoading(false);
    }
  };

  // const facebookRegister = async (user_id: string, access_token: string) => {
  //   try {
  //     const response = await axios.post<any>(
  //       `${BASE_URL}/user/oauth-register`,
  //       {
  //         provider: 'facebook',
  //         user_id: user_id,
  //       },
  //       {
  //         headers: {
  //           'f-access-token': access_token,
  //         },
  //       },
  //     );

  //     const res = response.data;

  //     const newAccessToken = res.data.headers?.['x-token'];
  //     console.log(JSON.stringify(res, null, 2));

  //     if (res && res.success && res.data) {
  //       setUser(res.data);

  //       navigation.navigate('FillProfile', {
  //         profileData: {
  //           nickname: res.data?.nickname ?? '',
  //           username: res.data?.username ?? '',
  //           birthdate: res.data?.birthdate ?? '',
  //           gender: res.data?.gender ?? '',
  //           profile_photo: res.data?.profile_photo ?? '',
  //         },
  //       });
  //     }

  //     return response.data;
  //   } catch (error) {
  //     if (axios.isAxiosError(error)) {
  //       console.error('Axios error:', error.response?.data || error.message);
  //     } else {
  //       console.error('Unknown error:', error);
  //     }
  //     return null;
  //   }
  // };

  const facebookRegister = async (user_id: string, access_token: string) => {
    try {
      const response = await axios.post<any>(
        `${BASE_URL}/user/oauth-register`,
        {
          provider: 'facebook',
          user_id: user_id,
        },
        {
          headers: {
            'f-access-token': access_token,
          },
        },
      );

      const res = response.data;
      const headers = response.headers;

      const newAccessToken = headers['x-token'];
      if (newAccessToken) {
        setUserCredentials({
          access_token: newAccessToken,
        });
      }

      if (res && res.success && res.data) {
        setUser(res.data);

        navigation.navigate('FillProfile', {
          profileData: {
            nickname: res.data?.nickname ?? '',
            username: res.data?.username ?? '',
            birthdate: res.data?.birthdate ?? '',
            gender: res.data?.gender ?? '',
            profile_photo: res.data?.profile_photo ?? '',
          },
        });
      }

      return response.data;
    } catch (error) {
      if (axios.isAxiosError(error)) {
        console.error('Axios error:', error.response?.data || error.message);
      } else {
        console.error('Unknown error:', error);
      }
      return null;
    }
  };

  return (
    <>
      {isLoading && <LoadingModal />}
      <SocialButton
        onPress={loginWithFacebook}
        className="mx-3"
        iconClassName="w-6 h-6"
        source={require('assets/images/facebook.png')}
      />
    </>
  );
};

export default FacebookButton;
