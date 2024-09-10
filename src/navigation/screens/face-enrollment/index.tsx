import React, { useState } from 'react';
import { View } from 'react-native';
import { useMMKVBoolean } from 'react-native-mmkv';
// import { Enrollment } from '@yeomessaging/yeo-react-native-cfr-sdk/src';

import { wait } from 'lib/utils/wait';
import { StorageConfig } from 'lib/config/storage';
import LoadingModal from 'components/modals/loading';
import type { RootStackScreenProps } from 'types/navigation';


function FaceEnrollmentScreen({ navigation }: RootStackScreenProps<'FaceEnrollment'>) {
  const [isLoading, setIsLoading] = useState(false);
  const [_, setFaceEnrolled] = useMMKVBoolean(StorageConfig.faceEnrolled);

  function onSuccess() {
    setIsLoading(true);

    wait(1000).then(() => {
      setFaceEnrolled(true);
      setIsLoading(false);

      navigation.navigate('BottomTabs', {
        screen: 'HomeStack',
        params: {
          screen: 'Home',
        },
      });
    });
  }

  return (
    <>
      {isLoading && <LoadingModal />}
      <View>
        {/* <Enrollment 
          backgroundColour={"#000000"} 
          textColour={"#ffffff"} 
          buttonColour={"#01463B"} 
          buttonTextColour={"#ffffff"} 
          onSuccess={onSuccess}
        /> */}
      </View>
    </>
  );
}

export default FaceEnrollmentScreen;
