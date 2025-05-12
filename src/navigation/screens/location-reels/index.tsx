import React, { useMemo, useRef, useState } from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import MapView, { LatLng, Marker } from 'react-native-maps';
import BottomSheet from '@gorhom/bottom-sheet';
import ScreenHeader from 'components/screen-header';
import { ReelsStackScreenProps } from 'types/navigation';

function LocationReelsScreen({
  route,
  navigation
}: ReelsStackScreenProps<'LocationReels'>) {
  const location = route.params?.location;
  const [isFullMap, setIsFullMap] = useState(false);
  const sheetRef = useRef<BottomSheet>(null);
  const snapPoints = useMemo(() => ['50%', '100%'], []);
  const [activeTab, setActiveTab] = useState<'Recent' | 'Top'>('Top');

  return (
    <SafeAreaView className='flex-1' edges={[]}>
      <ScreenHeader
        title={location.name as string}
        customHandle={() =>
          isFullMap ? setIsFullMap(false) : navigation.goBack()
        }
        rightElement={<View className='w-[66px]' />}
        st='flex-row justify-between'
        textStyles='text-center'
      />
      <View style={{ flex: 1 }}>
        <MapView
          style={{ flex: 1 }}
          initialRegion={{
            latitude: location?.latitude || 37.78825,
            longitude: location?.longitude || -122.4324,
            latitudeDelta: 0.01,
            longitudeDelta: 0.01
          }}
          onPress={() => setIsFullMap(true)}>
          {location && <Marker coordinate={location as unknown as LatLng} />}
        </MapView>
        {!isFullMap && (
          <BottomSheet
            ref={sheetRef}
            index={0}
            snapPoints={snapPoints}
            enablePanDownToClose={false}
            backgroundStyle={{
              borderTopLeftRadius: 0,
              borderTopRightRadius: 0,
              backgroundColor: 'rgba(29, 30, 47, 1)'
            }}
            handleIndicatorStyle={{ backgroundColor: 'white' }}>
            <View className='flex-row items-center'>
              <TouchableOpacity
                className='flex-1'
                onPress={() => setActiveTab('Top')}>
                <Text
                  className={`font-inter font-medium text-[18px] text-center ${
                    activeTab === 'Top' ? 'text-lm-primary' : 'text-gray-21'
                  }`}>
                  Top
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                className='flex-1'
                onPress={() => setActiveTab('Recent')}>
                <Text
                  className={`font-inter font-medium text-[18px] text-center ${
                    activeTab === 'Recent' ? 'text-lm-primary' : 'text-gray-21'
                  }`}>
                  Recent
                </Text>
              </TouchableOpacity>
            </View>
            <View></View>
          </BottomSheet>
        )}
      </View>
    </SafeAreaView>
  );
}

export default LocationReelsScreen;
