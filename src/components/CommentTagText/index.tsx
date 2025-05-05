import { Text, TouchableOpacity, View } from 'react-native';
import { CommentsItemData } from 'components/comments';

interface CommentTagText {
  item: CommentsItemData;
  handleRedirectToProfileUser: (value: string) => void;
  isReels?: boolean;
}

function CommentTagText({
  item,
  handleRedirectToProfileUser,
  isReels = false
}: CommentTagText) {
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
      <Text
        className={`font-sans text-[14px] font-normal ${
          isReels ? 'text-lm-primary' : 'text-gray-5'
        } whitespace-normal mt-3`}>
        {parts.map((part, index) => {
          if (part.startsWith('@') && mentions[part]) {
            const mention = mentions[part];
            return (
              <TouchableOpacity
                key={index}
                onPress={() => handleRedirectToProfileUser(mention.profile_id)}
                className='mt-[-3px]'>
                <Text className={`${isReels ? 'text-red-9' : 'text-blue-4'}`}>
                  {part}
                </Text>
              </TouchableOpacity>
            );
          }
          return <Text key={index}>{part}</Text>;
        })}
      </Text>
    );
  };

  return renderTextWithMentions(item.comment_text, item.mentions);
}

export default CommentTagText;
