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
  const sheetRef = useRef<BottomSheetModal>(null);
  const [dateOpen, toggleDateOpen] = useToggle(false);
  const [searchText, setSearchText] = useState('');
  const [isPreview, setIsPreview] = useState<boolean>(false);
  const [previewStory, setPreviewStory] = useState<StoriesData[]>([]);
  const [activeStoryMenu, setActiveStoryMenu] = useState<string>('');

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

  const tempData = {
    success: true,
    data: [
      {
        id: 2,
        view_count: 0,
        location_id: null,
        updated: '2025-01-23T15:34:17.916698',
        story_id: 'a97f309f676846a683470debdafc0fea',
        user_id: 1,
        created: '2025-01-23T15:34:17.916698',
        status: 'PUBLISHED',
        story_musics: [],
        story_images: [
          {
            id: 2,
            story_id: 2,
            image_id: 12,
            images: {
              id: 12,
              is_paid: false,
              created: '2025-01-21T10:28:16.252344',
              updated: '2025-01-21T10:28:16.252344',
              image_url:
                'https://dpgpxxmt6druy.cloudfront.net/photos/abf981cb08374ea0b244f1f852f9fda3/stories/25ac8f08.png',
              filters: {},
              payment_data: {},
              image_texts: [
                {
                  text_id: 1,
                  image_id: 12,
                  id: 1,
                  texts: {
                    text: 'qwertyuiop',
                    y_align: 50.0,
                    x_align: 50.0,
                    id: 1,
                    status: 'ACTIVE',
                  },
                },
              ],
            },
          },
        ],
      },
      {
        id: 1,
        view_count: 0,
        location_id: null,
        updated: '2025-01-21T10:33:42.989048',
        story_id: '6632be7a3a1e433fb6e172e3c73e18dc',
        user_id: 1,
        created: '2025-01-21T10:33:42.989048',
        status: 'PUBLISHED',
        story_musics: [],
        story_images: [
          {
            id: 1,
            story_id: 1,
            image_id: 12,
            images: {
              id: 12,
              is_paid: false,
              created: '2025-01-21T10:28:16.252344',
              updated: '2025-01-21T10:28:16.252344',
              image_url:
                'https://dpgpxxmt6druy.cloudfront.net/photos/abf981cb08374ea0b244f1f852f9fda3/stories/25ac8f08.png',
              filters: {},
              payment_data: {},
              image_texts: [
                {
                  text_id: 1,
                  image_id: 12,
                  id: 1,
                  texts: {
                    text: 'qwertyuiop',
                    y_align: 35.0,
                    x_align: 35.0,
                    id: 1,
                    status: 'ACTIVE',
                  },
                },
              ],
            },
          },
        ],
      },
    ],
  };

  const transformStories = (data: typeof tempData): StoriesData[] => {
    return data.data.map(story => {
      const firstImage = story.story_images[0]?.images;

      return {
        id: story.story_id,
        text:
          firstImage?.image_texts.map(textItem => ({
            text: textItem.texts.text,
            x: textItem.texts.x_align,
            y: textItem.texts.y_align,
          })) || [],
        music: null,
        type: 'upload',
        content: {
          path: firstImage?.image_url || '',
          isRawPhoto: false,
          height: 1200,
          orientation: 'portrait',
          width: 1920,
          uri: firstImage?.image_url || '',
          id: firstImage?.id.toString() || '0',
          fileName: 'image.png',
          fileSize: 0,
          type: 'image',
        },
        file: null,
        date: new Date(story.created),
      };
    });
  };

  const [stories, setStories] = useState<StoriesData[]>(
    transformStories(tempData),
  );

  const handleOpenStoryMenu = (id: string) => {
    if (activeStoryMenu === id) {
      setActiveStoryMenu('');
    } else {
      setActiveStoryMenu(id);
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
              handleOpenMenu={handleOpenStoryMenu}
              activeStoryMenu={activeStoryMenu}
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
              handleOpenMenu={handleOpenStoryMenu}
              activeStoryMenu={activeStoryMenu}
              isSaved
            />
          ))}
        </View>
      )}
      <ActionSheet ref={sheetRef} height={420} isLine bg="rgba(36, 36, 57, 1)">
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
        <View className="px-4 mt-[66px] mb-[30px]">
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
