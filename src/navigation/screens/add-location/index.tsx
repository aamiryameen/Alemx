// import { useNavigation } from '@react-navigation/native';
// import ScreenHeader from 'components/screen-header';
// import React, { useEffect, useRef, useState } from 'react';
// import {
//   Dimensions,
//   PermissionsAndroid,
//   Platform,
//   Text,
//   TouchableOpacity,
//   View
// } from 'react-native';
// import { SafeAreaView } from 'react-native-safe-area-context';
// import { RootStackScreenProps } from 'types/navigation';
// import LocationIcon from 'assets/svgs/location-reels.svg';
// import SearchReels from 'components/search-reels';
// import {
//   searchLocations,
//   SearchLocationsData
// } from 'services/location/search-locations';
// import { FlashList } from '@shopify/flash-list';
// import LocationNotFoundIcon from 'assets/svgs/location-not-found.svg';
// import Skeleton from 'components/skeleton';
// import WebView from 'react-native-webview';

// import MapView from 'react-native-maps';

// function AddLocationScreen({ route }: RootStackScreenProps<'AddLocation'>) {
//   const handleSaveLocation = route?.params?.handleSaveLocation;
//   const navigation = useNavigation();
//   const [valueSearch, setValueSearch] = useState('');
//   const [locations, setLocations] = useState<SearchLocationsData[] | null>([]);
//   const [isLoading, setIsLoading] = useState(false);
//   const [debouncedSearch, setDebouncedSearch] = useState('');
//   const [activeTab, setActiveTab] = useState<'search' | 'map'>('search');
//   // const [tempLocation, setTempLocation] = useState<{
//   //   latitude: number;
//   //   longitude: number;
//   // } | null>(null);
//   // const webviewRef = useRef(null);

//   function handleSearch(value: string) {
//     setValueSearch(value);
//   }

//   useEffect(() => {
//     const handler = setTimeout(() => {
//       setDebouncedSearch(valueSearch);
//     }, 200);

//     return () => clearTimeout(handler);
//   }, [valueSearch]);

//   useEffect(() => {
//     async function fetchLocations() {
//       if (!debouncedSearch) return;

//       try {
//         setIsLoading(true);
//         const data = await searchLocations(debouncedSearch);
//         setLocations(data);
//       } catch (error) {
//         console.log('Error search location: ' + error);
//       } finally {
//         setIsLoading(false);
//       }
//     }

//     fetchLocations();
//   }, [debouncedSearch]);

//   // const htmlContent = `
//   //     <!DOCTYPE html>
//   //     <html>
//   //       <head>
//   //         <meta charset="utf-8">
//   //         <title>OSM Map</title>
//   //         <meta name="viewport" content="width=device-width, initial-scale=1.0">
//   //         <style>
//   //           html, body, #map {
//   //             height: 100%;
//   //             margin: 0;
//   //             padding: 0;
//   //           }
//   //         </style>
//   //         <link rel="stylesheet" href="https://unpkg.com/leaflet/dist/leaflet.css" />
//   //         <script src="https://unpkg.com/leaflet/dist/leaflet.js"></script>
//   //       </head>
//   //       <body>
//   //         <div id="map"></div>
//   //         <script>
//   //           var map = L.map('map').setView([0, 0], 2);
//   //           L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
//   //             maxZoom: 19
//   //           }).addTo(map);

//   //           var marker;

//   //           map.on('click', function(e) {
//   //             var lat = e.latlng.lat;
//   //             var lng = e.latlng.lng;

//   //             if (marker) {
//   //               map.removeLayer(marker);
//   //             }

//   //             marker = L.marker([lat, lng]).addTo(map);

//   //             window.ReactNativeWebView.postMessage(JSON.stringify({ latitude: lat, longitude: lng }));
//   //           });
//   //         </script>
//   //       </body>
//   //     </html>
//   //   `;

//   // const handleMessage = (event: any) => {
//   //   try {
//   //     const data = JSON.parse(event.nativeEvent.data);
//   //     if (data.latitude && data.longitude) {
//   //       setTempLocation({ latitude: data.latitude, longitude: data.longitude });
//   //     }
//   //   } catch (e) {
//   //     console.warn('Invalid message from WebView:', e);
//   //   }
//   // };

//   const [hasPermission, setHasPermission] = useState(false);

//   const requestLocationPermission = async () => {
//     if (Platform.OS === 'android') {
//       const granted = await PermissionsAndroid.request(
//         PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION
//       );
//       setHasPermission(granted === PermissionsAndroid.RESULTS.GRANTED);
//     } else {
//       setHasPermission(true);
//     }
//   };

//   useEffect(() => {
//     requestLocationPermission();
//   }, []);

