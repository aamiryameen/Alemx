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
import useRefetchStory from 'store/is-refetch-story';
import { getOneReel } from 'services/reels/get-one-reel';

const PreviewStoryScreen = ({
  route
}: RootStackScreenProps<'PreviewStory'>) => {
  const navigation =
    useNavigation<RootStackScreenProps<'BottomTabs'>['navigation']>();
  const userId = route?.params?.userId;

  const profileIds = route?.params?.profileIds || [];

  const { data, isLoading, refetch } = useCurrentStories(userId || '');
  const [user, setUser] = useState<User | null>(null);
  const [showLoading, setShowLoading] = useState(true);
  const [currentUserId, setCurrentUserId] = useState<string | undefined>(
    userId
  );

  const [formattedStories, setFormattedStories] = useState<StoriesData | null>(
    null
  );
  const { isRefetchStory } = useRefetchStory();

  // const formatStoriesData = useCallback(
  //   (storyData: any): StoriesData | null => {
  //     if (!storyData?.success) {
  //       return null;
  //     }
  //     console.log(
  //       'storiesDATA: =======================' +
  //         JSON.stringify(storyData, null, 2)
  //     );
  //     let storiesArray: any[] = [];

  //     if (Array.isArray((storyData as any)?.data)) {
  //       storiesArray = (storyData as any).data;
  //     } else if (Array.isArray((storyData as any)?.data?.stories)) {
  //       storiesArray = (storyData as any).data.stories;
  //     }

  //     if (!storiesArray.length) {
  //       return null;
  //     }

  //     const allStories = storiesArray
  //       .map((story: any) => {
  //         if (!story?.story_images?.length) {
  //           return null;
  //         }

  //         const allImages = story.story_images.map((image: any) => {
  //           const imageTexts = image.images.image_texts?.map(
  //             (imageText: any) => ({
  //               text: imageText.texts.text,
  //               x: imageText.texts.x_align || 0,
  //               y: imageText.texts.y_align || 0
  //             })
  //           );

  //           return {
  //             content: {
  //               path: image.images.image_url || '',
  //               isRawPhoto: false,
  //               height: 1200,
  //               orientation: 'portrait',
  //               width: 1920,
  //               uri: image.images.image_url || '',
  //               id: story.id || '0',
  //               story_id: story.story_id,
  //               fileName: 'image.png',
  //               fileSize: 0,
  //               type: 'image'
  //             },
  //             text: imageTexts && imageTexts.length > 0 ? imageTexts : null,
  //             type: 'upload',
  //             totalLikes: story.total_likes || 0,
  //             totalComments: story.total_comments || 0,
  //             isLiked: story.is_liked || false,
  //             location: story.location,
  //             allow_comments: story.allow_comments ?? true
  //           };
  //         });

  //         return {
  //           id: story.id || '0',
  //           content: allImages,
  //           file: null,
  //           date: new Date(story.created)
  //         };
  //       })
  //       .filter(Boolean);

  //     if (allStories.length > 0) {
  //       const firstStory = allStories[0];
  //       if (firstStory) {
  //         return {
  //           id: firstStory.id,
  //           content: allStories.reduce(
  //             (acc: any[], story: any) => [...acc, ...story.content],
  //             []
  //           ),
  //           file: null,
  //           date: new Date()
  //         } as StoriesData;
  //       }
  //     }

  //     return null;
  //   },
  //   []
  // );

  // Для кращої читабельності, можна визначити типи, якщо ви використовуєте TypeScript
  // interface StoriesData { /* ... */ }

  const formatStoriesData = useCallback(
    (storyData: any): StoriesData | null => {
      if (!storyData?.success) {
        return null;
      }

      let storiesArray: any[] = [];
      if (Array.isArray(storyData?.data)) {
        storiesArray = storyData.data;
      } else if (Array.isArray(storyData?.data?.stories)) {
        storiesArray = storyData.data.stories;
      }

      if (!storiesArray.length) {
        return null;
      }

      const allContentItems = storiesArray.flatMap((story: any) => {
        if (story.shared_reel) {
          const reel = story.shared_reel;
          return [
            {
              content: {
                path: reel.cover_url || '',
                uri: reel.cover_url || '',
                videoUrl: reel.content_url || '',
                isRawPhoto: false,
                height: 1920,
                width: 1080,
                orientation: 'portrait',
                id: story.id.toString(),
                story_id: story.story_id,
                fileName: 'video.mp4',
                fileSize: 0,
                type: 'video'
              },
              user: {
                id: reel.user_id,
                username: reel.username,
                nickname: reel.nickname,
                profilePhoto: reel.profile_photo
              },
              text: reel.additional_text
                ? [{ text: reel.additional_text, x: 0, y: 0 }]
                : null,
              type: 'upload',
              totalLikes: story.total_likes || 0,
              totalComments: story.total_comments || 0,
              isLiked: story.is_liked || false,
              location: story.location,
              allow_comments: story.allow_comments ?? true,
              date: new Date(story.created)
            }
          ];
        }

        if (story.story_images && story.story_images.length > 0) {
          return story.story_images.map((image: any) => {
            const imageTexts = image.images.image_texts?.map(
              (imageText: any) => ({
                text: imageText.texts.text,
                x: imageText.texts.x_align || 0,
                y: imageText.texts.y_align || 0
              })
            );

            return {
              content: {
                path: image.images.image_url || '',
                uri: image.images.image_url || '',
                isRawPhoto: false,
                height: 1920,
                width: 1080,
                orientation: 'portrait',
                id: story.id.toString(),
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
              allow_comments: story.allow_comments ?? true,
              date: new Date(story.created)
            };
          });
        }

        return [];
      });
      if (allContentItems.length > 0) {
        return {
          id: allContentItems[0].content.id,
          content: allContentItems,
          file: null,
          date: new Date()
        } as StoriesData;
      }

      return null;
    },
    []
  );
  useEffect(() => {
    if (userId) {
      setCurrentUserId(userId);
    }
  }, [userId]);

  useEffect(() => {
    if (currentUserId && data?.success) {
      let profileData: any = null;

      if (
        Array.isArray((data as any)?.data) &&
        (data as any)?.data?.length > 0
      ) {
        profileData = (data as any).data[0]?.profile;
      } else if ((data as any)?.data?.profile) {
        profileData = (data as any).data.profile;
      }

      if (profileData) {
        const { id, user_id, username, nickname, profile_photo } = profileData;
        setUser({
          id,
          user_id,
          username,
          nickname,
          profile_photo: profile_photo || ''
        } as unknown as User);
      }
    }
  }, [currentUserId, data]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setShowLoading(false);
    }, 500);

    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (data) {
      const stories = formatStoriesData(data);

      setFormattedStories(stories);
    }
  }, [data, formatStoriesData, isLoading, isRefetchStory]);

  async function handleCustomTapLeft(userId: string) {
    const currentIndex = profileIds.indexOf(Number(userId));

    if (currentIndex > 0 && profileIds[currentIndex - 1] !== undefined) {
      const prevUserId = profileIds[currentIndex - 1]?.toString();
      if (prevUserId) {
        setCurrentUserId(prevUserId);
        try {
          const newData = await getNextPrevStory(Number(prevUserId));
          if (newData?.success) {
            const stories = formatStoriesData(newData);
            setFormattedStories(stories);

            let profileData: any = null;
            if (
              Array.isArray((newData as any)?.data) &&
              (newData as any)?.data?.length > 0
            ) {
              profileData = (newData as any).data[0]?.profile;
            } else if ((newData as any)?.data?.profile) {
              profileData = (newData as any).data.profile;
            }

            if (profileData) {
              const { id, user_id, username, nickname, profile_photo } =
                profileData;
              setUser({
                id,
                user_id,
                username,
                nickname,
                profile_photo: profile_photo || ''
              } as unknown as User);
            }
          } else {
            handleClose();
          }
        } catch (error) {
          handleClose();
        }
      }
    } else {
      handleClose();
    }
  }

  async function handleCustomTapRight(userId: string) {
    const currentIndex = profileIds.indexOf(Number(userId));

    if (
      currentIndex < profileIds.length - 1 &&
      profileIds[currentIndex + 1] !== undefined
    ) {
      const nextUserId = profileIds[currentIndex + 1]?.toString();
      if (nextUserId) {
        setCurrentUserId(nextUserId);
        try {
          const newData = await getNextPrevStory(Number(nextUserId));
          if (newData?.success) {
            const stories = formatStoriesData(newData);
            setFormattedStories(stories);

            let profileData: any = null;
            if (
              Array.isArray((newData as any)?.data) &&
              (newData as any)?.data?.length > 0
            ) {
              profileData = (newData as any).data[0]?.profile;
            } else if ((newData as any)?.data?.profile) {
              profileData = (newData as any).data.profile;
            }

            if (profileData) {
              const { id, user_id, username, nickname, profile_photo } =
                profileData;
              setUser({
                id,
                user_id,
                username,
                nickname,
                profile_photo: profile_photo || ''
              } as unknown as User);
            }
          } else {
            handleClose();
          }
        } catch (error) {
          console.error('handleCustomTapRight - error loading stories:', error);
          handleClose();
        }
      }
    } else {
      handleClose();
    }
  }

  function handleClose() {
    navigation.goBack();
  }

  return isLoading || !formattedStories ? (
    <LoadingModal />
  ) : (
    <PreviewStory
      stories={formattedStories}
      setStories={updater => {
        setFormattedStories(prev => {
          const base = (prev as unknown as StoriesData)!;
          return typeof updater === 'function'
            ? (updater as (v: StoriesData) => StoriesData)(base)
            : (updater as StoriesData);
        });
      }}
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
