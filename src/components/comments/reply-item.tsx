import { Text, View } from 'react-native';
import FastImage from 'react-native-fast-image';
import { ReplyCommentItemData } from '.';
import IconButton from 'components/icon-button';
import ReplyCommentTagText from 'components/ReplyCommentTagText';
import UserAvatar from 'components/avatar/user';

import { timeAgo } from 'lib/utils/date';

import HeartIcon from 'assets/svgs/heart.svg';
import HeartFullIcon from 'assets/svgs/heartFull.svg';

interface ReplyItemProps {
  reply: ReplyCommentItemData;
  handleLikeReplyCommentsToggle: (value: number, is_liked: boolean) => void;
  handleRedirectToProfileUser: (value: string) => void;
}

const ReplyItem = ({
  reply,
  handleLikeReplyCommentsToggle,
  handleRedirectToProfileUser
}: ReplyItemProps) => (
  <View className='ml-5 flex-row items-start justify-between w-full pr-[43px]'>
    <View>
      <View className='flex-row items-center'>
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
      </View>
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
        <View>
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
  </View>
);

export default ReplyItem;
