import LoadingModal from 'components/modals/loading';
import SocialButton from 'components/social-button';
import React, {useState} from 'react';
import {LoginManager, AccessToken} from 'react-native-fbsdk-next';

const FacebookButton = ({authType}: {authType: string}) => {
  const [isLoading, setIsLoading] = useState(false);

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

      const data = await AccessToken.getCurrentAccessToken();
      if (!data) {
        console.log('Не удалось получить токен');
        setIsLoading(false);
        return;
      }

      const userInfo = await fetch(
        `https://graph.facebook.com/me?access_token=${data.accessToken}&fields=id,name,email,picture.type(large)`,
      );
      const profile = await userInfo.json();
      // console.log(JSON.stringify(profile, null, 2));
      console.log(JSON.stringify(data, null, 2));
    } catch (error) {
      console.error('Ошибка авторизации:', error);
    } finally {
      setIsLoading(false);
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
