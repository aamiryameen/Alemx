import { useNavigation } from '@react-navigation/native';
import { CommentsItemData } from 'components/comments';
import { Text, TouchableOpacity } from 'react-native';

interface CommentTagText {
  item: CommentsItemData;
  handleRedirectToProfileUser: (value: string) => void;
}

function CommentTagText({ item, handleRedirectToProfileUser }: CommentTagText) {
  const navigation = useNavigation();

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
    <Text className='font-sans text-[14px] font-normal text-gray-5 whitespace-normal mt-3'>
      {renderTextWithMentions(item.comment_text, item.mentions)}
    </Text>
  );
}

export default CommentTagText;
