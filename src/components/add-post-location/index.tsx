import React, { RefObject, useRef, useState } from 'react';
import {
  View,
  PermissionsAndroid,
  TouchableOpacity,
  Text,
  Platform
} from 'react-native';
import Geolocation from '@react-native-community/geolocation';
import WebView from 'react-native-webview';
import { BottomSheetModalMethods } from '@gorhom/bottom-sheet/lib/typescript/types';
import ActionSheet from 'components/bottom-sheets/action-sheet';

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

  const webviewRef = useRef(null);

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
      </script>
    </body>
  </html>
`;

  const getLocation = () => {
    Geolocation.getCurrentPosition(
      position => {
        const { latitude, longitude } = position.coords;
        const jsCode = `
          var latlng = L.latLng(${latitude}, ${longitude});
          map.setView(latlng, 16);
          L.marker(latlng).addTo(map).openPopup();
          true;
        `;
        webviewRef.current?.injectJavaScript(jsCode);
        setTempLocation({ latitude, longitude });
      },
      error => {
        console.log('Error location:', error.message);
      },
      { enableHighAccuracy: true, timeout: 20000, maximumAge: 1000 }
    );
  };

  const handleMapLoaded = async () => {
    if (Platform.OS === 'android') {
      const granted = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION
      );
      if (granted !== PermissionsAndroid.RESULTS.GRANTED) {
        return;
      }
    }
    getLocation();
  };

  return (
    <ActionSheet height={isStory ? 520 : 450} ref={sheetRef} isLine>
      <View
        style={{ flex: 1 }}
        className='rounded-lg max-h-[422px] overflow-hidden'>
        <WebView
          ref={webviewRef}
          originWhitelist={['*']}
          source={{ html: htmlContent }}
          javaScriptEnabled={true}
          domStorageEnabled={true}
          allowFileAccess={true}
          allowUniversalAccessFromFileURLs={true}
          mixedContentMode='always'
          onLoadEnd={handleMapLoaded}
          style={{ flex: 1 }}
        />
      </View>
      <View className='flex flex-row w-full items-center mt-6'>
        <TouchableOpacity
          className='flex-1 justify-center items-center bg-red-1 h-[49px] rounded-lg'
          onPress={() => {
            if (tempLocation) {
              handleSaveLocation(tempLocation.latitude, tempLocation.longitude);
            }
          }}>
          <Text className='font-inter text-sm font-semibold text-lm-primary'>
            SET LOCATION
          </Text>
        </TouchableOpacity>
      </View>
    </ActionSheet>
  );
}

export default AddPostLocation;
