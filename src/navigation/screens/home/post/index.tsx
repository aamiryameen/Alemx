import React from 'react';
import { useNavigation } from '@react-navigation/native';

import Post from 'components/post';
import type { PostType } from 'types/services/post';
import type { HomeStackScreenProps } from 'types/navigation';


interface Props {
  post: PostType;
  inView: boolean;
}

function HomePost({ post, inView }: Props) {
  const navigation = useNavigation<HomeStackScreenProps<'Home'>['navigation']>();

  function handleNavigateToPost() {
    navigation.navigate('PostDetails', {
      id: post.id,
    });
  }

  return (
    <Post onPress={handleNavigateToPost} className='mx-2'>
      <Post.Header />
      {!!post.text && (
        <Post.Text
          text={post.text}
          onReadMore={handleNavigateToPost}
        />
      )}
      {!!post.imageUrl && (
        <Post.Image
          uri={post.imageUrl}
        />
      )}
      {!!post.videoUrl && (
        <Post.Video
          inView={inView}
          uri={post.videoUrl}
        />
      )}
      <Post.Footer />
    </Post>
  );
}

export default HomePost;
