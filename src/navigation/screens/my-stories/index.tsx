import { BottomSheetModal } from '@gorhom/bottom-sheet';
import { useNavigation } from '@react-navigation/native';
import ActionSheet from 'components/bottom-sheets/action-sheet';
import IconButton from 'components/icon-button';
import ScreenHeader from 'components/screen-header';
import StoryCard from 'components/story-card';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Image, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import FilterIcon from 'assets/svgs/filter-type-2.svg';
import DateInput from 'components/form/date-input';
import useToggle from 'hooks/useToggle';
import CalendarIcon from 'assets/svgs/calendar.svg';
import SearchBar from 'components/ui/search-bar';
import { StoriesData, StoryMusic } from '../add-story';
import PreviewStory from 'navigation/preview-story';
import useMyStories, {
  StoryResponceData,
} from 'services/stories/get-my-stories';
import NoticeModal from 'components/NoticeModal';
import { deleteStory } from 'services/stories/delete-story';
import { showSuccessToast } from 'lib/utils/toast';
import TextSecondary from 'components/typography/text-secondary';
import useUser from 'store/user';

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
  const [previewStory, setPreviewStory] = useState<StoriesData | null>(null);
  const [activeStoryMenu, setActiveStoryMenu] = useState<string>('');
  const { data, isLoading, error, refetch } = useMyStories();
  const [isVisibleNotice, setIsVisibleNotice] = useState<boolean>(false);
  const [selectedDeleteId, setSelectedDeleteId] = useState<string | null>(null);
  const user = useUser(state => state.user);
  const [music, setMusic] = useState<StoryMusic | null>(null);

  const handleCloseSheet = useCallback(() => {
    sheetRef.current?.dismiss();
  }, []);

  const handleOpenSheet = useCallback(() => {
    sheetRef.current?.present();
  }, []);

  const handleSearchValueChange = useCallback((newValue: string) => {
    setSearchText(newValue);
  }, []);

  const handleClickStory = (item: StoriesData) => {
    if (item) {
      setPreviewStory(item);
      setIsPreview(true);
    }
  };

  const transformStories = (data: {
    success: boolean;
    data: StoryResponceData[];
  }) => {
    if (!data || !data.data || !Array.isArray(data.data)) {
      console.warn('Некорректный формат данных:', data);
      return [];
    }

    return data.data.map(story => {
      const storyImages = story.story_images || [];

      const content = storyImages.map(image => ({
        content: {
          path: image.images.image_url || '',
          isRawPhoto: false,
          height: 1200,
          orientation: 'portrait',
          width: 1920,
          uri: image.images.image_url || '',
          id: image.images.id?.toString() || '0',
          fileName: 'image.png',
          fileSize: 0,
          type: 'image',
        },
        text:
          image.images.image_texts?.map(textItem => ({
            text: textItem.texts?.text || '',
            x: textItem.texts?.x_align || 0,
            y: textItem.texts?.y_align || 0,
          })) || null,
        type: 'upload',
      }));

      return {
        id: story.story_id,
        content,
        file: null,
        date: new Date(story.created),
      };
    });
  };

  const [stories, setStories] = useState<StoriesData[]>([]);

  useEffect(() => {
    //@ts-ignore
    if (data && data.success) {
      try {
        //@ts-ignore
        const transformedStories = transformStories(data);
        if (transformedStories.length > 0) {
          //@ts-ignore
          setStories(transformedStories);
        } else {
          console.warn('Преобразованные данные пустые:', transformedStories);
        }
      } catch (error) {
        console.error('Ошибка при преобразовании данных:', error);
      }
    }
  }, [data]);

  const handleOpenStoryMenu = (id: string) => {
    if (activeStoryMenu === id) {
      setActiveStoryMenu('');
    } else {
      setActiveStoryMenu(id);
    }
  };

  const handleClickDelete = (id: string) => {
    setIsVisibleNotice(true);
    setSelectedDeleteId(id);
  };

  const handleDeleteStory = async () => {
    try {
      if (selectedDeleteId) {
        await deleteStory(selectedDeleteId);
        await refetch();
        setSelectedDeleteId('');
        setIsVisibleNotice(false);
        showSuccessToast('Story successfully deleted');
      }
    } catch (e) {
      console.error('Error delete story: ' + JSON.stringify(e, null, 2));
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
        <View>
          {stories.length > 0 ? (
            <View className="flex-1 flex-row items-center flex-wrap mx-3 mt-[21px]">
              {stories.map(item => (
                <StoryCard
                  item={item}
                  key={item.id}
                  handleClickStory={handleClickStory}
                  handleOpenMenu={handleOpenStoryMenu}
                  handleClickDelete={handleClickDelete}
                  activeStoryMenu={activeStoryMenu}
                />
              ))}
            </View>
          ) : (
            <TextSecondary className="text-center mt-5">
              No results found
            </TextSecondary>
          )}
        </View>
      )}
      {activeTab === 'saved' && (
        <View className="flex-1 flex-row items-center flex-wrap mx-3 mt-[21px]">
          {/* {stories.map(item => (
            <StoryCard
              item={item}
              key={item.id}
              handleClickStory={handleClickStory}
              handleOpenMenu={handleOpenStoryMenu}
              activeStoryMenu={activeStoryMenu}
              isSaved
            />
          ))} */}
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
      <NoticeModal
        isOpen={isVisibleNotice}
        setIsOpen={setIsVisibleNotice}
        title="You are going to delete your story. Are you sure?"
        btnText="DELETE"
        handleBtnClick={handleDeleteStory}
        type="bad"
      />
    </SafeAreaView>
  ) : (
    <PreviewStory
      stories={previewStory as StoriesData}
      setStories={setPreviewStory}
      handleClose={() => {
        setPreviewStory(null);
        setIsPreview(false);
      }}
      release
      user={user}
      music={music}
      setMusic={setMusic}
    />
  );
}

export default MyStoriesScreen;
