import React, { RefObject, useEffect, useState } from 'react';

import { View, PermissionsAndroid, TouchableOpacity, Text } from 'react-native';
import Geolocation from '@react-native-community/geolocation';
import MapView, { Marker } from 'react-native-maps';

import { BottomSheetModalMethods } from '@gorhom/bottom-sheet/lib/typescript/types';

import ActionSheet from 'components/bottom-sheets/action-sheet';

import { IS_ANDROID } from 'lib/constants/platform';

interface AddPostLocationProps {
  sheetRef: RefObject<BottomSheetModalMethods>;
  isStory?: boolean;
  handleSaveLocation: (latitude: number, longitude: number) => void;
}

function AddPostLocation({
  sheetRef,
  isStory = false,
  handleSaveLocation
}: AddPostLocationProps) {
  const [tempLocation, setTempLocation] = useState<{
    latitude: number;
    longitude: number;
  } | null>(null);

  useEffect(() => {
    const requestLocationPermission = async () => {
      if (IS_ANDROID) {
        const granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION
        );
        if (granted !== PermissionsAndroid.RESULTS.GRANTED) {
          console.warn('Разрешение на геолокацию не получено');
          return;
        }
      }

      Geolocation.getCurrentPosition(
        position => {
          const { latitude, longitude } = position.coords;
          setTempLocation({ latitude, longitude });
        },
        error => console.warn(error.message),
        { enableHighAccuracy: true, timeout: 20000, maximumAge: 1000 }
      );
    };

    requestLocationPermission();
  }, []);

  return (
    <ActionSheet height={isStory ? 520 : 450} ref={sheetRef} isLine>
      <View className='flex-1 mt-[20px] rounded-lg max-h-[382px] overflow-hidden'>
        {tempLocation && (
          <View className='flex-1'>
            <MapView
              style={{
                flex: 1
              }}
              showsUserLocation={true}
              region={
                tempLocation
                  ? {
                      latitude: tempLocation.latitude,
                      longitude: tempLocation.longitude,
                      latitudeDelta: 0.01,
                      longitudeDelta: 0.01
                    }
                  : undefined
              }>
              {tempLocation && <Marker coordinate={tempLocation} />}
            </MapView>
          </View>
        )}
      </View>
      <View className='flex flex-row w-full items-center mt-6'>
        <TouchableOpacity
          className='flex-1 justify-center items-center bg-red-1 h-[49px] rounded-lg'
          onPress={() =>
            handleSaveLocation(
              tempLocation?.latitude as number,
              tempLocation?.longitude as number
            )
          }>
          <Text className='font-inter text-sm font-semibold text-lm-primary'>
            SET LOCATION
          </Text>
        </TouchableOpacity>
      </View>
    </ActionSheet>
  );
}

export default AddPostLocation;
