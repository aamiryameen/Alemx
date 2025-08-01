import React, { useState, useEffect } from 'react';

import {
  Dimensions,
  Image,
  PanResponder,
  Permission,
  PermissionsAndroid,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import ReanimatedCarousel, {
  CarouselRenderItem
} from 'react-native-reanimated-carousel';
import Video from 'react-native-video';
import * as DocumentPicker from 'react-native-document-picker';

import ScreenHeader from 'components/screen-header';
import IconButton from 'components/icon-button';
import { useNavigation } from '@react-navigation/native';
import { IS_ANDROID } from 'lib/constants/platform';
import { fetchLocationData } from 'services/location';

import { showErrorToast, showSuccessToast } from 'lib/utils/toast';
import { generateUniqueId } from 'lib/utils/generateUniqueId';

import type { StoriesContentData, StoriesData, StoryMusic } from '../add-story';
import type { LocationDataResponse } from 'types/form/adv-form';

import PlusIcon from 'assets/svgs/plus.svg';
import MusicIcon from 'assets/svgs/music.svg';
import ArrowRightIcon from 'assets/svgs/arrow-right.svg';
import LocationIcon from 'assets/svgs/location.svg';
import ToggleSwitch from 'components/toggle-switch';
import { fetchShareReelLinkToStory } from 'services/reels/fetch-share-link';
import LoadingModal from 'components/modals/loading';

interface EditStoryProps {
  handleBack: () => void;
  stories: StoriesData;
  setStories: (stories: StoriesData) => void;
  setStep: (step: number) => void;
  createStory: () => void;
  location: LocationDataResponse | null;
  setLocation: (value: LocationDataResponse | null) => void;
  music: StoryMusic | null;
  setMusic: (value: StoryMusic | null) => void;
  allowComments: boolean;
  toggleAllowComments: () => void;
}

const { width } = Dimensions.get('window');

const EditStory = ({
  handleBack,
  stories,
  setStories,
  setStep,
  createStory,
  location,
  setLocation,
  music,
  setMusic,
  allowComments,
  toggleAllowComments
}: EditStoryProps) => {
  const [activeSlide, setActiveSlide] = useState<{
    index: number;
    slide: StoriesContentData;
  } | null>(null);
  const [newTextValue, setNewTextValue] = useState('');
  const navigation = useNavigation();

  function renderTexts(texts: { text: string; x: number; y: number }[] | null) {
    if (!Array.isArray(texts)) return null;

    return texts.map((text, index) => {
      const panResponder = PanResponder.create({
        onStartShouldSetPanResponder: () => true
      });

      // Map to ReelTextsData for rendering defaults
      const reelText = {
        id: index,
        content: 0,
        text: text.text,
        x_align: text.x,
        y_align: text.y,
        rotate: 0,
        size: 16,
        color_hex: '#FFFFFF',
        background_hex: 'transparent',
        font_family: 'Inter',
        start_time: '',
        end_time: '',
        status: 'active'
      };

      return (
        <Text
          key={index}
          {...panResponder.panHandlers}
          style={{
            left: `${reelText.x_align}%`,
            top: `${reelText.y_align}%`,
            color: reelText.color_hex,
            backgroundColor: reelText.background_hex,
            borderRadius: 8,
            overflow: 'hidden',
            fontSize: reelText.size,
            fontFamily: reelText.font_family
          }}
          className='font-inter font-medium text-lm-primary absolute z-10  p-2'>
          {reelText.text}
        </Text>
      );
    });
  }

  function renderItem({ item }: { item: StoriesContentData }) {
    if (!item || !item.content || !item.content.uri) {
      console.warn('Invalid item:', item);
      return null;
    }

    const isVideo =
      item.content.uri.endsWith('.mp4') ||
      item.content.uri.endsWith('.mov') ||
      item.content.uri.endsWith('.avi') ||
      item.content.uri.endsWith('.MP4');

    const uri = item.content.uri.startsWith('/')
      ? `file://${item.content.uri}`
      : item.content.uri;

    return (
      <View className='justify-center items-center'>
        {isVideo ? (
          <Video
            source={{ uri }}
            style={{
              width: width - 32,
              height: 324,
              borderRadius: 24
            }}
            resizeMode='cover'
            repeat
            controls={false}
            className='rounded-3xl overflow-hidden'
            volume={0}
          />
        ) : (
          <Image
            source={{ uri }}
            style={{
              width: width - 32,
              height: 324,
              borderRadius: 24
            }}
            resizeMode='cover'
            className='rounded-3xl'
          />
        )}
        {renderTexts(item.text)}
      </View>
    );
  }

  function handleSnapToItem(index: number) {
    const selectedSlide = stories.content[index];
    setActiveSlide({ index, slide: selectedSlide as StoriesContentData });
  }

  function addCommentToStory() {
    if (!activeSlide || !newTextValue.trim()) {
      return;
    }

    const newText = {
      text: newTextValue,
      x: 30,
      y: 30
    };

    const updatedStories = stories.content.map(story => {
      if (story.content.id === activeSlide.slide.content.id) {
        const updatedStory = {
          ...story,
          text: story.text ? [...story.text, newText] : [newText]
        };
        setActiveSlide({ index: activeSlide.index, slide: updatedStory });
        return updatedStory;
      }
      return story;
    });

    setStories({
      ...stories,
      content: updatedStories
    });
    setNewTextValue('');
  }

  function deleteCommentFromStory(commentIndex: number) {
    if (!activeSlide) {
      return;
    }

    const updatedStories = stories.content.map(story => {
      if (story.content.id === activeSlide.slide.content.id) {
        const updatedStory = {
          ...story,
          text: story.text
            ? story.text.filter((_, index) => index !== commentIndex)
            : null
        };
        setActiveSlide({ index: activeSlide.index, slide: updatedStory });
        return updatedStory;
      }
      return story;
    });

    setStories({
      ...stories,
      content: updatedStories
    });
  }

  async function addMusicToStory() {
    if (!activeSlide) {
      showErrorToast('No active story selected.');
      return;
    }

    try {
      // const result = await DocumentPicker.pickSingle({
      //   type: DocumentPicker.types.audio
      // });
      // # Voice/Audio .ogg, .mp3, .m4a #510
      const result = await DocumentPicker.pickSingle({
        type: ['audio/mpeg', 'audio/ogg', 'audio/x-m4a', 'audio/mp4']
      });

      const newMusic: StoryMusic = {
        id: generateUniqueId(),
        fileCopyUri: result.fileCopyUri ?? '',
        fileSize: result.size || 0,
        fileName: result.name || 'unknown',
        type: result.type || 'unknown',
        uri: result.uri,
        height: 1080,
        width: 1920
      };

      setMusic(newMusic);
    } catch (err) {
      if (DocumentPicker.isCancel(err)) {
        console.log('User canceled the picker');
      } else {
        showErrorToast('Failed to pick a file.');
      }
    }
  }

  async function addLocationToStory(latitude: number, longitude: number) {
    try {
      const data = await fetchLocationData(latitude, longitude);
      setLocation(data);

      navigation.goBack();

      showSuccessToast('Location added successfully');
    } catch (error) {
      showErrorToast('Failed to fetch location data');
    }
  }

  async function handleOpenSheet() {
    let hasPermission = false;

    if (IS_ANDROID) {
      const granted = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION as Permission
      );

      hasPermission = granted === PermissionsAndroid.RESULTS.GRANTED;
    } else {
      hasPermission = true;
    }

    if (!hasPermission) {
      showErrorToast('Location permission not granted.');
      return;
    }

    navigation.navigate('AddLocation', {
      handleSaveLocation: addLocationToStory,
      location: location
    });
  }
  const [isLoading, setIsLoading] = useState(false);
  async function handlePressPublish() {
    // if (createStory) {
    //   createStory();
    // }
    if (createStory && !stories?.is_reel && !reel) {
      createStory();
    } else if (stories?.is_reel) {
      setIsLoading(true);
      try {
        const res = await fetchShareReelLinkToStory({
          reel_id: stories.id,
          additional_text: stories?.content[0]?.text?.[0]?.text || ''
        });
        if (res && res.data) {
          showSuccessToast('Your reel has been added to stories.');
        }
      } catch (error) {
        const errorMessage = `Error fetchShareReelLinkToStory:  ${+JSON.stringify(
          error,
          null,
          2
        )}`;
        console.log(errorMessage);
        showErrorToast(errorMessage);
      } finally {
        setIsLoading(false);
        navigation.navigate('BottomTabs', {
          screen: 'HomeStack',
          params: {
            screen: 'Home'
          }
        });
      }
    } else if (!stories) {
      setIsLoading(true);
      try {
        const res = await fetchShareReelLinkToStory({
          reel_id: reel.reel_id,
          additional_text: ''
        });
        if (res && res.data) {
          setIsLoading(false);
          navigation.navigate('BottomTabs', {
            screen: 'HomeStack',
            params: {
              screen: 'Home'
            }
          });
        }
      } catch (error) {
        const errorMessage = `Error fetchShareReelLinkToStory:  ${+JSON.stringify(
          error,
          null,
          2
        )}`;
        console.log(errorMessage);
        showErrorToast(errorMessage);
      }
    }
  }

  useEffect(() => {
    if (stories?.content?.length > 0) {
      setActiveSlide({
        index: 0,
        slide: stories?.content[0] as StoriesContentData
      });
    }
  }, [stories]);

  return (
    <>
      {isLoading && <LoadingModal />}
      <SafeAreaView
        className='flex-1 mx-[-4px]'
        edges={['bottom', 'left', 'right']}>
        <ScreenHeader title='Create story' customHandle={handleBack} />
        <ScrollView>
          <View className='px-[5px]'>
            <ReanimatedCarousel
              data={stories?.content}
              renderItem={renderItem as CarouselRenderItem<StoriesContentData>}
              width={width}
              height={324}
              onSnapToItem={handleSnapToItem}
              scrollAnimationDuration={250}
              loop={false}
            />
          </View>
          <View className='mx-4 mt-[34px] pb-6'>
            <Text className='font-inter text-base font-normal text-lm-primary'>
              Add text
            </Text>
            {Array.isArray(activeSlide?.slide?.text) &&
              activeSlide.slide.text.map((item, index) => (
                <View
                  key={index}
                  className='flex-row items-center pr-[22px] mt-2'>
                  <Text className='bg-primary-bg py-[17px] h-[51px] border border-gray-2 flex-1 mr-4 rounded-lg font-inter text-sm font-normal text-lm-primary pl-5'>
                    {item.text}
                  </Text>
                  <IconButton
                    onPress={() => deleteCommentFromStory(index)}
                    className='rotate-45'>
                    <PlusIcon width={16} height={16} />
                  </IconButton>
                </View>
              ))}
            <View className='flex-row items-center pr-[52px] mt-2'>
              <TextInput
                placeholder='Your message'
                value={newTextValue}
                onChangeText={value => setNewTextValue(value)}
                className='bg-primary-bg h-[51px] border border-gray-2 w-full mr-4 rounded-lg font-inter text-sm font-normal text-lm-primary pl-5'
                placeholderTextColor='background: rgba(255, 255, 255, 0.3)'
              />
              <IconButton onPress={addCommentToStory}>
                <PlusIcon width={16} height={16} />
              </IconButton>
            </View>
            <TouchableOpacity
              className='flex-row items-center mt-[33px] justify-between'
              onPress={addMusicToStory}>
              <View className='flex-row items-center'>
                <MusicIcon />
                <View className='flex-col ml-2'>
                  <Text className='font-inter text-base font-normal text-lm-primary'>
                    Add music
                  </Text>
                  <Text className='font-inter text-xs font-normal text-gray-5'>
                    {music?.fileName || 'No music selected'}
                  </Text>
                </View>
              </View>
              <ArrowRightIcon width={16} height={16} color='#CDD0DB' />
            </TouchableOpacity>
            <TouchableOpacity
              className='flex-row items-center mt-6 justify-between'
              onPress={handleOpenSheet}>
              <View className='flex-row items-center'>
                <LocationIcon color='white' width={32} height={32} />
                <View className='flex-col ml-2'>
                  <Text className='font-inter text-base font-normal text-lm-primary'>
                    Add location
                  </Text>
                  <Text className='font-inter text-xs font-normal text-gray-5 max-w-[300px]'>
                    {location?.display_name || 'Location not selected'}
                  </Text>
                </View>
              </View>
              <ArrowRightIcon width={16} height={16} color='#CDD0DB' />
            </TouchableOpacity>
            <View className='flex flex-row items-center justify-between my-6 px-4'>
              <Text className='text-sm font-inter font-normal text-gray-5'>
                Allow comments
              </Text>
              <ToggleSwitch
                value={allowComments}
                onToggle={toggleAllowComments}
              />
            </View>
          </View>
        </ScrollView>
        <TouchableOpacity
          className=' border border-red-1 rounded-lg justify-center items-center h-[49px] mx-4'
          onPress={() => setStep(2)}>
          <Text className='font-inter text-sm font-semibold text-lm-primary'>
            PREVIEW
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          className='bg-red-1 rounded-lg justify-center items-center h-[49px] mx-4 mt-2'
          onPress={handlePressPublish}>
          <Text className='font-inter text-sm font-semibold text-lm-primary'>
            PUBLISH
          </Text>
        </TouchableOpacity>
      </SafeAreaView>
    </>
  );
};

export default EditStory;
