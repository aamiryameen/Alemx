import React, { useMemo, useRef, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  Linking
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';
import MapView, { LatLng, Marker } from 'react-native-maps';
import BottomSheet from '@gorhom/bottom-sheet';
import FastImage from 'react-native-fast-image';
import Clipboard from '@react-native-clipboard/clipboard';

import { showSuccessToast } from 'lib/utils/toast';

import ScreenHeader from 'components/screen-header';
import IconButton from 'components/icon-button';
import ReelsDropDown from 'components/reels-dropdown';

import type { ReelsStackScreenProps } from 'types/navigation';
import type { DropDownReelsType } from '../reels';

import DocumentIcon from 'assets/svgs/post-reels.svg';
import ReelsIcon from 'assets/svgs/reels.svg';
import StoryIcon from 'assets/svgs/story.svg';
import ShareIcon from 'assets/svgs/share-reels.svg';

function LocationReelsScreen({
  route,
  navigation
}: ReelsStackScreenProps<'LocationReels'>) {
  const location = route.params?.location;
  const [isFullMap, setIsFullMap] = useState(false);
  const sheetRef = useRef<BottomSheet>(null);
  const snapPoints = useMemo(() => ['50%', '100%'], []);
  const [activeTab, setActiveTab] = useState<'Recent' | 'Top'>('Top');
  const [isVisibleMenu, setIsVisibleMenu] = useState(false);

  const tempData = [
    {
      url: 'https://w0.peakpx.com/wallpaper/157/429/HD-wallpaper-sunset-over-golden-gate-bridge-f1c-architecture-usa-cityscape-beautiful-graphy-golden-gate-bridge-california-bridge-wide-screen-san-francisco-scenery.jpg',
      type: 'reel'
    },
    {
      url: 'https://w0.peakpx.com/wallpaper/157/429/HD-wallpaper-sunset-over-golden-gate-bridge-f1c-architecture-usa-cityscape-beautiful-graphy-golden-gate-bridge-california-bridge-wide-screen-san-francisco-scenery.jpg',
      type: 'story'
    },
    {
      url: 'https://w0.peakpx.com/wallpaper/157/429/HD-wallpaper-sunset-over-golden-gate-bridge-f1c-architecture-usa-cityscape-beautiful-graphy-golden-gate-bridge-california-bridge-wide-screen-san-francisco-scenery.jpg',
      type: 'post'
    },
    {
      url: 'https://w0.peakpx.com/wallpaper/157/429/HD-wallpaper-sunset-over-golden-gate-bridge-f1c-architecture-usa-cityscape-beautiful-graphy-golden-gate-bridge-california-bridge-wide-screen-san-francisco-scenery.jpg',
      type: 'reel'
    },
    {
      url: 'https://w0.peakpx.com/wallpaper/157/429/HD-wallpaper-sunset-over-golden-gate-bridge-f1c-architecture-usa-cityscape-beautiful-graphy-golden-gate-bridge-california-bridge-wide-screen-san-francisco-scenery.jpg',
      type: 'story'
    }
  ];

  const menuTypes: DropDownReelsType[] = [
    {
      title: 'Open Maps',
      onPress: () => handleOpenAppleMaps()
    },
    {
      title: 'Open Google Maps',
      onPress: () => handleOpenGoogleMaps()
    },
    {
      title: 'Copy Address',
      onPress: () => handleCopy()
    }
  ];

  function handleBack() {
    if (isVisibleMenu) {
      setIsVisibleMenu(false);
    }

    if (isFullMap) {
      setIsFullMap(false);
    } else {
      navigation.goBack();
    }
  }

  function currentImage(type: string) {
    switch (type) {
      case 'reel':
        return <ReelsIcon color='white' width={24} height={24} />;
      case 'story':
        return <StoryIcon />;
      case 'post':
        return <DocumentIcon />;
      default:
        return <></>;
    }
  }

  function handleOpenGoogleMaps() {
    Linking.openURL(
      `https://www.google.com/maps?q=${location.latitude},${location.longitude}`
    );
    setIsVisibleMenu(false);
  }

  function handleOpenAppleMaps() {
    Linking.openURL(
      `http://maps.apple.com/?ll=${location.latitude},${location.longitude}`
    );
    setIsVisibleMenu(false);
  }

  function handleCopy() {
    Clipboard.setString(
      `${location.country}, ${location.city}, ${location.name}`
    );
    setIsVisibleMenu(false);
    showSuccessToast('The address was successfully copied');
  }

  return (
    <SafeAreaView className='flex-1' edges={[]}>
      <ScreenHeader
        title={location.name as string}
        customHandle={handleBack}
        rightElement={
          isFullMap ? (
            <IconButton
              className='w-[66px] justify-end flex-row'
              onPress={() => setIsVisibleMenu(!isVisibleMenu)}>
              <ShareIcon />
            </IconButton>
          ) : (
            <View className='w-[66px]' />
          )
        }
        st='flex-row justify-between'
        textStyles='text-center'
      />
      <View className='flex-1 relative'>
        {isVisibleMenu && (
          <View className='absolute w-[264px] right-2 top-2 z-50'>
            <ReelsDropDown data={menuTypes} />
          </View>
        )}
        <MapView
          style={{ flex: 1 }}
          initialRegion={{
            latitude: location?.latitude || 37.78825,
            longitude: location?.longitude || -122.4324,
            latitudeDelta: 0.01,
            longitudeDelta: 0.01
          }}
          onPress={() => {
            setIsFullMap(true);
            isVisibleMenu && setIsVisibleMenu(false);
          }}>
          {location && <Marker coordinate={location as unknown as LatLng} />}
        </MapView>
        {/* {!isFullMap && (
          <BottomSheet
            ref={sheetRef}
            index={0}
            snapPoints={snapPoints}
            enablePanDownToClose={false}
            backgroundStyle={{
              borderTopLeftRadius: 0,
              borderTopRightRadius: 0,
              backgroundColor: '#1b1b2a'
            }}
            handleComponent={() => null}
            handleIndicatorStyle={{ backgroundColor: 'white' }}>
            <View className='flex-row items-center py-[14px]'>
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
            <ScrollView>
              <View className='flex-row flex-wrap'>
                {tempData.map((item, index) => (
                  <TouchableOpacity
                    key={index}
                    className='h-[132px] w-1/3 p-[2px] relative'>
                    <FastImage
                      className='w-full h-full'
                      source={{
                        uri: item.url,
                        priority: FastImage.priority.normal
                      }}
                      resizeMode={FastImage.resizeMode.cover}
                    />
                    <View className='absolute top-[10px] right-[10px]'>
                      {currentImage(item.type)}
                    </View>
                  </TouchableOpacity>
                ))}
              </View>
            </ScrollView>
          </BottomSheet>
        )} */}
      </View>
    </SafeAreaView>
  );
}

export default LocationReelsScreen;
