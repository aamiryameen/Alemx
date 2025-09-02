import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState
} from 'react';
import {
  Animated,
  Dimensions,
  Keyboard,
  Permission,
  PermissionsAndroid,
  Platform,
  Text,
  TouchableOpacity,
  View
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { FlashList } from '@shopify/flash-list';
import MapView, { Marker, PROVIDER_GOOGLE, Region } from 'react-native-maps';
import Geolocation from 'react-native-geolocation-service';

import {
  searchLocations,
  SearchLocationsData
} from 'services/location/search-locations';
import { fetchLocationData } from 'services/location';

import type { RootStackScreenProps } from 'types/navigation';

import ScreenHeader from 'components/screen-header';
import SearchReels from 'components/search-reels';
import Skeleton from 'components/skeleton';

import LocationIcon from 'assets/svgs/location-reels.svg';
import LocationNotFoundIcon from 'assets/svgs/location-not-found.svg';
import { IS_ANDROID } from 'lib/constants/platform';
import ActionSheet from 'components/bottom-sheets/action-sheet';
import { BottomSheetModal } from '@gorhom/bottom-sheet';

interface AddLocationSheetProps {
  location: {
    latitude: number;
    longitude: number;
  } | null;
  setLocation: (
    location: { latitude: number; longitude: number } | null
  ) => void;
  sheetRef: React.RefObject<BottomSheetModal>;
  activeLocation: any | null;
  onLocationSave?: (locationData: any) => void;
}

function AddLocationSheet({
  location,
  setLocation,
  sheetRef,
  activeLocation,
  onLocationSave
}: AddLocationSheetProps) {
  const height = useMemo(() => {
    return Dimensions.get('window').height * 0.8;
  }, []);

  useEffect(() => {
    if (!activeLocation) {
      setSearchQuery('');
      setLocations([]);
      setHasSearched(false);
    }
  }, [activeLocation]);

  const handleSaveLocation = useCallback(
    async (lat: number, lon: number) => {
      setLocation({ latitude: lat, longitude: lon });

      if (onLocationSave) {
        try {
          const locationData = await fetchLocationData(lat, lon);
          onLocationSave(locationData);
        } catch (error) {
          console.error('Error fetching location data:', error);
        }
      }

      sheetRef.current?.close();
      handleSearch('');
      setActiveTab('search');
    },
    [setLocation, sheetRef, onLocationSave]
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [locations, setLocations] = useState<SearchLocationsData[] | null>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const [activeTab, setActiveTab] = useState<'search' | 'map'>('search');

  const [userLocation, setUserLocation] = useState<{
    latitude: number;
    longitude: number;
  } | null>(null);
  const [isLoadingLocation, setIsLoadingLocation] = useState(false);
  const [keyboardHeight] = useState(new Animated.Value(0));

  const parseCoordinate = (value: any): number => {
    const parsed = parseFloat(value);
    return isNaN(parsed) ? 0 : parsed;
  };

  const checkLocationPermission = async (): Promise<boolean> => {
    if (IS_ANDROID) {
      try {
        const granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION as Permission
        );
        return granted === PermissionsAndroid.RESULTS.GRANTED;
      } catch (err) {
        console.warn('Error requesting location permission:', err);
        return false;
      }
    } else {
      try {
        const hasPermission = await new Promise<boolean>(resolve => {
          Geolocation.requestAuthorization('whenInUse');
          resolve(true);
        });
        return hasPermission;
      } catch (err) {
        console.warn('Error checking iOS location permission:', err);
        return false;
      }
    }
  };

  const requestUserLocation = async () => {
    const hasPermission = await checkLocationPermission();
    if (!hasPermission) {
      console.warn('Location permission not granted');
      return;
    }

    setIsLoadingLocation(true);

    Geolocation.getCurrentPosition(
      position => {
        const { latitude, longitude } = position.coords;
        console.log('Got user location:', position);
        setUserLocation({ latitude, longitude });
        setIsLoadingLocation(false);
      },
      error => {
        console.warn('Error getting location:', error.code, error.message);
        setIsLoadingLocation(false);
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

  function handleSearch(value: string) {
    setSearchQuery(value);
    setHasSearched(false);
    setLocations([]);
  }

  function handleSearchSubmit() {
    if (!searchQuery.trim()) return;

    setIsSearching(true);
    setHasSearched(true);

    searchLocations(searchQuery)
      .then(data => {
        setLocations(data);
      })
      .catch(error => {
        console.log('Error search location: ' + error);
        setLocations([]);
      })
      .finally(() => {
        setIsSearching(false);
      });
  }

  const memoizedMapView = useMemo(() => {
    if (location) {
      return (
        <MapView
          key='active-location'
          style={{ flex: 1 }}
          onPress={e => {
            const { latitude, longitude } = e.nativeEvent.coordinate;
            setLocation({ latitude, longitude });
          }}
          showsPointsOfInterest={true}
          zoomEnabled={true}
          scrollEnabled={true}
          pitchEnabled={true}
          rotateEnabled={true}
          // provider={PROVIDER_GOOGLE}
          initialRegion={{
            latitude: location?.latitude || 50,
            longitude: location?.longitude || 30,
            latitudeDelta: 0.01,
            longitudeDelta: 0.01
          }}
          toolbarEnabled={false}
          onPoiClick={e => {
            const { coordinate } = e.nativeEvent;
            setLocation(coordinate);
          }}>
          <Marker coordinate={location} />
        </MapView>
      );
    }
    console.log('userLocation', userLocation);
    if (userLocation) {
      return (
        <MapView
          key='user-location'
          style={{ flex: 1 }}
          onPress={e => {
            const { latitude, longitude } = e.nativeEvent.coordinate;
            setLocation({ latitude, longitude });
          }}
          showsPointsOfInterest={true}
          zoomEnabled={true}
          scrollEnabled={true}
          pitchEnabled={true}
          rotateEnabled={true}
          // provider={PROVIDER_GOOGLE}
          toolbarEnabled={false}
          onPoiClick={e => {
            const { coordinate } = e.nativeEvent;
            setLocation(coordinate);
          }}
          initialRegion={{
            latitude: userLocation?.latitude || 50,
            longitude: userLocation?.longitude || 30,
            latitudeDelta: 0.01,
            longitudeDelta: 0.01
          }}>
          <Marker coordinate={userLocation} />
        </MapView>
      );
    }

    return (
      <MapView
        key='world'
        style={{ flex: 1 }}
        showsPointsOfInterest={true}
        zoomEnabled={true}
        scrollEnabled={true}
        pitchEnabled={true}
        rotateEnabled={true}
        // provider={PROVIDER_GOOGLE}
        initialRegion={Region.current}
        toolbarEnabled={false}
        onPoiClick={e => {
          const { coordinate } = e.nativeEvent;
          setLocation(coordinate);
        }}
        onPress={e => {
          const { latitude, longitude } = e.nativeEvent.coordinate;
          setLocation({ latitude, longitude });
        }}>
        {location && <Marker coordinate={location} />}
      </MapView>
    );
  }, [location, userLocation]);


  return (
    <MapView
      ref={mapRef}
      style={{ flex: 1 }}
      initialRegion={{
        latitude: userLocation?.latitude || 50,
        longitude: userLocation?.longitude || 30,
        latitudeDelta: 0.01,
        longitudeDelta: 0.01
      }}
      showsPointsOfInterest={true}
      zoomEnabled={true}
      scrollEnabled={true}
      pitchEnabled={true}
      rotateEnabled={true}
      toolbarEnabled={false}
      // provider={PROVIDER_GOOGLE}
      onPress={e => {
        handleLocationSelect(e.nativeEvent.coordinate);
      }}
      onPoiClick={e => {
        handleLocationSelect(e.nativeEvent.coordinate);
      }}>
      {location && <Marker coordinate={location} />}
    </MapView>
  );

  useEffect(() => {
    if (activeLocation && activeLocation.lat && activeLocation.lon) {
      const lat = parseCoordinate(activeLocation.lat);
      const lon = parseCoordinate(activeLocation.lon);
      if (lat !== 0 && lon !== 0) {
        setLocation({ latitude: lat, longitude: lon });
      }
    } else {
      setLocation(null);
    }
  }, [activeLocation, setLocation]);

  useEffect(() => {
    requestUserLocation();
  }, []);

  useEffect(() => {
    const keyboardWillShowListener = Keyboard.addListener(
      'keyboardWillShow',
      event => {
        keyboardHeight.setValue(event.endCoordinates.height);
      }
    );

    const keyboardWillHideListener = Keyboard.addListener(
      'keyboardWillHide',
      () => {
        keyboardHeight.setValue(0);
      }
    );

    return () => {
      keyboardWillShowListener.remove();
      keyboardWillHideListener.remove();
    };
  }, []);

  return (
    <ActionSheet
      ref={sheetRef}
      height={height}
      bg='rgba(19, 20, 32, 1)'
      btnClose
      title='Location'
      rightElement={
        <TouchableOpacity
          onPress={() => {
            setActiveTab(prev => (prev === 'search' ? 'map' : 'search'));
          }}>
          <LocationIcon />
        </TouchableOpacity>
      }>
      {/* <View className='flex flex-row w-full mt-1 mb-3'>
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
      </View> */}
      {activeTab === 'search' && (
        <Animated.View
          style={{ marginBottom: keyboardHeight }}
          className='flex-1'>
          <View className=''>
            <SearchReels value={searchQuery} handleChange={handleSearch} />
          </View>
          {activeLocation && !searchQuery ? (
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
            <>
              <FlashList
                data={isSearching ? [] : locations}
                estimatedItemSize={200}
                keyExtractor={item =>
                  item?.osm_id?.toString() ||
                  item?.place_id?.toString() ||
                  Math.random().toString()
                }
                ListHeaderComponent={
                  <View>
                    {!isSearching && (
                      <View>
                        {(!activeLocation &&
                          !searchQuery &&
                          (!locations || locations.length === 0)) ||
                        (searchQuery && locations && locations.length === 0) ? (
                          <View className='mt-[22px] flex-col justify-center items-center px-[40px]'>
                            <LocationNotFoundIcon
                              width={60}
                              height={60}
                              color='#ffffff99'
                            />
                            <Text className='font-sans font-normal text-sm text-gray-20 mt-3'>
                              {!searchQuery
                                ? 'No locations yet'
                                : 'No locations found'}
                            </Text>
                          </View>
                        ) : null}
                      </View>
                    )}
                    {isSearching && (
                      <View className='gap-4 mt-4'>
                        {Array.from({ length: 5 }).map((_, idx) => (
                          <View className='my-4 flex-col' key={idx}>
                            <Skeleton
                              width={75}
                              height={12}
                              borderRadius={8}
                              style={{ marginBottom: 10 }}
                            />
                            <Skeleton
                              width={100}
                              height={12}
                              borderRadius={8}
                            />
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
                      console.log('item', item);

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
              {searchQuery.trim() && !hasSearched && (
                <View className='absolute bottom-7 w-full'>
                  <TouchableOpacity
                    className='flex-1 justify-center items-center bg-red-1 h-[49px] rounded-lg'
                    onPress={handleSearchSubmit}
                    disabled={isSearching}>
                    <Text className='font-inter text-sm font-semibold text-lm-primary'>
                      {isSearching ? 'Searching...' : 'Find Locations'}
                    </Text>
                  </TouchableOpacity>
                </View>
              )}
            </>
          )}
        </Animated.View>
      )}
      {activeTab === 'map' && (
        <View className='relative flex-1'>
          {memoizedMapView}
          {isLoadingLocation && (
            <View className='absolute top-4 left-4 right-4 bg-black bg-opacity-50 rounded-lg p-3'>
              <Text className='font-inter text-sm text-white text-center'>
                Getting your location...
              </Text>
            </View>
          )}
          {!isLoadingLocation && !userLocation && !location && (
            <View className='absolute top-4 left-4 right-4 bg-black bg-opacity-50 rounded-lg p-3'>
              <Text className='font-inter text-sm text-white text-center mb-2'>
                Location not available
              </Text>
              <TouchableOpacity
                className='bg-red-1 rounded-lg p-2'
                onPress={requestUserLocation}>
                <Text className='font-inter text-sm font-semibold text-lm-primary text-center'>
                  Get My Location
                </Text>
              </TouchableOpacity>
            </View>
          )}
          <View className='absolute left-0 bottom-7 w-full px-4 z-50'>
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
    </ActionSheet>
  );
}

export default AddLocationSheet;
