import React from 'react';
import { View } from 'react-native';
import { useMMKVBoolean } from 'react-native-mmkv';
import { Enrollment } from '@yeomessaging/yeo-react-native-cfr-sdk/src';

import { StorageConfig } from 'lib/config/storage';
import type { RootStackScreenProps } from 'types/navigation';


function FaceEnrollmentScreen({ navigation }: RootStackScreenProps<'FaceEnrollment'>) {
  const [_, setFaceEnrolled] = useMMKVBoolean(StorageConfig.faceEnrolled);

  function onSuccess() {
    setFaceEnrolled(true);

    navigation.navigate('BottomTabs', {
      screen: 'HomeStack',
      params: {
        screen: 'Home',
      },
    });
  }

  return (
    <View>
      <Enrollment
        backgroundColour={"#000000"} 
        textColour={"#ffffff"} 
        buttonColour={"#01463B"} 
        buttonTextColour={"#ffffff"} 
        onSuccess={onSuccess}
      />
    </View>
  );
}

export default FaceEnrollmentScreen;
