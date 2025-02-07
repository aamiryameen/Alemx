import { ReplyCommentItemData } from 'components/comments';
import { Text, TouchableOpacity } from 'react-native';

interface ReplyCommentTagTextData {
  item: ReplyCommentItemData;
  handleRedirectToProfileUser: (value: string) => void;
}

function ReplyCommentTagText({
  item,
  handleRedirectToProfileUser
}: ReplyCommentTagTextData) {
  const renderTextWithMentions = (
    text: string,
    mentions?: Record<
      string,
      {
        profile_id: string;
        nickname: string;
      }
    >
  ) => {
    if (!mentions) return <Text>{text}</Text>;

    const parts = text.split(/(\@\w+)/g);

    return (
      <Text>
        {parts.map((part, index) => {
          if (part.startsWith('@') && mentions[part]) {
            const mention = mentions[part];
            return (
              <TouchableOpacity
                key={index}
                onPress={() => handleRedirectToProfileUser(mention.profile_id)}
                className='mt-[-2.5px]'>
                <Text className='text-blue-4'>{part}</Text>
              </TouchableOpacity>
            );
          }
          return <Text key={index}>{part}</Text>;
        })}
      </Text>
    );
  };

  return (
    <Text className='font-sans text-[14px] font-normal text-gray-5 whitespace-normal mt-3 max-w-[350px]'>
      {renderTextWithMentions(item.reply_text, item.mentions)}
    </Text>
  );
}

export default ReplyCommentTagText;
