import React, { useEffect, useState } from 'react';
import { useNavigation, useRoute } from '@react-navigation/native';

import useUser from 'store/user';

import useCurrentStories, {
  getNextPrevStory
} from 'services/stories/get-current-stories';

import { StoriesData } from '../add-story';

import PreviewStory from 'navigation/preview-story';

import { RootStackScreenProps } from 'types/navigation';
import { User } from 'types/base/User';

import LoadingModal from 'components/modals/loading';

const PreviewStoryScreen = () => {
  const navigation =
    useNavigation<RootStackScreenProps<'BottomTabs'>['navigation']>();
  const route = useRoute();
  //@ts-ignore
  const { userId, profileIds } = route.params;
  const { data, isLoading } = useCurrentStories(userId);
  const [previewStory, setPreviewStory] = useState<StoriesData | null>(null);
  const [user, setUser] = useState<User | null>(null);

  const transformStory = (story: any) => {
    if (!story?.data?.stories || !Array.isArray(story.data.stories)) {
      return null;
    }

    const allImages = story.data.stories.flatMap((storyItem: any) =>
      (storyItem.story_images || [])?.map((image: any) => ({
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
        text: null,
        type: 'upload'
      }))
    );

    const firstStory = story.data.stories[0];
    const date = firstStory?.story_music?.[0]?.created || Date.now();

    return {
      id: firstStory?.story_id || '0',
      content: allImages,
      file: null,
      date: new Date(date)
    };
  };

  useEffect(() => {
    //@ts-ignore
    if (data && data.success) {
      try {
        const transformed = transformStory(data as any);
        setPreviewStory(transformed);

        //@ts-ignore
        if (data.data?.profile) {
          //@ts-ignore
          const { id, user_id, username, nickname, profile_photo } =
            data.data.profile;
          //@ts-ignore
          setUser({
            id,
            user_id,
            username,
            nickname,
            profile_photo: profile_photo || ''
          });
        }
      } catch (error) {
        console.error('Error:', error);
      }
    }
  }, [data]);

  const handleFetchStories = async (userId: number) => {
    const data = await getNextPrevStory(userId);

    const transformed = transformStory(data as any);
    setPreviewStory(transformed);
  };

  const handleCustomTapLeft = async (userId: string) => {
    // const currentIndex = profileIds.indexOf(userId);

    // if (currentIndex > 0) {
    //   const prevUserId = profileIds[currentIndex - 1];
    //   await handleFetchStories(prevUserId);
    // } else {
    //   handleClose();
    // }
    handleClose();
  };

  const handleCustomTapRight = async (userId: string) => {
    // const currentIndex = profileIds.indexOf(userId);

    // if (currentIndex < profileIds.length - 1) {
    //   const nextUserId = profileIds[currentIndex + 1];
    //   await handleFetchStories(nextUserId);
    // } else {
    //   handleClose();
    // }

    handleClose();
  };

  const handleClose = () => {
    navigation.goBack();
    setPreviewStory(null);
  };

  if (isLoading || previewStory === null) {
    return <LoadingModal />;
  }

  return (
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
