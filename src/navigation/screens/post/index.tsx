import { ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useNavigation, useRoute } from '@react-navigation/native';

import LoadingModal from 'components/modals/loading';
import ProfilePosts from 'components/profile-posts';
import ScreenHeader from 'components/screen-header';

import useGetViewPost, { getOnePost } from 'services/posts/get-view-post';

import type { OnePostData, PostData } from 'types/services/posts';
import type { RootStackScreenProps } from 'types/navigation';
import { useCallback, useEffect, useState } from 'react';

function PostScreen({ route }: RootStackScreenProps<'Post'>) {
  const navigation = useNavigation();
  const { postId } = route.params;
  const [post, setPost] = useState<OnePostData | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const togglePostLike = useCallback(() => {
    if (!post?.data?.post) return;

    const updatedPost = {
      ...post,
      data: {
        ...post.data,
        post: {
          ...post.data.post,
          is_liked: !post.data.post.is_liked,
          total_likes: post.data.post.is_liked
            ? post.data.post.total_likes - 1
            : post.data.post.total_likes + 1
        }
      }
    };

    setPost(updatedPost);
  }, [post]);

  const togglePostRepost = useCallback(() => {
    if (!post?.data?.post) return;

    const updatedPost = {
      ...post,
      data: {
        ...post.data,
        post: {
          ...post.data.post,
          total_reposts: post.data.post.total_reposts + 1
        }
      }
    };

    setPost(updatedPost);
  }, [post]);

  const togglePostFollow = useCallback(() => {
    if (!post?.data?.post) return;

    const updatedPost = {
      ...post,
      data: {
        ...post.data,
        post: {
          ...post.data.post,
          profile_data: {
            ...post.data.post.profile_data,
            is_followed: !post.data.post.profile_data.is_followed
          }
        }
      }
    };

    setPost(updatedPost);
  }, [post]);

  const togglePostSave = useCallback(() => {
    if (!post?.data?.post) return;

    const updatedPost = {
      ...post,
      data: {
        ...post.data,
        post: {
          ...post.data.post,
          is_saved: !post.data.post.is_saved
        }
      }
    };

    setPost(updatedPost);
  }, [post]);

  const togglePostComment = useCallback(() => {
    if (!post?.data?.post) return;

    const updatedPost = {
      ...post,
      data: {
        ...post.data,
        post: {
          ...post.data.post,
          total_comments: post.data.post.total_comments + 1
        }
      }
    };

    setPost(updatedPost);
  }, [post]);

  useEffect(() => {
    async function fetchPostData() {
      try {
        setIsLoading(true);
        const res = await getOnePost(postId);

        if (res.success && res.data) {
          setPost(res);
        }
      } catch (e) {
        console.log('Error fetch post: ' + e);
      } finally {
        setIsLoading(false);
      }
    }

    fetchPostData();
  }, [postId]);

  return (
    <SafeAreaView className='flex-1' edges={['bottom']}>
      <ScreenHeader
        title='View post'
        customHandle={() => {
          if (navigation.canGoBack()) {
            navigation.goBack();
          } else {
            navigation.navigate('BottomTabs'); // or your fallback screen
          }
        }}
      />
      {isLoading ? (
        <LoadingModal />
      ) : (
        post && (
          <ScrollView className='mx-4' showsVerticalScrollIndicator={false}>
            <ProfilePosts
              item={post?.data.post as PostData}
              refetch={() => {}}
              isFeed
              isFull
              toggleFeedLike={togglePostLike}
              toggleFeedSavePost={togglePostSave}
              toggleFeedFollow={togglePostFollow}
              toggleFeedRepost={togglePostRepost}
              // toggleFeedComents={togglePostComment}
              toggleFeedComents={togglePostComment}
            />
          </ScrollView>
        )
      )}
    </SafeAreaView>
  );
}

export default PostScreen;
