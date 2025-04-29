import React, { useEffect, useState } from 'react';
import { useNavigation, useRoute } from '@react-navigation/native';

import useCurrentStories, {
  getNextPrevStory
} from 'services/stories/get-current-stories';

import { StoriesData } from '../add-story';

import PreviewStory from 'navigation/preview-story';

import type { RootStackScreenProps } from 'types/navigation';
import type { User } from 'types/base/User';
import type { StoryData, StoryDataItem } from 'types/services/story';

import LoadingModal from 'components/modals/loading';

const PreviewStoryScreen = ({
  route
}: RootStackScreenProps<'PreviewStory'>) => {
  const navigation =
    useNavigation<RootStackScreenProps<'BottomTabs'>['navigation']>();
  const userId = route?.params?.userId;
  const { data, isLoading } = useCurrentStories(userId);
  const [previewStory, setPreviewStory] = useState<StoriesData | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [showLoading, setShowLoading] = useState(true);

  function transformStory(story: { success: boolean; data: StoryData }) {
    if (!story?.data?.stories || !Array.isArray(story.data.stories)) {
      return null;
    }

    const allImages = story.data.stories.flatMap(
      (storyItem: StoryDataItem, index: number) =>
        (storyItem.story_images || [])?.map(image => {
          const imageTexts = image.images.image_texts?.map(imageText => ({
            text: imageText.texts.text,
            x: imageText.texts.x_align || 0,
            y: imageText.texts.y_align || 0
          }));

          const location = storyItem.location
            ? {
                name: storyItem.location.name,
                city: storyItem.location.city,
                state: storyItem.location.state,
                country: storyItem.location.country,
                latitude: storyItem.location.latitude,
                longitude: storyItem.location.longitude
              }
            : null;

          return {
            content: {
              path: image.images.image_url || '',
              isRawPhoto: false,
              height: 1200,
              orientation: 'portrait',
              width: 1920,
              uri: image.images.image_url || '',
              id: story.data.stories[index]?.id || '0',
              story_id: story.data.stories[index]?.story_id,
              fileName: 'image.png',
              fileSize: 0,
              type: 'image'
            },
            text: imageTexts && imageTexts.length > 0 ? imageTexts : null,
            type: 'upload',
            totalLikes: story.data.stories[index]?.total_likes,
            totalComments: story.data.stories[index]?.total_comments,
            isLiked: story.data.stories[index]?.is_liked,
            location: location,
            allow_comments: story.data.stories[index]?.allow_comments
          };
        })
    );

    const firstStory = story.data.stories[0];
    const date = firstStory?.story_music?.[0]?.created || Date.now();

    return {
      id: firstStory?.id || '0',
      content: allImages,
      file: null,
      date: new Date(date)
    };
  }

  async function handleFetchStories(userId: number) {
    const data = await getNextPrevStory(userId);

    const transformed = transformStory(
      data as { success: boolean; data: StoryData }
    );
    setPreviewStory(transformed as StoriesData);
  }

  async function handleCustomTapLeft(userId: string) {
    // const currentIndex = profileIds.indexOf(userId);

    // if (currentIndex > 0) {
    //   const prevUserId = profileIds[currentIndex - 1];
    //   await handleFetchStories(prevUserId);
    // } else {
    //   handleClose();
    // }
    handleClose();
  }

  async function handleCustomTapRight(userId: string) {
    // const currentIndex = profileIds.indexOf(userId);

    // if (currentIndex < profileIds.length - 1) {
    //   const nextUserId = profileIds[currentIndex + 1];
    //   await handleFetchStories(nextUserId);
    // } else {
    //   handleClose();
    // }

    handleClose();
  }

  function handleClose() {
    navigation.goBack();
    setPreviewStory(null);
  }

  useEffect(() => {
    if (data && data.success) {
      try {
        const transformed = transformStory(
          data as { success: boolean; data: StoryData }
        );
        setPreviewStory(transformed as StoriesData);

        if (data.data?.profile) {
          const { id, user_id, username, nickname, profile_photo } =
            data.data.profile;
          setUser({
            id,
            user_id,
            username,
            nickname,
            profile_photo: profile_photo || ''
          } as unknown as User);
        }
      } catch (error) {
        console.error('Error:', error);
      }
    }
  }, [data]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setShowLoading(false);
    }, 500);

    return () => clearTimeout(timer);
  }, []);

  console.log('previewStory: ' + JSON.stringify(previewStory, null, 2));

  return showLoading || isLoading || previewStory === null ? (
    <LoadingModal />
  ) : (
    <PreviewStory
      stories={previewStory as StoriesData}
      setStories={setPreviewStory}
      handleClose={handleClose}
      release
      user={user}
      music={null}
      customTapLeft={handleCustomTapLeft}
      customTapRight={handleCustomTapRight}
      preview
    />
  );
};

export default PreviewStoryScreen;
