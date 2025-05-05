import { Text, TouchableOpacity, View } from 'react-native';
import FastImage from 'react-native-fast-image';

import IconButton from 'components/icon-button';
import ReplyCommentTagText from 'components/ReplyCommentTagText';
import UserAvatar from 'components/avatar/user';
import PopupButtons from 'components/popup-buttons';
import { MenuSheetButtonProps } from 'components/menu-sheet-button';

import { formatDateReelsComments, timeAgo } from 'lib/utils/date';

import type {
  CommentsItemData,
  ReplyCommentItemData,
  ReplyCommentsData
} from 'components/comments';

import HeartIcon from 'assets/svgs/heart.svg';
import HeartFullIcon from 'assets/svgs/heartFull.svg';
import EditIcon from 'assets/svgs/edit.svg';
import TrashIcon from 'assets/svgs/trash.svg';
import FlagIcon from 'assets/svgs/flag.svg';
import BlockIcon from 'assets/svgs/block.svg';

interface ReplyReelsItemProps {
  reply: ReplyCommentItemData;
  handleLikeReplyCommentsToggle: (value: number, is_liked: boolean) => void;
  handleRedirectToProfileUser: (value: string) => void;
  handleOnLongPress: (value: CommentsItemData, commentId?: number) => void;
  handleOnPress: () => void;
  activeCommentMenu: CommentsItemData | null;
  setReplyComments: (value: ReplyCommentsData[]) => void;
  commentId: number;
  myCommentsBtns: MenuSheetButtonProps[];
  otherCommentsBtns: MenuSheetButtonProps[];
  toUserReply: string;
}

function ReplyReelsItem({
  reply,
  handleLikeReplyCommentsToggle,
  handleRedirectToProfileUser,
  handleOnLongPress,
  handleOnPress,
  activeCommentMenu,
  commentId,
  myCommentsBtns,
  otherCommentsBtns,
  toUserReply
}: ReplyReelsItemProps) {
  function customHandleOnLongPress() {
    if (reply) {
      const data = {
        id: reply?.comment_id,
        created_at: reply?.created_at,
        comment_text: reply?.reply_text,
        reply_count: 0,
        user_id: reply?.user_id,
        likes_count: 0,
        user_photo: reply?.user_photo,
        nickname: reply?.nickname,
        is_liked: reply?.is_liked,
        comment_id: reply?.comment_id,
        username: reply?.user_name,
        comment_media: reply?.reply_media,
        is_my_comment: reply?.is_my_comment,
        mentions: reply?.mentions
      };

      handleOnLongPress(data as CommentsItemData, commentId);
    }
  }

  return (
    <TouchableOpacity
      className={`relative pl-5 flex-row items-start w-full pr-[12px] rounded-2xl py-3 ${
        activeCommentMenu?.id === reply.comment_id && 'bg-gray-2'
      }`}
      activeOpacity={1}
      onLongPress={customHandleOnLongPress}
      onPress={handleOnPress}>
      <TouchableOpacity
        className='flex-row items-center'
        onPress={() => handleRedirectToProfileUser(reply.user_id)}>
        <UserAvatar
          category={'GRAY'}
          className='w-8 h-8'
          source={{ uri: reply?.user_photo }}
        />
      </TouchableOpacity>
      <View className='ml-4 flex-1'>
        <TouchableOpacity
          className='flex-row items-center'
          onPress={() => handleRedirectToProfileUser(reply.user_id)}>
          <View className='flex-row items-center'>
            <Text className='font-sans font-normal text-sm text-lm-primary'>
              {reply?.nickname}
            </Text>
            <Text className='font-sans font-normal text-[13px] text-gray-5 mt-[2px] ml-[6px]'>
              to {toUserReply}
            </Text>
          </View>
        </TouchableOpacity>
        {reply.reply_media && (
          <FastImage
            className='w-[140px] h-[115px] object-cover mt-3 rounded-2xl'
            source={{
              uri: reply.reply_media,
              priority: FastImage.priority.normal
            }}
            resizeMode={FastImage.resizeMode.cover}
          />
        )}
        {reply.reply_text && (
          <View className='max-w-[98%]'>
            {reply.reply_text.startsWith('stck/') ? (
              <FastImage
                className='w-[140px] h-[115px] object-cover mt-3 rounded-2xl'
                source={{
                  uri: reply.reply_text?.split('stck/')?.[1],
                  priority: FastImage.priority.normal
                }}
                resizeMode={FastImage.resizeMode.cover}
              />
            ) : (
              <ReplyCommentTagText
                item={reply}
                handleRedirectToProfileUser={handleRedirectToProfileUser}
                isReels
              />
            )}
          </View>
        )}
        <View className='flex-1 flex-row items-center justify-between mt-[7px] w-full min-h-[20px]'>
          <Text className='font-sans font-normal text-[13px] text-gray-5'>
            {formatDateReelsComments(reply?.created_at)}
          </Text>
          <View className='flex-row items-center'>
            {reply?.is_liked ? (
              <IconButton
                onPress={() =>
                  handleLikeReplyCommentsToggle(
                    reply?.comment_id,
                    reply?.is_liked
                  )
                }>
                <HeartFullIcon />
              </IconButton>
            ) : (
              <IconButton
                onPress={() =>
                  handleLikeReplyCommentsToggle(
                    reply?.comment_id,
                    reply?.is_liked
                  )
                }>
                <HeartIcon />
              </IconButton>
            )}
            <Text className='font-sans text-[13px] font-normal text-gray-16 ml-[6px]'>
              {reply.likes_count}
            </Text>
          </View>
        </View>
      </View>
      {/* <View className='flex-col'>
        {reply?.is_liked ? (
          <IconButton
            onPress={() =>
              handleLikeReplyCommentsToggle(reply?.comment_id, reply?.is_liked)
            }>
            <HeartFullIcon />
          </IconButton>
        ) : (
          <IconButton
            onPress={() =>
              handleLikeReplyCommentsToggle(reply?.comment_id, reply?.is_liked)
            }>
            <HeartIcon />
          </IconButton>
        )}
        <Text className='font-sans text-[14px] font-medium text-lm-primary mt-1 text-center'>
          {reply.likes_count}
        </Text>
      </View> */}
      <PopupButtons
        isOpen={activeCommentMenu?.id === reply.comment_id}
        st='top-[15px] right-[110px] w-[122px] h-auto'
        data={reply?.is_my_comment ? myCommentsBtns : otherCommentsBtns}
        styles={{ rowGap: 8 }}
      />
    </TouchableOpacity>
  );
}

export default ReplyReelsItem;
