import { BASE_URL } from '@env';
import axios from 'axios';
import { UserConfig } from './config';
import { setUserCredentials } from 'lib/utils/user';
import { useNavigation } from '@react-navigation/native';
import { RootStackScreenProps } from 'types/navigation';
import { showErrorToast } from 'lib/utils/toast';
import { User } from 'types/base/User';

export const twitterRegister = async (
  user_id: string,
  access_token: string,
  setUser: (user: User | null) => void,
  navigation: RootStackScreenProps<'AuthStack'>['navigation'],
) => {
  try {
    const response = await axios.post<any>(
      `${BASE_URL}${UserConfig.oauthRegister}`,
      {
        user_id: user_id,
        provider: 'twitter',
      },
      {
        headers: {
          't-access-token': access_token,
        },
      },
    );

    const res = response.data;
    const newAccessToken = response.headers?.['x-token'];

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

export const twitterLogin = async (
  user_id: string,
  access_token: string,
  setUser: (user: User | null) => void,
) => {
  try {
    const response = await axios.post<any>(
      `${BASE_URL}${UserConfig.oauthLogin}`,
      {
        user_id: user_id,
        provider: 'twitter',
      },
      {
        headers: {
          't-access-token': access_token,
        },
      },
    );

    const res = response.data;
    const newAccessToken = response.headers?.['x-token'];

    if (newAccessToken) {
      setUserCredentials({
        access_token: newAccessToken,
      });
    }

    if (res && res.data && res.success) {
      setUser(res.data);
    } else {
      showErrorToast('Unable to login right now');
    }
  } catch (error) {
    // @ts-ignore
    const errorMessage = error?.response?.data.error;
    showErrorToast(errorMessage);

    console.log(JSON.stringify(errorMessage, null, 2));
  }
};
