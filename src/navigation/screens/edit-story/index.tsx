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
import DocumentPicker from 'react-native-document-picker';
import { StoriesData } from '../add-story';
import IconButton from 'components/icon-button';
import AddPostLocation from 'components/add-post-location';
import { BottomSheetModal } from '@gorhom/bottom-sheet';

import PlusIcon from 'assets/svgs/plus.svg';
import MusicIcon from 'assets/svgs/music.svg';
import ArrowRightIcon from 'assets/svgs/arrow-right.svg';
import LocationIcon from 'assets/svgs/location.svg';

const EditStory = ({
  handleBack,
  stories,
  setStories,
}: {
  handleBack: () => void;
  stories: StoriesData[];
  setStories: (stories: StoriesData[]) => void;
}) => {
  const [activeSlide, setActiveSlide] = useState<{
    index: number;
    slide: StoriesData;
  } | null>(null);
  const { width } = Dimensions.get('window');
  const [newTextValue, setNewTextValue] = useState<string>('');
  const sheetRef = useRef<BottomSheetModal>(null);

  useEffect(() => {
    if (stories.length > 0) {
      setActiveSlide({ index: 0, slide: stories[0] as StoriesData });
    }
  }, [stories]);

  const renderItem = ({ item }: { item: StoriesData }) => {
    if (!item || !item.content || !item.content.path) {
      console.warn('Invalid item:', item);
      return null;
    }

    const isVideo =
      item.type === 'record' &&
      (item.content.path.endsWith('.mp4') ||
        item.content.path.endsWith('.mov'));

    const uri = item.content.path.startsWith('/')
      ? `file://${item.content.path}`
      : item.content.path;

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
    const selectedSlide = stories[index];
    setActiveSlide({ index, slide: selectedSlide as StoriesData });
  };

  const addCommentToStory = () => {
    if (!activeSlide || !newTextValue.trim()) {
      return;
    }

    const updatedStories = stories.map(story => {
      if (story.id === activeSlide.slide.id) {
        const updatedStory = {
          ...story,
          text: [...story.text, newTextValue],
        };
        setActiveSlide({ index: activeSlide.index, slide: updatedStory });
        return updatedStory;
      }
      return story;
    });

    setStories(updatedStories);
    setNewTextValue('');
  };

  const deleteCommentFromStory = (commentIndex: number) => {
    if (!activeSlide) {
      return;
    }

    const updatedStories = stories.map(story => {
      if (story.id === activeSlide.slide.id) {
        const updatedStory = {
          ...story,
          text: story.text.filter((_, index) => index !== commentIndex),
        };
        setActiveSlide({ index: activeSlide.index, slide: updatedStory });
        return updatedStory;
      }
      return story;
    });

    setStories(updatedStories);
  };

  const addMusicToStory = async () => {
    if (!activeSlide) {
      Alert.alert('Error', 'No active story selected.');
      return;
    }

    try {
      const result = await DocumentPicker.pickSingle({
        type: DocumentPicker.types.audio,
      });

      const updatedStories = stories.map(story => {
        if (story.id === activeSlide.slide.id) {
          const updatedStory = {
            ...story,
            music: result,
          };
          setActiveSlide({
            index: activeSlide.index,
            slide: updatedStory as StoriesData,
          });
          return updatedStory;
        }
        return story;
      });

      console.log('Music:', JSON.stringify(result, null, 2));

      setStories(updatedStories as StoriesData[]);
    } catch (err) {
      if (DocumentPicker.isCancel(err)) {
        console.log('User canceled the picker');
      } else {
        console.error('Error picking document:', err);
        Alert.alert('Error', 'Failed to pick a file.');
      }
    }
  };

  const handleOpenSheet = useCallback(() => {
    sheetRef.current?.present();
  }, []);

  console.log('Active Slide:', JSON.stringify(activeSlide, null, 2));
  console.log('Stories:', JSON.stringify(stories, null, 2));

  return (
    <SafeAreaView
      className="flex-1 mx-[-4px]"
      edges={['bottom', 'left', 'right']}>
      <ScreenHeader title="Create story" customHandle={handleBack} />
      <ScrollView>
        <View className="px-[5px]">
          <ReanimatedCarousel
            data={stories}
            renderItem={renderItem as any}
            width={width}
            height={324}
            onSnapToItem={handleSnapToItem}
            scrollAnimationDuration={250}
            loop={false}
          />
        </View>
        <View className="mx-4 mt-[34px]">
          <Text className="font-inter text-base font-normal text-lm-primary">
            Add text
          </Text>
          {activeSlide?.slide?.text?.map((item, index) => (
            <View key={index} className="flex-row items-center pr-[52px] mt-2">
              <Text className="bg-primary-bg py-[17px] h-[51px] border border-gray-2 w-full mr-4 rounded-lg font-inter text-sm font-normal text-lm-primary pl-5">
                {item}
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
                  {activeSlide?.slide?.music?.name || 'No music selected'}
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
                <Text className="font-inter text-xs font-normal text-gray-5">
                  Location name
                </Text>
              </View>
            </View>
            <ArrowRightIcon width={16} height={16} />
          </TouchableOpacity>
        </View>
      </ScrollView>
      <TouchableOpacity>
        <Text>PREVIEW</Text>
      </TouchableOpacity>
      <AddPostLocation sheetRef={sheetRef} />
    </SafeAreaView>
  );
};

export default EditStory;
