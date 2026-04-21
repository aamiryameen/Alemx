import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, View } from 'react-native';

import type { CommentsItemData, ReplyCommentsData } from 'components/comments';
import type { MenuSheetButtonProps } from 'components/menu-sheet-button';
import ReplyReelsItem from './reply-item';

interface AnimatedReelsRepliesProps {
  item: any;
  visibleRepliesCount: any;
  expandedComments: any;
  replyComments: ReplyCommentsData[];
  setReplyComments: (value: ReplyCommentsData[]) => void;
  handleLikeReplyCommentsToggle: (value: number, is_liked: boolean) => void;
  handleRedirectToProfileUser: (value: string) => void;
  handleOnLongPress: (value: CommentsItemData, commentId?: number) => void;
  handleOnPress: () => void;
  activeCommentMenu: CommentsItemData | null;
  myCommentsBtns: MenuSheetButtonProps[];
  otherCommentsBtns: MenuSheetButtonProps[];
}

function AnimatedReelsReplies({
  item,
  expandedComments,
  visibleRepliesCount,
  replyComments,
  setReplyComments,
  handleLikeReplyCommentsToggle,
  handleRedirectToProfileUser,
  handleOnLongPress,
  handleOnPress,
  activeCommentMenu,
  myCommentsBtns,
  otherCommentsBtns
}: AnimatedReelsRepliesProps) {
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
      duration: 0,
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
        overflow: activeCommentMenu ? 'visible' : 'hidden'
      }}
      className={`${isVisible && 'mt-2'} z-20`}>
      <View
        className='absolute opacity-0'
        style={{ rowGap: 15 }}
        onLayout={event => setContentHeight(event.nativeEvent.layout.height)}>
        {replies.slice(0, visibleCount).map((reply, index) => (
          <ReplyReelsItem
            key={index}
            reply={reply}
            toUserReply={item.nickname}
            handleLikeReplyCommentsToggle={handleLikeReplyCommentsToggle}
            handleRedirectToProfileUser={handleRedirectToProfileUser}
            handleOnLongPress={handleOnLongPress}
            handleOnPress={handleOnPress}
            activeCommentMenu={activeCommentMenu}
            setReplyComments={setReplyComments}
            commentId={item.id}
            myCommentsBtns={myCommentsBtns}
            otherCommentsBtns={otherCommentsBtns}
          />
        ))}
      </View>
      <View style={{ rowGap: 5 }}>
        {replies.slice(0, visibleCount).map((reply, index) => (
          <ReplyReelsItem
            key={index}
            toUserReply={item.nickname}
            reply={reply}
            handleLikeReplyCommentsToggle={handleLikeReplyCommentsToggle}
            handleRedirectToProfileUser={handleRedirectToProfileUser}
            handleOnLongPress={handleOnLongPress}
            handleOnPress={handleOnPress}
            activeCommentMenu={activeCommentMenu}
            setReplyComments={setReplyComments}
            commentId={item.id}
            myCommentsBtns={myCommentsBtns}
            otherCommentsBtns={otherCommentsBtns}
          />
        ))}
      </View>
    </Animated.View>
  );
}

export default AnimatedReelsReplies;
