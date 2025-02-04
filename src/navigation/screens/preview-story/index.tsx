import LoadingModal from 'components/modals/loading';
import React, { useState } from 'react';
import { StoriesData } from '../add-story';
import PreviewStory from 'navigation/preview-story';
import { RootStackScreenProps } from 'types/navigation';
import { useNavigation } from '@react-navigation/native';
import useUser from 'store/user';
import { StoryResponceData } from 'services/stories/get-my-stories';

export interface StoryHomePreviewData {
  success: boolean;
  data: {
    success: boolean;
    profile: {
      id: number;
      user_id: string;
      username: string;
      nickname: string;
      profile_photo: string | null;
    };
    stories: {
      id: number;
      story_id: string;
      location: {
        name: string;
        city: string;
        state: string;
        country: string;
        latitude: number;
        longitude: number;
      };
      story_images: {
        story_id: number;
        image_id: number;
        images: {
          id: number;
          is_paid: boolean;
          filters: string;
          image_url: string;
        };
      }[];
      story_music: {
        id: number;
        music_url: string;
        created: string;
        status: string;
      }[];
    }[];
  };
}

const PreviewStoryScreen = () => {
  const user = useUser(state => state.user);
  const navigation =
    useNavigation<RootStackScreenProps<'BottomTabs'>['navigation']>();

  const story = {
    success: true,
    data: {
      success: true,
      profile: {
        id: 3,
        user_id: 'dd8c251d26474485afffbeb832260d0a',
        username: '123',
        nickname: '123',
        profile_photo: null,
      },
      stories: [
        {
          id: 3,
          story_id: '18734c50f1d54814bbddc094a69fb00f',
          location: {
            name: 'Ellis Street & Stockton Street, Ellis Street, Union Square, South of Market, San Francisco, California, 94104, United States',
            city: 'San Francisco',
            state: 'California',
            country: 'United States',
            latitude: 37.7858018,
            longitude: -122.406397,
          },
          story_images: [
            {
              story_id: 3,
              image_id: 14,
              images: {
                id: 14,
                is_paid: false,
                filters: "{'ba;a;a': 1.002, 'shotatam': 0.11}",
                image_url:
                  'https://cdn.britannica.com/95/94195-050-FCBF777E/Golden-Gate-Bridge-San-Francisco.jpg',
              },
            },
          ],
          story_music: [
            {
              id: 1,
              music_url: 'http://123.mp3',
              created: '2025-02-03T16:22:23.351726',
              status: 'ACTIVE',
            },
          ],
        },
      ],
    },
  };

  const transformStory = (story: StoryHomePreviewData) => {
    if (!story?.data?.stories || !Array.isArray(story.data.stories)) {
      console.warn('Некорректный формат данных:', story);
      return null;
    }

    const allImages = story.data.stories.flatMap(storyItem =>
      (storyItem.story_images || []).map(image => ({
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
        text: null,
        type: 'upload',
      })),
    );

    return {
      id: story.data.stories[0]?.story_id || '0',
      content: allImages,
      file: null,
      date: new Date(
        story.data.stories[0]?.story_music[0]?.created || Date.now(),
      ),
    };
  };

  const [previewStory, setPreviewStory] = useState<StoriesData>(
    transformStory(story) as StoriesData,
  );

  const isLoading = false;
  return isLoading ? (
    <LoadingModal />
  ) : (
    <PreviewStory
      stories={previewStory as StoriesData}
      setStories={setPreviewStory}
      handleClose={() => {
        navigation.goBack();
      }}
      release
      user={user}
      music={null}
    />
  );
};

export default PreviewStoryScreen;
