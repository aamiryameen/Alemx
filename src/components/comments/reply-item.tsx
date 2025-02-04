import UserAvatar from 'components/avatar/user';
import { timeAgo } from 'lib/utils/date';
import { Text, View } from 'react-native';
import { ReplyCommentItemData } from '.';
import IconButton from 'components/icon-button';
import HeartIcon from 'assets/svgs/heart.svg';
import HeartFullIcon from 'assets/svgs/heartFull.svg';

const ReplyItem = ({
  reply,
  handleLikeReplyCommentsToggle,
}: {
  reply: ReplyCommentItemData;
  handleLikeReplyCommentsToggle: (value: number) => void;
}) => (
  <View className="ml-5 flex-row items-start justify-between w-full pr-[43px]">
    <View>
      <View className="flex-row items-center">
        <UserAvatar
          category={'GRAY'}
          className="w-8 h-8"
          source={{ uri: reply?.user_photo }}
        />
        <View className="ml-5">
          <Text className="font-sans text-[12px] font-semibold text-lm-primary">
            {reply?.nickname}
          </Text>
          <Text className="font-sans text-[11px] font-normal text-gray-5 mt-[2px]">
            {timeAgo(reply.created_at)}
          </Text>
        </View>
      </View>
      <Text className="font-sans text-[14px] font-normal text-gray-5 whitespace-normal mt-3">
        {reply.reply_text}
      </Text>
    </View>
    <View className="flex-col">
      {reply?.is_liked ? (
        <IconButton onPress={() => handleLikeReplyCommentsToggle(reply?.id)}>
          <HeartFullIcon />
        </IconButton>
      ) : (
        <IconButton onPress={() => handleLikeReplyCommentsToggle(reply?.id)}>
          <HeartIcon />
        </IconButton>
      )}
      <Text className="font-sans text-[14px] font-medium text-lm-primary mt-1 text-center">
        {reply.likes_count}
      </Text>
    </View>
  </View>
);

export default ReplyItem;
