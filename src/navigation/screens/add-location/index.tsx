import { useNavigation } from '@react-navigation/native';
import ScreenHeader from 'components/screen-header';
import { useRef, useState } from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import WebView from 'react-native-webview';
import { RootStackScreenProps } from 'types/navigation';

function AddLocationScreen({ route }: RootStackScreenProps<'AddLocation'>) {
  const handleSaveLocation = route?.params?.handleSaveLocation;
  const navigation = useNavigation();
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
        title='Add location'
        customHandle={() => navigation.goBack()}
      />
      <View className='flex-col justify-between flex-1 mb-3'>
        <View
          pointerEvents='box-none'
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
            onMessage={handleMessage}
            style={{ flex: 1 }}
          />
        </View>
        <View className='flex flex-row w-full items-center mt-6'>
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
    </SafeAreaView>
  );
}

export default AddLocationScreen;