//   const region = {
//     latitude: 50.4501,
//     longitude: 30.5234,
//     latitudeDelta: 0.05,
//     longitudeDelta: 0.05
//   };

//   return (
//     <SafeAreaView className='flex-1' edges={['bottom', 'left', 'right']}>
//       <ScreenHeader
//         title='Location'
//         customHandle={() => navigation.goBack()}
//         rightElement={<LocationIcon />}
//         st='flex-row justify-between'
//         textStyles='text-center'
//       />
//       <View className='flex flex-row w-full px-4 mt-1 mb-3'>
//         <TouchableOpacity
//           className={`flex-1 justify-center items-center border-b h-8 ${
//             activeTab === 'search' ? 'border-red-1' : 'border-transparent'
//           }`}
//           onPress={() => setActiveTab('search')}>
//           <Text
//             className={`font-inter text-xs font-normal  ${
//               activeTab === 'search' ? 'opacity-100' : 'opacity-30'
//             } text-white`}>
//             Search
//           </Text>
//         </TouchableOpacity>
//         <TouchableOpacity
//           className={`flex-1 justify-center items-center border-b h-8 ${
//             activeTab === 'map' ? 'border-red-1' : 'border-transparent'
//           }`}
//           onPress={() => setActiveTab('map')}>
//           <Text
//             className={`font-inter text-xs font-normal ${
//               activeTab === 'map' ? 'opacity-100' : 'opacity-30'
//             } text-white`}>
//             Map
//           </Text>
//         </TouchableOpacity>
//       </View>
//       {activeTab === 'search' && (
//         <View className='px-4 flex-1'>
//           <View className='mb-2'>
//             <SearchReels value={valueSearch} handleChange={handleSearch} />
//           </View>
//           <FlashList
//             data={isLoading ? [] : locations}
//             estimatedItemSize={200}
//             keyExtractor={item => item.osm_id.toString()}
//             ListHeaderComponent={
//               <View>
//                 {!isLoading && locations && locations.length === 0 && (
//                   <View className='flex-col justify-center items-center mt-[22px] px-[40px]'>
//                     <LocationNotFoundIcon
//                       width={60}
//                       height={60}
//                       color='#ffffff99'
//                     />
//                     <Text className='font-sans font-normal text-sm text-gray-20 mt-3'>
//                       No locations yet
//                     </Text>
//                   </View>
//                 )}
//                 {isLoading && (
//                   <View className='gap-4 mt-4'>
//                     {Array.from({ length: 5 }).map((_, idx) => (
//                       <View className='my-4 flex-col' key={idx}>
//                         <Skeleton
//                           width={75}
//                           height={12}
//                           borderRadius={8}
//                           style={{ marginBottom: 10 }}
//                         />
//                         <Skeleton width={100} height={12} borderRadius={8} />
//                       </View>
//                     ))}
//                   </View>
//                 )}
//               </View>
//             }
//             showsVerticalScrollIndicator={false}
//             extraData={locations}
//             renderItem={({ item }) => (
//               <TouchableOpacity
//                 className='flex-col my-[9px]'
//                 onPress={() => {
//                   handleSaveLocation(item.lat, item.lon);
//                 }}>
//                 <Text className='font-sans font-normal text-base text-lm-primary'>
//                   {item.name}
//                 </Text>
//                 <Text className='font-sans font-normal text-sm text-gray-21 mt-1'>
//                   {item.display_name}
//                 </Text>
//               </TouchableOpacity>
//             )}
//             onEndReachedThreshold={0.5}
//           />
//         </View>
//       )}
//       {activeTab === 'map' && (
//         // <View className='flex-col justify-between flex-1 mb-3'>
//         //   <View
//         //     pointerEvents='box-none'
//         //     style={{ flex: 1 }}
//         //     className='rounded-lg max-h-[422px] overflow-hidden'>
//         //     <WebView
//         //       ref={webviewRef}
//         //       originWhitelist={['*']}
//         //       source={{ html: htmlContent }}
//         //       javaScriptEnabled={true}
//         //       domStorageEnabled={true}
//         //       allowFileAccess={true}
//         //       allowUniversalAccessFromFileURLs={true}
//         //       mixedContentMode='always'
//         //       onMessage={handleMessage}
//         //       style={{ flex: 1 }}
//         //     />
//         //   </View>
//         //   <View className='flex flex-row w-full items-center mt-6 px-4'>
//         //     <TouchableOpacity
//         //       className='flex-1 justify-center items-center bg-red-1 h-[49px] rounded-lg'
//         //       onPress={() => {
//         //         if (tempLocation) {
//         //           handleSaveLocation(
//         //             tempLocation.latitude,
//         //             tempLocation.longitude
//         //           );
//         //         }
//         //       }}>
//         //       <Text className='font-inter text-sm font-semibold text-lm-primary'>
//         //         SET LOCATION
//         //       </Text>
//         //     </TouchableOpacity>
//         //   </View>
//         // </View>
//         <View className='relative flex-1'>
//           <MapView
//             style={{ flex: 1 }}
//             initialRegion={region}
//             showsUserLocation={hasPermission}
//           />
//           <View className='absolute left-0 bottom-7 w-full px-4'>
//             <TouchableOpacity className='flex-1 justify-center items-center bg-red-1 h-[49px] rounded-lg '>
//               <Text className='font-inter text-sm font-semibold text-lm-primary'>
//                 SET LOCATION
//               </Text>
//             </TouchableOpacity>
//           </View>
//         </View>
//       )}
//     </SafeAreaView>
//   );
// }

