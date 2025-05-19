import { useState } from 'react';
import { Text, TouchableOpacity } from 'react-native';
import useUser from 'store/user';
import { useNavigation } from '@react-navigation/native';

interface CommentTagText {
  customHandle: () => void;
  caption: string;
  mentioned_users?: Record<
    string,
    {
      profile_id: string;
      nickname: string;
    }
  >;
}

function ReelsTagText({
  caption,
  mentioned_users,
  customHandle
}: CommentTagText) {
  const [isExpanded, setIsExpanded] = useState(false);
  const quantity = 30;
  const ownerUser = useUser(state => state.user);
  const navigation = useNavigation();

  const truncatedText =
    caption?.length > quantity
      ? caption.substring(0, quantity) + '...'
      : caption;

  const renderTextWithMentions = (
    text: string,
    mentions?: Record<string, { profile_id: string; nickname: string }>
  ) => {
    if (!mentions) return <Text>{text}</Text>;

    const parts = text.split(/(\@\w+)/g);

    return (
      <Text className='font-sans text-[14px] font-normal text-lm-primary whitespace-normal mt-3'>
        {parts.map((part, index) => {
          if (part.startsWith('@') && mentions[part]) {
            const mention = mentions[part];
            return (
              <TouchableOpacity
                key={index}
                onPress={() => {
                  handleRedirectToProfileUser(mention.profile_id);
                  customHandle();
                }}
                className='mt-[-1px]'>
                <Text className='text-red-7'>{part}</Text>
              </TouchableOpacity>
            );
          }
          return <Text key={index}>{part}</Text>;
        })}
      </Text>
    );
  };

  function handleRedirectToProfileUser(user_id: string) {
    if (ownerUser?.user_id === user_id) {
      navigation.navigate('MyProfile', {
        screen: 'Profile',
        params: { sentContactEmail: false }
      });
    } else {
      navigation.navigate('PublicProfile', {
        screen: 'Profile',
        params: {
          id: user_id
        }
      });
    }
  }

  return (
    <TouchableOpacity
      onPress={() => {
        setIsExpanded(!isExpanded);
        customHandle();
      }}
      disabled={!caption || caption.length <= quantity}
      className='mt-[10px] max-w-[80%]'>
      <Text className='items-center font-inter text-sm font-normal text-txt-dm-primary'>
        {isExpanded || !caption || caption.length <= quantity
          ? renderTextWithMentions(caption ?? '', mentioned_users)
          : renderTextWithMentions(truncatedText, mentioned_users)}
        {caption && caption.length > quantity && (
          <Text className='items-center font-inter text-sm font-normal text-red-7 whitespace-nowrap'>
            {isExpanded ? ' Hide' : ' More'}
          </Text>
        )}
      </Text>
    </TouchableOpacity>
  );
}

export default ReelsTagText;
