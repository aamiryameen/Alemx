import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, View } from 'react-native';

import ReplyItem from './reply-item';

import type { ReplyCommentsData } from '.';

interface AnimatedRepliesProps {
  item: any;
  visibleRepliesCount: any;
  expandedComments: any;
  replyComments: ReplyCommentsData[];
  handleLikeReplyCommentsToggle: (value: number, is_liked: boolean) => void;
  handleRedirectToProfileUser: (value: string) => void;
}

function AnimatedReplies({
  item,
  expandedComments,
  visibleRepliesCount,
  replyComments,
  handleLikeReplyCommentsToggle,
  handleRedirectToProfileUser
}: AnimatedRepliesProps) {
  const heightAnim = useRef(new Animated.Value(0)).current;
  const [contentHeight, setContentHeight] = useState(0);

  const isVisible = expandedComments.includes(item.id);
  const visibleCount = visibleRepliesCount[item.id] || 5;

  const replies =
    item?.reply_count > 0
      ? replyComments.find(rc => rc.comment_id === item.id)?.replies || []
      : [];

  useEffect(() => {
    Animated.timing(heightAnim, {
      toValue: isVisible ? contentHeight : 0,
      duration: 200,
      easing: Easing.ease,
      useNativeDriver: false
    }).start();
  }, [isVisible, contentHeight]);

  return (
    <Animated.View
      style={{
        opacity: heightAnim.interpolate({
          inputRange: [0, contentHeight],
          outputRange: [0, 1]
        }),
        height: heightAnim,
        overflow: 'hidden'
      }}
      className={`${isVisible && 'mt-3'}`}>
      <View
        className='absolute opacity-0 top-'
        style={{ rowGap: 15 }}
        onLayout={event => setContentHeight(event.nativeEvent.layout.height)}>
        {replies.slice(0, visibleCount).map((reply, index) => (
          <ReplyItem
            key={index}
            reply={reply}
            handleLikeReplyCommentsToggle={handleLikeReplyCommentsToggle}
            handleRedirectToProfileUser={handleRedirectToProfileUser}
          />
        ))}
      </View>
      <View style={{ rowGap: 15 }}>
        {replies.slice(0, visibleCount).map((reply, index) => (
          <ReplyItem
            key={index}
            reply={reply}
            handleLikeReplyCommentsToggle={handleLikeReplyCommentsToggle}
            handleRedirectToProfileUser={handleRedirectToProfileUser}
          />
        ))}
      </View>
    </Animated.View>
  );
}

export default AnimatedReplies;
