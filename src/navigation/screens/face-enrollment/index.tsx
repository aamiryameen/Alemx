import React, { lazy, Suspense } from 'react';
import { View } from 'react-native';
import { useMMKVBoolean } from 'react-native-mmkv';

import { StorageConfig } from 'lib/config/storage';
import LoadingIndicator from 'components/loading-indicator';
import type { RootStackScreenProps } from 'types/navigation';


const Enrollment = lazy(() =>
  import('@yeomessaging/yeo-react-native-cfr-sdk/src').then(module => ({
    default: module.Enrollment
  }))
);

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
      <Suspense fallback={
          <LoadingIndicator size={50} />
        }
      >
        <Enrollment
          backgroundColour={"#000000"} 
          textColour={"#ffffff"} 
          buttonColour={"#01463B"} 
          buttonTextColour={"#ffffff"} 
          onSuccess={onSuccess}
        />
      </Suspense>
    </View>
  );
}

export default FaceEnrollmentScreen;
