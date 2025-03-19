import { Text, TouchableOpacity, View } from 'react-native';
import FastImage from 'react-native-fast-image';

import IconButton from 'components/icon-button';
import ReplyCommentTagText from 'components/ReplyCommentTagText';
import UserAvatar from 'components/avatar/user';
import PopupButtons from 'components/popup-buttons';
import { MenuSheetButtonProps } from 'components/menu-sheet-button';

import { timeAgo } from 'lib/utils/date';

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

interface ReplyItemProps {
  reply: ReplyCommentItemData;
  handleLikeReplyCommentsToggle: (value: number, is_liked: boolean) => void;
  handleRedirectToProfileUser: (value: string) => void;
  handleOnLongPress: (value: CommentsItemData, commentId?: number) => void;
  handleOnPress: () => void;
  activeCommentMenu: CommentsItemData | null;
  handleEdit: () => void;
  setIsVisibleNotice: (value: boolean) => void;
  setReplyComments: (value: ReplyCommentsData[]) => void;
  commentId: number;
}

function ReplyItem({
  reply,
  handleLikeReplyCommentsToggle,
  handleRedirectToProfileUser,
  handleOnLongPress,
  handleOnPress,
  activeCommentMenu,
  handleEdit,
  setIsVisibleNotice,
  commentId
}: ReplyItemProps) {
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

  const myCommentsBtns: MenuSheetButtonProps[] = [
    {
      icon: <EditIcon color='#717171' />,
      text: 'Edit',
      onPress: () => handleEdit()
    },
    {
      icon: <TrashIcon color='#717171' />,
      text: 'Delete',
      onPress: () => setIsVisibleNotice(true)
    }
  ];

  const otherCommentsBtns: MenuSheetButtonProps[] = [
    {
      icon: <FlagIcon color='#717171' />,
      text: 'Report'
    },
    {
      icon: <BlockIcon color='#717171' />,
      text: 'Block',
      onPress: () => setIsVisibleNotice(true)
    }
  ];

  return (
    <TouchableOpacity
      className={`relative pl-5 flex-row items-start justify-between w-full pr-[12px] rounded-2xl py-3 ${
        activeCommentMenu?.id === reply.comment_id && 'bg-gray-2'
      }`}
      activeOpacity={1}
      onLongPress={customHandleOnLongPress}
      onPress={handleOnPress}>
      <View>
        <TouchableOpacity
          className='flex-row items-center'
          onPress={() => handleRedirectToProfileUser(reply.user_id)}>
          <UserAvatar
            category={'GRAY'}
            className='w-8 h-8'
            source={{ uri: reply?.user_photo }}
          />
          <View className='ml-5'>
            <Text className='font-sans text-[12px] font-semibold text-lm-primary'>
              {reply?.nickname}
            </Text>
            <Text className='font-sans text-[11px] font-normal text-gray-5 mt-[2px]'>
              {timeAgo(reply.created_at)}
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
              />
            )}
          </View>
        )}
      </View>
      <View className='flex-col'>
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
      </View>
      <PopupButtons
        isOpen={activeCommentMenu?.id === reply.comment_id}
        st='top-[15px] right-[110px] w-[122px] h-auto'
        data={reply?.is_my_comment ? myCommentsBtns : otherCommentsBtns}
        styles={{ rowGap: 8 }}
      />
    </TouchableOpacity>
  );
}

export default ReplyItem;
