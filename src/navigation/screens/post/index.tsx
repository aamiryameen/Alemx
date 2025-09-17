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
import { getPosts } from 'services/posts/get-posts';

function PostScreen({ route }: RootStackScreenProps<'Post'>) {
  const navigation = useNavigation();
  const { postId } = route.params;
  const [post, setPost] = useState<PostData | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const togglePostLike = useCallback(() => {
    if (!post) return;
    const updatedPost = {
      ...post,
      data: {
        ...post,
        post: {
          ...post,
          is_liked: !post.is_liked,
          total_likes: post.is_liked
            ? post.total_likes - 1
            : post.total_likes + 1
        }
      }
    };

    setPost(updatedPost);
  }, [post]);

  const togglePostRepost = useCallback(() => {
    if (!post) return;

    const updatedPost = {
      ...post,
      data: {
        ...post,
        post: {
          ...post,
          total_reposts: post.total_reposts + 1
        }
      }
    };

    setPost(updatedPost);
  }, [post]);

  const togglePostFollow = useCallback(() => {
    if (!post) return;

    const updatedPost = {
      ...post,
      data: {
        ...post,
        post: {
          ...post,
          profile_data: {
            ...post.profile_data,
            is_followed: !post.profile_data.is_followed
          }
        }
      }
    };

    setPost(updatedPost);
  }, [post]);

  const togglePostSave = useCallback(() => {
    if (!post) return;

    const updatedPost = {
      ...post,
      data: {
        ...post,
        post: {
          ...post,
          is_saved: !post?.is_saved
        }
      }
    };

    setPost(updatedPost);
  }, [post]);

  const togglePostComment = useCallback(() => {
    if (!post) return;

    const updatedPost = {
      ...post,
      data: {
        ...post,
        post: {
          ...post,
          total_comments: post.total_comments + 1
        }
      }
    };

    setPost(updatedPost);
  }, [post]);

  useEffect(() => {
    async function fetchPostData() {
      try {
        setIsLoading(true);
        const res = await getPosts();
        // const res = await getOnePost(postId);

        if (res.success && res.data) {
          const matchedPost = res?.data?.posts.find(
            post => post.post_id === postId
          );

          if (matchedPost) {
            setPost(matchedPost);
          } else {
            console.warn('Post not found for id:', postId);
          }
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
        customHandle={() => navigation.navigate('BottomTabs')}
      />
      {isLoading ? (
        <LoadingModal />
      ) : (
        post && (
          <ScrollView className='mx-4' showsVerticalScrollIndicator={false}>
            <ProfilePosts
              item={post as PostData}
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
