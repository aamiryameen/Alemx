import React, { useEffect, useState, useCallback } from 'react';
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
  // #355 Modified to correctly remake the date in preview
  const userId = route?.params?.userId;
  const profileIds = route?.params?.profileIds || [];
  const { data, isLoading, refetch } = useCurrentStories(userId || '');
  const [previewStory, setPreviewStory] = useState<StoriesData | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [showLoading, setShowLoading] = useState(true);
  const [currentUserId, setCurrentUserId] = useState<string | undefined>(userId);

  const transformStoryData = useCallback((storyData: any) => {
    if (!storyData?.success || !storyData?.data?.stories?.length) {
      return;
    }

    const allStories = storyData.data.stories.map((story: any) => {
      if (!story?.story_images?.length) {
        return null;
      }

      const allImages = story.story_images.map((image: any) => {
        const imageTexts = image.images.image_texts?.map((imageText: any) => ({
          text: imageText.texts.text,
          x: imageText.texts.x_align || 0,
          y: imageText.texts.y_align || 0
        }));

        return {
          content: {
            path: image.images.image_url || '',
            isRawPhoto: false,
            height: 1200,
            orientation: 'portrait',
            width: 1920,
            uri: image.images.image_url || '',
            id: story.id || '0',
            story_id: story.story_id,
            fileName: 'image.png',
            fileSize: 0,
            type: 'image'
          },
          text: imageTexts && imageTexts.length > 0 ? imageTexts : null,
          type: 'upload',
          totalLikes: story.total_likes || 0,
          totalComments: story.total_comments || 0,
          isLiked: story.is_liked || false,
          location: story.location,
          allow_comments: story.allow_comments ?? true
        };
      });

      return {
        id: story.id || '0',
        content: allImages,
        file: null,
        date: new Date(story.created)
      };
    }).filter(Boolean);

    if (allStories.length > 0) {
      setPreviewStory({
        id: allStories[0].id,
        content: allStories.reduce((acc: any[], story: any) => [...acc, ...story.content], []),
        file: null,
        date: new Date()
      } as StoriesData);

      if (storyData.data.profile) {
        const { id, user_id, username, nickname, profile_photo } = storyData.data.profile;
        setUser({
          id,
          user_id,
          username,
          nickname,
          profile_photo: profile_photo || ''
        } as unknown as User);
      }
    }
  }, []);

  useEffect(() => {
    if (userId) {
      setCurrentUserId(userId);
    }
  }, [userId]);

  useEffect(() => {
    if (currentUserId && data?.success) {
      transformStoryData(data);
    }
  }, [currentUserId, data, transformStoryData]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setShowLoading(false);
    }, 500);

    return () => clearTimeout(timer);
  }, []);

  async function handleCustomTapLeft(userId: string) {
    const currentIndex = profileIds.indexOf(Number(userId));

    if (currentIndex > 0 && profileIds[currentIndex - 1] !== undefined) {
      const prevUserId = profileIds[currentIndex - 1].toString();
      setCurrentUserId(prevUserId);
      await handleFetchStories(Number(prevUserId));
    } else {
      handleClose();
    }
  }

  async function handleCustomTapRight(userId: string) {
    const currentIndex = profileIds.indexOf(Number(userId));

    if (currentIndex < profileIds.length - 1 && profileIds[currentIndex + 1] !== undefined) {
      const nextUserId = profileIds[currentIndex + 1].toString();
      setCurrentUserId(nextUserId);
      await handleFetchStories(Number(nextUserId));
    } else {
      handleClose();
    }
  }

  function handleClose() {
    navigation.goBack();
    setPreviewStory(null);
  }

  const PreviewStoryComponent = React.useMemo(() => {
    if (!previewStory || !user) return null;

    return (
      <PreviewStory
        stories={previewStory}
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
  }, [previewStory, user, handleClose, handleCustomTapLeft, handleCustomTapRight]);

  return showLoading || isLoading || !currentUserId ? (
    <LoadingModal />
  ) : previewStory ? (
    PreviewStoryComponent
  ) : (
    <LoadingModal />
  );
};

export default PreviewStoryScreen;
