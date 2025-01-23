import { BottomSheetModal } from '@gorhom/bottom-sheet';
import { useNavigation } from '@react-navigation/native';
import ActionSheet from 'components/bottom-sheets/action-sheet';
import IconButton from 'components/icon-button';
import ScreenHeader from 'components/screen-header';
import StoryCard from 'components/story-card';
import { useCallback, useRef, useState } from 'react';
import { Image, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import FilterIcon from 'assets/svgs/filter-type-2.svg';
import DateInput from 'components/form/date-input';
import useToggle from 'hooks/useToggle';
import CalendarIcon from 'assets/svgs/calendar.svg';
import SearchBar from 'components/ui/search-bar';
import { StoriesData } from '../add-story';
import PreviewStory from 'navigation/preview-story';

export interface MyStoriesData {
  id: string;
  url: string;
  date: Date;
}

function MyStoriesScreen() {
  const [activeTab, setActiveTab] = useState<'my' | 'saved'>('my');
  const [stories, SetStories] = useState<StoriesData[]>([
    // {
    //   id: '1736341606404',
    //   text: [],
    //   music: null,
    //   type: 'upload',
    //   // content: {
    //   //   path: 'file:///data/user/0/com.alemxapp/cache/rn_image_picker_lib_temp_e358275e-7ce3-4516-abc3-e56ec78815e5.jpg',
    //   //   isRawPhoto: true,
    //   //   height: 1200,
    //   //   orientation: 'portrait',
    //   //   width: 1920,
    //   // },
    //   content: {
    //     path: 'file:///Users/admin/Library/Developer/CoreSimulator/Devices/69E1C44D-2A99-4FD7-9E7B-077E9752ACA4/data/Containers/Data/Application/26D51B92-BE0F-4A5B-AA1A-EB63B4E92287/tmp/DE464B13-B97F-4C1F-8092-57268FF62A41.jpg',
    //     isRawPhoto: true,
    //     height: 1200,
    //     orientation: 'portrait',
    //     width: 1920,
    //   },
    //   location: {
    //     lat: null,
    //     lng: null,
    //   },
    //   locationName: '',
    //   file: null,
    //   date: new Date(),
    // },
  ]);
  const sheetRef = useRef<BottomSheetModal>(null);
  const [dateOpen, toggleDateOpen] = useToggle(false);
  const [searchText, setSearchText] = useState('');
  const [isPreview, setIsPreview] = useState<boolean>(false);
  const [previewStory, setPreviewStory] = useState<StoriesData[]>([]);

  const handleCloseSheet = useCallback(() => {
    sheetRef.current?.dismiss();
  }, []);

  const handleOpenSheet = useCallback(() => {
    sheetRef.current?.present();
  }, []);

  const handleSearchValueChange = useCallback((newValue: string) => {
    setSearchText(newValue);
  }, []);

  const handleClickStory = (id: string) => {
    const story = stories.find(story => story.id === id);

    if (story) {
      setPreviewStory([story]);

      setIsPreview(true);
    } else {
      console.error(`Story with id ${id} not found.`);
    }
  };

  return !isPreview ? (
    <SafeAreaView className="flex-1" edges={['bottom', 'left', 'right']}>
      <ScreenHeader
        title="Stories"
        rightElement={
          activeTab === 'saved' && (
            <IconButton onPress={handleOpenSheet}>
              <FilterIcon />
            </IconButton>
          )
        }
      />
      <View className="flex flex-row w-full px-4 mt-1">
        <TouchableOpacity
          className={`flex-1 justify-center items-center border-b h-8 ${
            activeTab === 'my' ? 'border-red-1' : 'border-transparent'
          }`}
          onPress={() => setActiveTab('my')}>
          <Text
            className={`font-inter text-xs font-normal  ${
              activeTab === 'my' ? 'opacity-100' : 'opacity-30'
            } text-white`}>
            My Stories
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          className={`flex-1 justify-center items-center border-b h-8 ${
            activeTab === 'saved' ? 'border-red-1' : 'border-transparent'
          }`}
          onPress={() => setActiveTab('saved')}>
          <Text
            className={`font-inter text-xs font-normal ${
              activeTab === 'saved' ? 'opacity-100' : 'opacity-30'
            } text-white`}>
            Saved Stories
          </Text>
        </TouchableOpacity>
      </View>
      {activeTab === 'my' && (
        <View className="flex-1 flex-row items-center flex-wrap mx-3 mt-[21px]">
          {stories.map(item => (
            <StoryCard
              item={item}
              key={item.id}
              handleClickStory={handleClickStory}
            />
          ))}
        </View>
      )}
      {activeTab === 'saved' && (
        <View className="flex-1 flex-row items-center flex-wrap mx-3 mt-[21px]">
          {stories.map(item => (
            <StoryCard
              item={item}
              key={item.id}
              handleClickStory={handleClickStory}
              isSaved
            />
          ))}
        </View>
      )}
      <ActionSheet ref={sheetRef} height={440} isLine bg="rgba(36, 36, 57, 1)">
        <Text className="font-inter text-lg font-normal text-lm-primary ml-4 mt-5">
          Filter
        </Text>
        <View className="flex-1 mx-4 mt-8">
          <Text className="font-inter text-sm font-normal text-gray-5 mb-2">
            Date
          </Text>
          <DateInput
            open={dateOpen}
            date={new Date()}
            selectedDate={new Date()}
            onCancel={toggleDateOpen}
            onConfirm={() => {}}
            togglePicker={toggleDateOpen}
            error={false as any}
            endIcon={<CalendarIcon color="red" />}
            wrapperClassname="pr-4 border-primary-bg rounded-lg max-h-[48px] bg-primary-bg"
          />
        </View>
        <View className="px-4 mt-[66px]">
          <Text className="font-inter text-sm font-normal text-gray-5 mb-2">
            User
          </Text>
          <SearchBar
            value={searchText}
            handleValueChange={handleSearchValueChange}
            className="border-primary-bg"
          />
          <TouchableOpacity className="bg-red-1 rounded-lg justify-center items-center h-[49px] mx-4 mt-12">
            <Text className="font-inter text-sm font-semibold text-lm-primary">
              APPLY
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            className="rounded-lg justify-center items-center h-[49px] mx-4 mt-2"
            onPress={handleCloseSheet}>
            <Text className="font-inter text-sm font-semibold text-lm-primary">
              Cancel
            </Text>
          </TouchableOpacity>
        </View>
      </ActionSheet>
    </SafeAreaView>
  ) : (
    <PreviewStory
      stories={previewStory}
      setStories={setPreviewStory}
      handleClose={() => {
        setPreviewStory([]);
        setIsPreview(false);
      }}
      release
    />
  );
}

export default MyStoriesScreen;
