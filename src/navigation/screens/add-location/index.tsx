import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigation } from '@react-navigation/native';
import {
  Permission,
  PermissionsAndroid,
  Platform,
  Text,
  TouchableOpacity,
  View
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { FlashList } from '@shopify/flash-list';
import MapView, { Marker, Region } from 'react-native-maps';
import Geolocation from 'react-native-geolocation-service';

import {
  searchLocations,
  SearchLocationsData
} from 'services/location/search-locations';

import type { RootStackScreenProps } from 'types/navigation';

import ScreenHeader from 'components/screen-header';
import SearchReels from 'components/search-reels';
import Skeleton from 'components/skeleton';

import LocationIcon from 'assets/svgs/location-reels.svg';
import LocationNotFoundIcon from 'assets/svgs/location-not-found.svg';
import { IS_ANDROID } from 'lib/constants/platform';

function AddLocationScreen({ route }: RootStackScreenProps<'AddLocation'>) {
  const handleSaveLocation = route?.params?.handleSaveLocation;
  const activeLocation = route?.params?.location;
  const navigation = useNavigation();
  const [valueSearch, setValueSearch] = useState('');
  const [locations, setLocations] = useState<SearchLocationsData[] | null>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [activeTab, setActiveTab] = useState<'search' | 'map'>('search');
  const [location, setLocation] = useState<{
    latitude: number;
    longitude: number;
  } | null>(null);
  const [userLocation, setUserLocation] = useState<{
    latitude: number;
    longitude: number;
  } | null>(null);

  const parseCoordinate = (value: any): number => {
    const parsed = parseFloat(value);
    return isNaN(parsed) ? 0 : parsed;
  };

  function handleSearch(value: string) {
    setValueSearch(value);
  }

  const memoizedMapView = useMemo(() => {
    const initialRegion = location || userLocation;

    const defaultRegion = {
      latitude: 0,
      longitude: 0,
      latitudeDelta: 0.01,
      longitudeDelta: 0.01
    };

    if (
      !initialRegion ||
      isNaN(initialRegion.latitude) ||
      isNaN(initialRegion.longitude) ||
      (initialRegion.latitude === 0 && initialRegion.longitude === 0)
    ) {
      return (
        <MapView
          key='default'
          style={{ flex: 1 }}
          initialRegion={defaultRegion}
          onPress={e => {
            const { latitude, longitude } = e.nativeEvent.coordinate;
            setLocation({ latitude, longitude });
          }}>
          {location && <Marker coordinate={location} />}
        </MapView>
      );
    }

    return (
      <MapView
        key='default'
        style={{ flex: 1 }}
        onPress={e => {
          const { latitude, longitude } = e.nativeEvent.coordinate;
          setLocation({ latitude, longitude });
        }}
        initialRegion={{
          latitude: initialRegion.latitude,
          longitude: initialRegion.longitude,
          latitudeDelta: 0.01,
          longitudeDelta: 0.01
        }}>
        {location && <Marker coordinate={location} />}
      </MapView>
    );
  }, [location, userLocation]);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearch(valueSearch);
    }, 200);

    return () => clearTimeout(handler);
  }, [valueSearch]);

  useEffect(() => {
    async function fetchLocations() {
      if (!debouncedSearch) return;

      try {
        setIsLoading(true);
        const data = await searchLocations(debouncedSearch);
        setLocations(data);
      } catch (error) {
        console.log('Error search location: ' + error);
      } finally {
        setIsLoading(false);
      }
    }

    fetchLocations();
  }, [debouncedSearch]);

  function handleSwitchTab(tab: 'search' | 'map') {
    setActiveTab(tab);
  }

  useEffect(() => {
    if (activeLocation) {
      const lat = parseCoordinate(activeLocation.lat);
      const lon = parseCoordinate(activeLocation.lon);
      if (lat !== 0 && lon !== 0) {
        setLocation({ latitude: lat, longitude: lon });
      }
    }
  }, [activeLocation]);

  useEffect(() => {
    const requestLocation = async () => {
      Geolocation.getCurrentPosition(
        position => {
          const { latitude, longitude } = position.coords;
          setUserLocation({ latitude, longitude });
        },
        error => {
          console.warn(error.code, error.message);
          setUserLocation({ latitude: 0, longitude: 0 });
        },
        {
          enableHighAccuracy: true,
          timeout: 15000,
          maximumAge: 10000,
          forceRequestLocation: true,
          showLocationDialog: true
        }
      );
    };

    requestLocation();
  }, []);

  return (
    <SafeAreaView className='flex-1' edges={['bottom', 'left', 'right']}>
      <ScreenHeader
        title='Location'
        customHandle={() => navigation.goBack()}
        rightElement={<LocationIcon />}
        st='flex-row justify-between'
        textStyles='text-center'
      />
      <View className='flex flex-row w-full px-4 mt-1 mb-3'>
        <TouchableOpacity
          className={`flex-1 justify-center items-center border-b h-8 ${
            activeTab === 'search' ? 'border-red-1' : 'border-transparent'
          }`}
          onPress={() => handleSwitchTab('search')}>
          <Text
            className={`font-inter text-xs font-normal  ${
              activeTab === 'search' ? 'opacity-100' : 'opacity-30'
            } text-white`}>
            Search
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          className={`flex-1 justify-center items-center border-b h-8 ${
            activeTab === 'map' ? 'border-red-1' : 'border-transparent'
          }`}
          onPress={() => handleSwitchTab('map')}>
          <Text
            className={`font-inter text-xs font-normal ${
              activeTab === 'map' ? 'opacity-100' : 'opacity-30'
            } text-white`}>
            Map
          </Text>
        </TouchableOpacity>
      </View>
      {activeTab === 'search' && (
        <View className='px-4 flex-1'>
          <View className='mb-2'>
            <SearchReels value={valueSearch} handleChange={handleSearch} />
          </View>
          {activeLocation && !valueSearch ? (
            <View className='flex-col my-[9px]'>
              <Text className='font-sans font-normal text-base text-lm-primary'>
                {activeLocation.address.city
                  ? `${activeLocation.address.city}, ${activeLocation.address.country}`
                  : activeLocation.address.country}
              </Text>
              <Text className='font-sans font-normal text-sm text-gray-21 mt-1'>
                {activeLocation.display_name}
              </Text>
            </View>
          ) : (
            <FlashList
              data={isLoading ? [] : locations}
              estimatedItemSize={200}
              keyExtractor={item => item.osm_id.toString()}
              ListHeaderComponent={
                <View>
                  {!isLoading && locations && locations.length === 0 && (
                    <View className='flex-col justify-center items-center mt-[22px] px-[40px]'>
                      <LocationNotFoundIcon
                        width={60}
                        height={60}
                        color='#ffffff99'
                      />
                      <Text className='font-sans font-normal text-sm text-gray-20 mt-3'>
                        No locations yet
                      </Text>
                    </View>
                  )}
                  {isLoading && (
                    <View className='gap-4 mt-4'>
                      {Array.from({ length: 5 }).map((_, idx) => (
                        <View className='my-4 flex-col' key={idx}>
                          <Skeleton
                            width={75}
                            height={12}
                            borderRadius={8}
                            style={{ marginBottom: 10 }}
                          />
                          <Skeleton width={100} height={12} borderRadius={8} />
                        </View>
                      ))}
                    </View>
                  )}
                </View>
              }
              showsVerticalScrollIndicator={false}
              extraData={locations}
              renderItem={({ item }) => (
                <TouchableOpacity
                  className='flex-col my-[9px]'
                  onPress={() => {
                    const lat = parseCoordinate(item.lat);
                    const lon = parseCoordinate(item.lon);
                    if (lat !== 0 && lon !== 0) {
                      handleSaveLocation(lat, lon);
                      setLocation({ latitude: lat, longitude: lon });
                    }
                  }}>
                  <Text className='font-sans font-normal text-base text-lm-primary'>
                    {item.name}
                  </Text>
                  <Text className='font-sans font-normal text-sm text-gray-21 mt-1'>
                    {item.display_name}
                  </Text>
                </TouchableOpacity>
              )}
              onEndReachedThreshold={0.5}
            />
          )}
        </View>
      )}
      {activeTab === 'map' && (
        <View className='relative flex-1'>
          {memoizedMapView}
          <View className='absolute left-0 bottom-7 w-full px-4'>
            <TouchableOpacity
              className={`flex-1 justify-center items-center bg-red-1 h-[49px] rounded-lg ${
                !location && 'opacity-50'
              }`}
              onPress={() => {
                if (handleSaveLocation && location) {
                  handleSaveLocation(location?.latitude, location?.longitude);
                }
              }}>
              <Text className='font-inter text-sm font-semibold text-lm-primary'>
                SET LOCATION
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      )}
    </SafeAreaView>
  );
}

export default AddLocationScreen;
