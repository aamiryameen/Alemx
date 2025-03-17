import React, { RefObject, useEffect, useState } from 'react';

import {
  View,
  PermissionsAndroid,
  TouchableOpacity,
  Text,
  Permission
} from 'react-native';
import Geolocation from '@react-native-community/geolocation';
import MapView, { Marker } from 'react-native-maps';

import { BottomSheetModalMethods } from '@gorhom/bottom-sheet/lib/typescript/types';

import ActionSheet from 'components/bottom-sheets/action-sheet';

import { IS_ANDROID } from 'lib/constants/platform';

interface AddPostLocationProps {
  sheetRef: RefObject<BottomSheetModalMethods>;
  isStory?: boolean;
  handleSaveLocation?: (latitude: number, longitude: number) => void;
}

function AddPostLocation({
  sheetRef,
  isStory = false,
  handleSaveLocation
}: AddPostLocationProps) {
  const [location, setLocation] = useState<{
    latitude: number;
    longitude: number;
  } | null>(null);
  const [activeBtn, setActiveBtn] = useState<'map' | 'saved'>('map');

  useEffect(() => {
    const requestLocationPermission = async () => {
      try {
        if (IS_ANDROID) {
          const granted = await PermissionsAndroid.request(
            PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION as Permission
          );
          if (granted !== PermissionsAndroid.RESULTS.GRANTED) {
            console.error('Permission denied');
            return;
          }
        }
        getLocation();
      } catch (error) {
        console.error('Error requesting location permission:', error);
      }
    };

    const getLocation = () => {
      Geolocation.getCurrentPosition(
        position => {
          const { latitude, longitude } = position.coords;
          setLocation({ latitude, longitude });
        },
        error => {
          console.error('Error getting location:', error.message);
        },
        { enableHighAccuracy: true, timeout: 15000, maximumAge: 10000 }
      );
    };

    requestLocationPermission();
  }, []);

  return (
    <ActionSheet height={isStory ? 520 : 450} ref={sheetRef} isLine>
      {/* <View className='flex flex-row w-full mt-3'>
        <TouchableOpacity
          className={`flex-1 justify-center items-center border-b h-8 ${
            activeBtn === 'map' ? 'border-red-1' : 'border-transparent'
          }`}
          onPress={() => setActiveBtn('map')}>
          <Text
            className={`text-xs font-normal  ${
              activeBtn === 'map' ? 'opacity-100' : 'opacity-30'
            } text-white`}>
            Map
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          className={`flex-1 justify-center items-center border-b h-8 ${
            activeBtn === 'saved' ? 'border-red-1' : 'border-transparent'
          }`}
          onPress={() => setActiveBtn('saved')}>
          <Text
            className={`text-xs font-normal ${
              activeBtn === 'saved' ? 'opacity-100' : 'opacity-30'
            } text-white`}>
            Saved Geo
          </Text>
        </TouchableOpacity>
      </View> */}
      {activeBtn === 'map' ? (
        <View className='flex-1 mt-[20px] rounded-lg max-h-[382px] overflow-hidden'>
          {location ? (
            <MapView
              className='flex-1'
              initialRegion={{
                latitude: location.latitude,
                longitude: location.longitude,
                latitudeDelta: 0.0922,
                longitudeDelta: 0.0421
              }}>
              <Marker
                coordinate={{
                  latitude: location.latitude,
                  longitude: location.longitude
                }}
              />
            </MapView>
          ) : null}
        </View>
      ) : (
        <></>
      )}
      {isStory && (
        <View className='flex flex-row w-full items-center mt-6'>
          <TouchableOpacity
            className='flex-1 justify-center items-center bg-red-1 h-[49px] rounded-lg'
            onPress={() => {
              if (handleSaveLocation && location) {
                handleSaveLocation(location?.latitude, location?.longitude);
              }
            }}>
            <Text className='font-inter text-sm font-semibold text-lm-primary'>
              SET LOCATION
            </Text>
          </TouchableOpacity>
          {/* <TouchableOpacity className='flex-1 justify-center items-center border  border-red-1 h-[49px] rounded-lg ml-2'>
            <Text className='font-inter text-sm font-semibold text-lm-primary'>
              SAVE FOR LATER
            </Text>
          </TouchableOpacity> */}
        </View>
      )}
    </ActionSheet>
  );
}

export default AddPostLocation;
