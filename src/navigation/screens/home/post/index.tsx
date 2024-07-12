import React from 'react';

import Post from 'components/post';
import useSoon from 'hooks/useSoon';
import AvailableSoon from 'components/available-soon';
import type { PostType } from 'types/services/post';


interface Props {
  post: PostType;
  inView: boolean;
}

function HomePost({ post, inView }: Props) {
  const [showSoonMessage, showAlert] = useSoon();

  return (
    <Post onPress={showAlert} className='mx-2'>
      <Post.Header />
      {!!post.text && (
        <Post.Text
          text={post.text}
          onReadMore={showAlert}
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
      <AvailableSoon
        show={showSoonMessage}
        positionFrom={{ top: -20 }}
        positionTo={{ top: 50 }}
      />
    </Post>
  );
}

export default HomePost;
