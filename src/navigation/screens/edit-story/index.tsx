import ScreenHeader from 'components/screen-header';
import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  Alert,
  Dimensions,
  Image,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import ReanimatedCarousel from 'react-native-reanimated-carousel';
import Video from 'react-native-video';
import { StoriesContentData, StoriesData, StoryMusic } from '../add-story';
import IconButton from 'components/icon-button';
import AddPostLocation from 'components/add-post-location';
import { BottomSheetModal } from '@gorhom/bottom-sheet';
import { showErrorToast, showSuccessToast } from 'lib/utils/toast';

import PlusIcon from 'assets/svgs/plus.svg';
import MusicIcon from 'assets/svgs/music.svg';
import ArrowRightIcon from 'assets/svgs/arrow-right.svg';
import LocationIcon from 'assets/svgs/location.svg';
import FileIcon from 'assets/svgs/file.svg';
import { fetchLocationData, LocationDataResponce } from 'services/location';
import * as DocumentPicker from 'react-native-document-picker';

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
}: {
  handleBack: () => void;
  stories: StoriesData;
  setStories: (stories: StoriesData) => void;
  setStep: (step: number) => void;
  createStory: () => void;
  location: LocationDataResponce | null;
  setLocation: (value: LocationDataResponce | null) => void;
  music: StoryMusic | null;
  setMusic: (value: StoryMusic | null) => void;
}) => {
  const [activeSlide, setActiveSlide] = useState<{
    index: number;
    slide: StoriesContentData;
  } | null>(null);
  const { width } = Dimensions.get('window');
  const [newTextValue, setNewTextValue] = useState<string>('');
  const sheetRef = useRef<BottomSheetModal>(null);

  useEffect(() => {
    if (stories.content.length > 0) {
      setActiveSlide({
        index: 0,
        slide: stories.content[0] as StoriesContentData,
      });
    }
  }, [stories]);

  const renderItem = ({ item }: { item: StoriesContentData }) => {
    if (!item || !item.content || !item.content.uri) {
      console.warn('Invalid item:', item);
      return null;
    }

    const isVideo =
      item.content.uri.endsWith('.mp4') ||
      item.content.uri.endsWith('.mov') ||
      item.content.uri.endsWith('.avi');

    const uri = item.content.uri.startsWith('/')
      ? `file://${item.content.uri}`
      : item.content.uri;

    return (
      <View className="justify-center items-center">
        {isVideo ? (
          <Video
            source={{ uri }}
            style={{
              width: width - 32,
              height: 324,
              borderRadius: 24,
            }}
            resizeMode="cover"
            repeat
            controls={false}
            className="rounded-3xl overflow-hidden"
            volume={0}
          />
        ) : (
          <Image
            source={{ uri }}
            style={{
              width: width - 32,
              height: 324,
              borderRadius: 24,
            }}
            resizeMode="cover"
            className="rounded-3xl"
          />
        )}
      </View>
    );
  };

  const handleSnapToItem = (index: number) => {
    const selectedSlide = stories.content[index];
    setActiveSlide({ index, slide: selectedSlide as StoriesContentData });
  };

  const addCommentToStory = () => {
    if (!activeSlide || !newTextValue.trim()) {
      return;
    }

    const updatedStories = stories.content.map(story => {
      if (story.content.id === activeSlide.slide.content.id) {
        const updatedStory = {
          ...story,
          text: story.text
            ? [...story.text, { text: newTextValue, x: 30, y: 30 }]
            : [{ text: newTextValue, x: 30, y: 30 }],
        };
        setActiveSlide({ index: activeSlide.index, slide: updatedStory });
        return updatedStory;
      }
      return story;
    });

    setStories({
      ...stories,
      content: updatedStories,
    });
    setNewTextValue('');
  };

  const deleteCommentFromStory = (commentIndex: number) => {
    if (!activeSlide) {
      return;
    }

    const updatedStories = stories.content.map(story => {
      if (story.content.id === activeSlide.slide.content.id) {
        const updatedStory = {
          ...story,
          text: story.text
            ? story.text.filter((_, index) => index !== commentIndex)
            : null,
        };
        setActiveSlide({ index: activeSlide.index, slide: updatedStory });
        return updatedStory;
      }
      return story;
    });

    setStories({
      ...stories,
      content: updatedStories,
    });
  };

  const addMusicToStory = async () => {
    if (!activeSlide) {
      showErrorToast('No active story selected.');
      return;
    }

    try {
      const result = await DocumentPicker.pickSingle({
        type: DocumentPicker.types.audio,
      });
      const generateUniqueId = () =>
        Date.now().toString() + Math.random().toString(36).substring(2, 10);

      const newMusic: StoryMusic = {
        id: generateUniqueId(),
        fileCopyUri: result.fileCopyUri,
        fileSize: result.size || 0,
        fileName: result.name || 'unknown',
        type: result.type || 'unknown',
        uri: result.uri,
        height: 1080,
        width: 1920,
      };

      setMusic(newMusic);
    } catch (err) {
      if (DocumentPicker.isCancel(err)) {
        console.log('User canceled the picker');
      } else {
        showErrorToast('Failed to pick a file.');
      }
    }
  };

  const addFileToStory = async () => {
    try {
      const response = await DocumentPicker.pick({
        type: [DocumentPicker.types.allFiles],
        allowMultiSelection: true,
      });

      const generateUniqueId = () =>
        Date.now().toString() + Math.random().toString(36).substring(2, 10);

      const fileData =
        response.length === 1
          ? {
              //@ts-ignore
              id: generateUniqueId(),
              //@ts-ignore
              fileSize: response[0].size,
              //@ts-ignore
              fileName: response[0].name,
              //@ts-ignore
              type: response[0].type,
              //@ts-ignore
              uri: response[0].uri,
              height: 0,
              width: 0,
            }
          : response.map((file: DocumentPicker.DocumentPickerResponse) => ({
              id: generateUniqueId(),
              fileSize: file.size,
              fileName: file.name,
              type: file.type,
              uri: file.uri,
              height: 0,
              width: 0,
            }));

      setStories({
        ...stories,
        //@ts-ignore
        file: fileData,
      });
    } catch (err) {
      if (DocumentPicker.isCancel(err)) {
        console.log('User cancelled file picker');
      } else {
        console.error('File picker error: ', err);
      }
    }
  };

  const handleOpenSheet = useCallback(() => {
    sheetRef.current?.present();
  }, []);

  const addLocationToStory = async (latitude: number, longitude: number) => {
    try {
      const data = await fetchLocationData(latitude, longitude);
      setLocation(data);

      if (sheetRef.current) {
        sheetRef.current.dismiss();
      }

      if (sheetRef.current) {
        sheetRef.current.dismiss();
      }

      showSuccessToast('Location added successfully');
    } catch (error) {
      //@ts-ignore
      showErrorToast(error.message || 'Failed to fetch location data');
    }
  };

  console.log('activeSlide: ' + JSON.stringify(activeSlide, null, 2));

  return (
    <SafeAreaView
      className="flex-1 mx-[-4px]"
      edges={['bottom', 'left', 'right']}>
      <ScreenHeader title="Create story" customHandle={handleBack} />
      <ScrollView>
        <View className="px-[5px]">
          <ReanimatedCarousel
            data={stories.content}
            renderItem={renderItem as any}
            width={width}
            height={324}
            onSnapToItem={handleSnapToItem}
            scrollAnimationDuration={250}
            loop={false}
          />
        </View>
        <View className="mx-4 mt-[34px] pb-6">
          <Text className="font-inter text-base font-normal text-lm-primary">
            Add text
          </Text>
          {activeSlide?.slide?.text?.map((item, index) => (
            <View key={index} className="flex-row items-center pr-[52px] mt-2">
              <Text className="bg-primary-bg py-[17px] h-[51px] border border-gray-2 w-full mr-4 rounded-lg font-inter text-sm font-normal text-lm-primary pl-5">
                {item.text}
              </Text>
              <IconButton
                onPress={() => deleteCommentFromStory(index)}
                className="rotate-45">
                <PlusIcon width={16} height={16} />
              </IconButton>
            </View>
          ))}
          <View className="flex-row items-center pr-[52px] mt-2">
            <TextInput
              placeholder="Your message"
              value={newTextValue}
              onChangeText={value => setNewTextValue(value)}
              className="bg-primary-bg h-[51px] border border-gray-2 w-full mr-4 rounded-lg font-inter text-sm font-normal text-lm-primary pl-5"
              placeholderTextColor="background: rgba(255, 255, 255, 0.3)"
            />
            <IconButton onPress={addCommentToStory}>
              <PlusIcon width={16} height={16} />
            </IconButton>
          </View>
          <TouchableOpacity
            className="flex-row items-center mt-[33px] justify-between"
            onPress={addMusicToStory}>
            <View className="flex-row items-center">
              <MusicIcon />
              <View className="flex-col ml-2">
                <Text className="font-inter text-base font-normal text-lm-primary">
                  Add music
                </Text>
                <Text className="font-inter text-xs font-normal text-gray-5">
                  {music?.fileName || 'No music selected'}
                </Text>
              </View>
            </View>
            <ArrowRightIcon width={16} height={16} />
          </TouchableOpacity>
          <TouchableOpacity
            className="flex-row items-center mt-6 justify-between"
            onPress={handleOpenSheet}>
            <View className="flex-row items-center">
              <LocationIcon color="white" width={32} height={32} />
              <View className="flex-col ml-2">
                <Text className="font-inter text-base font-normal text-lm-primary">
                  Add location
                </Text>
                <Text className="font-inter text-xs font-normal text-gray-5 max-w-[300px]">
                  {location?.display_name || 'Location not selected'}
                </Text>
              </View>
            </View>
            <ArrowRightIcon width={16} height={16} />
          </TouchableOpacity>
          <TouchableOpacity
            className="flex-row items-center mt-6 justify-between"
            onPress={addFileToStory}>
            <View className="flex-row items-center">
              <FileIcon color="white" width={32} height={32} />
              <View className="flex-col ml-2">
                <Text className="font-inter text-base font-normal text-lm-primary">
                  Add file
                </Text>
                <Text className="font-inter text-xs font-normal text-gray-5">
                  {stories?.file?.fileName || 'No file selected'}
                </Text>
              </View>
            </View>
            <ArrowRightIcon width={16} height={16} />
          </TouchableOpacity>
        </View>
      </ScrollView>
      <TouchableOpacity
        className=" border border-red-1 rounded-lg justify-center items-center h-[49px] mx-4"
        onPress={() => setStep(2)}>
        <Text className="font-inter text-sm font-semibold text-lm-primary">
          PREVIEW
        </Text>
      </TouchableOpacity>
      <TouchableOpacity
        className="bg-red-1 rounded-lg justify-center items-center h-[49px] mx-4 mt-2"
        onPress={createStory ? () => createStory() : () => {}}>
        <Text className="font-inter text-sm font-semibold text-lm-primary">
          PUBLISH
        </Text>
      </TouchableOpacity>
      <AddPostLocation
        sheetRef={sheetRef}
        isStory
        handleSaveLocation={addLocationToStory}
      />
    </SafeAreaView>
  );
};

export default EditStory;