// export default AddLocationScreen;

import { useNavigation } from '@react-navigation/native';
import ScreenHeader from 'components/screen-header';
import { useEffect, useRef, useState } from 'react';
import { Dimensions, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { RootStackScreenProps } from 'types/navigation';
import LocationIcon from 'assets/svgs/location-reels.svg';
import SearchReels from 'components/search-reels';
import {
  searchLocations,
  SearchLocationsData
} from 'services/location/search-locations';
import { FlashList } from '@shopify/flash-list';
import LocationNotFoundIcon from 'assets/svgs/location-not-found.svg';
import Skeleton from 'components/skeleton';
import WebView from 'react-native-webview';

function AddLocationScreen({ route }: RootStackScreenProps<'AddLocation'>) {
  const handleSaveLocation = route?.params?.handleSaveLocation;
  const navigation = useNavigation();
  const [valueSearch, setValueSearch] = useState('');
  const [locations, setLocations] = useState<SearchLocationsData[] | null>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [activeTab, setActiveTab] = useState<'search' | 'map'>('search');
  const [tempLocation, setTempLocation] = useState<{
    latitude: number;
    longitude: number;
  } | null>(null);
  const webviewRef = useRef(null);

  function handleSearch(value: string) {
    setValueSearch(value);
  }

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

  const htmlContent = `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <title>OSM Map</title>
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <style>
            html, body, #map {
              height: 100%;
              margin: 0;
              padding: 0;
            }
          </style>
          <link rel="stylesheet" href="https://unpkg.com/leaflet/dist/leaflet.css" />
          <script src="https://unpkg.com/leaflet/dist/leaflet.js"></script>
        </head>
        <body>
          <div id="map"></div>
          <script>
            var map = L.map('map').setView([0, 0], 2);
            L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
              maxZoom: 19
            }).addTo(map);

            var marker;

            map.on('click', function(e) {
              var lat = e.latlng.lat;
              var lng = e.latlng.lng;

              if (marker) {
                map.removeLayer(marker);
              }

              marker = L.marker([lat, lng]).addTo(map);

              window.ReactNativeWebView.postMessage(JSON.stringify({ latitude: lat, longitude: lng }));
            });
          </script>
        </body>
      </html>
    `;

  const handleMessage = (event: any) => {
    try {
      const data = JSON.parse(event.nativeEvent.data);
      if (data.latitude && data.longitude) {
        setTempLocation({ latitude: data.latitude, longitude: data.longitude });
      }
    } catch (e) {
      console.warn('Invalid message from WebView:', e);
    }
  };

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
          onPress={() => setActiveTab('search')}>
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
          onPress={() => setActiveTab('map')}>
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
                  handleSaveLocation(item.lat, item.lon);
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
        </View>
      )}
      {activeTab === 'map' && (
        <View className='flex-col justify-between flex-1'>
          <View
            pointerEvents='box-none'
            style={{ flex: 1 }}
            className='rounded-lg overflow-hidden relative'>
            <WebView
              ref={webviewRef}
              originWhitelist={['*']}
              source={{ html: htmlContent }}
              javaScriptEnabled={true}
              domStorageEnabled={true}
              allowFileAccess={true}
              allowUniversalAccessFromFileURLs={true}
              mixedContentMode='always'
              onMessage={handleMessage}
              style={{ flex: 1 }}
            />
          </View>
          <View className='absolute bottom-3 left-0 flex flex-row w-full items-center mt-6 px-4'>
            <TouchableOpacity
              className='flex-1 justify-center items-center bg-red-1 h-[49px] rounded-lg'
              onPress={() => {
                if (tempLocation) {
                  handleSaveLocation(
                    tempLocation.latitude,
                    tempLocation.longitude
                  );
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
