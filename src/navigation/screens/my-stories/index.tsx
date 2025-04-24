import { useCallback, useMemo, useRef, useState, useEffect } from 'react';
import { ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { BottomSheetModal } from '@gorhom/bottom-sheet';

import useToggle from 'hooks/useToggle';
import useUser from 'store/user';

import useMyStories from 'services/stories/get-my-stories';
import { deleteStory } from 'services/stories/delete-story';

import { showSuccessToast } from 'lib/utils/toast';

import SearchBar from 'components/ui/search-bar';
import DateInput from 'components/form/date-input';
import ActionSheet from 'components/bottom-sheets/action-sheet';
import NoticeModal from 'components/NoticeModal';
import IconButton from 'components/icon-button';
import ScreenHeader from 'components/screen-header';
import StoryCard from 'components/story-card';
import PreviewStory from 'navigation/preview-story';
import TextSecondary from 'components/typography/text-secondary';

import type { StoriesData, StoryMusic } from '../add-story';
import type { StoryResponceImages } from 'types/services/story';

import FilterIcon from 'assets/svgs/filter-type-2.svg';
import CalendarIcon from 'assets/svgs/calendar.svg';
import useFeedStories from 'services/stories/get-feed-stories';

interface MyStoriesData {
  music: null;
  story: {
    id: string;
    content: {
      content: {
        path: string;
        isRawPhoto: boolean;
        height: number;
        orientation: string;
        width: number;
        uri: string;
        id: string;
        story_id?: string;
        fileName: string;
        fileSize: number;
        type: string;
      };
      text:
        | {
            text: string;
            x_align: number;
            y_align: number;
            id: number;
            status: string;
          }[]
        | null;
      type: string;
    }[];
    file: null;
    date: Date;
  };
}

function MyStoriesScreen() {
  const [activeTab, setActiveTab] = useState<'my' | 'saved'>('my');
  const sheetRef = useRef<BottomSheetModal>(null);
  const [dateOpen, toggleDateOpen] = useToggle(false);
  const [searchText, setSearchText] = useState('');
  const [isPreview, setIsPreview] = useState(false);
  const [previewStory, setPreviewStory] = useState<StoriesData | null>(null);
  const [activeStoryMenu, setActiveStoryMenu] = useState('');
  const { data } = useMyStories();
  const [isVisibleNotice, setIsVisibleNotice] = useState(false);
  const [selectedDeleteId, setSelectedDeleteId] = useState<string | null>(null);
  const user = useUser(state => state.user);
  const [music, setMusic] = useState<StoryMusic | null>(null);
  const [isLoadingDelete, setIsLoadingDelete] = useState(false);
  const [stories, setStories] = useState<MyStoriesData[]>([]);
  const { refetch } = useFeedStories();

  const handleCloseSheet = useCallback(() => {
    sheetRef.current?.dismiss();
  }, []);

  const handleOpenSheet = useCallback(() => {
    sheetRef.current?.present();
  }, []);

  const handleSearchValueChange = useCallback((newValue: string) => {
    setSearchText(newValue);
  }, []);

  function handleClickStory(item: {
    music: StoryMusic | null;
    story: StoriesData;
  }) {
    if (item) {
      if (item.music) {
        setMusic(item.music);
      }
      setPreviewStory(item.story);
      setIsPreview(true);
    }
  }

  useEffect(() => {
    if (data?.success && data?.data?.stories) {
      try {
        const transformed = data.data.stories.map(story => {
          const storyImages = story.story_images || [];
          const storyMusics = story.story_music || [];

          const content = storyImages.map((image: StoryResponceImages) => ({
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
              type: 'image'
            },
            text:
              image.images.image_texts?.map(textItem => ({
                text: textItem.texts?.text || '',
                x: textItem.texts?.x_align || 0,
                y: textItem.texts?.y_align || 0
              })) || null,
            type: 'upload'
          }));

          const storyData = {
            id: story.story_id,
            content,
            file: null,
            date: story.created || new Date()
          };

          const musicData =
            storyMusics.length > 0
              ? {
                  id: storyMusics[0].musics.id.toString(),
                  fileCopyUri: null,
                  fileSize: 0,
                  fileName: 'music.mp3',
                  type: 'audio',
                  uri: storyMusics[0].musics.music_url,
                  height: 0,
                  width: 0
                }
              : null;

          return { music: musicData, story: storyData };
        });

        setStories(transformed as unknown as MyStoriesData[]);
      } catch (error) {
        console.error('Error during data conversion:', error);
      }
    }
  }, [data]);

  function handleOpenStoryMenu(id: string) {
    if (activeStoryMenu === id) {
      setActiveStoryMenu('');
    } else {
      setActiveStoryMenu(id);
    }
  }

  function handleClickDelete(id: string) {
    setIsVisibleNotice(true);
    setSelectedDeleteId(id);
  }

  async function handleDeleteStory() {
    setIsLoadingDelete(true);
    try {
      if (selectedDeleteId) {
        await deleteStory(selectedDeleteId);
        await refetch();

        setStories(prevStories =>
          prevStories.filter(story => story.story.id !== selectedDeleteId)
        );

        setSelectedDeleteId('');
        setIsVisibleNotice(false);
        showSuccessToast('Story successfully deleted');
      }
    } catch (e) {
      console.error('Error delete story: ' + JSON.stringify(e, null, 2));
    } finally {
      setIsLoadingDelete(false);
    }
  }

  function handleClose() {
    setPreviewStory(null);
    setMusic(null);
    setIsPreview(false);
  }

  return !isPreview ? (
    <SafeAreaView className='flex-1' edges={['bottom', 'left', 'right']}>
      <ScreenHeader
        title='Stories'
        rightElement={
          activeTab === 'saved' && (
            <IconButton onPress={handleOpenSheet}>
              <FilterIcon />
            </IconButton>
          )
        }
      />
      {/* <View className='flex flex-row w-full px-4 mt-1'>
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
          }`}>
          <Text
            className={`font-inter text-xs font-normal ${
              activeTab === 'saved' ? 'opacity-100' : 'opacity-30'
            } text-white`}>
            Saved Stories
          </Text>
        </TouchableOpacity>
      </View> */}
      {activeTab === 'my' && (
        <ScrollView>
          {stories.length > 0 ? (
            <View className='flex-1 flex-row items-center flex-wrap mx-3'>
              {stories.map(item => (
                <StoryCard
                  item={
                    item as { music: StoryMusic | null; story: StoriesData }
                  }
                  key={item.story.id}
                  handleClickStory={handleClickStory}
                  handleOpenMenu={handleOpenStoryMenu}
                  handleClickDelete={handleClickDelete}
                  activeStoryMenu={activeStoryMenu}
                />
              ))}
            </View>
          ) : (
            <TextSecondary className='text-center mt-5'>
              No results found
            </TextSecondary>
          )}
        </ScrollView>
      )}
      <ActionSheet ref={sheetRef} height={420} isLine bg='rgba(36, 36, 57, 1)'>
        <Text className='font-inter text-lg font-normal text-lm-primary ml-4 mt-5'>
          Filter
        </Text>
        <View className='flex-1 mx-4 mt-8'>
          <Text className='font-inter text-sm font-normal text-gray-5 mb-2'>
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
            endIcon={<CalendarIcon color='red' />}
            wrapperClassname='pr-4 border-primary-bg rounded-lg max-h-[48px] bg-primary-bg'
          />
        </View>
        <View className='px-4 mt-[66px] mb-[30px]'>
          <Text className='font-inter text-sm font-normal text-gray-5 mb-2'>
            User
          </Text>
          <SearchBar
            value={searchText}
            handleValueChange={handleSearchValueChange}
            className='border-primary-bg'
          />
          <TouchableOpacity className='bg-red-1 rounded-lg justify-center items-center h-[49px] mx-4 mt-12'>
            <Text className='font-inter text-sm font-semibold text-lm-primary'>
              APPLY
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            className='rounded-lg justify-center items-center h-[49px] mx-4 mt-2'
            onPress={handleCloseSheet}>
            <Text className='font-inter text-sm font-semibold text-lm-primary'>
              Cancel
            </Text>
          </TouchableOpacity>
        </View>
      </ActionSheet>
      <NoticeModal
        isOpen={isVisibleNotice}
        setIsOpen={setIsVisibleNotice}
        title='You are going to delete your story. Are you sure?'
        btnText='DELETE'
        handleBtnClick={handleDeleteStory}
        type='bad'
        isDisabled={isLoadingDelete}
      />
    </SafeAreaView>
  ) : (
    <PreviewStory
      stories={previewStory as StoriesData}
      setStories={setPreviewStory}
      handleClose={handleClose}
      release
      user={user}
      music={music}
      customTapRight={() => setIsPreview(false)}
    />
  );
}

export default MyStoriesScreen;
