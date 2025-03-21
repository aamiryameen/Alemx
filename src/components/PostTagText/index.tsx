// import { Text, TouchableOpacity, View } from 'react-native';
// import { CommentsItemData } from 'components/comments';
// import { PostData } from 'types/services/posts';

// interface CommentTagText {
//   item: PostData;
//   handleRedirectToProfileUser: (value: string) => void;
// }

// function PostTagText({ item, handleRedirectToProfileUser }: CommentTagText) {
//   const renderTextWithMentions = (
//     text: string,
//     mentions?: Record<
//       string,
//       {
//         profile_id: string;
//         nickname: string;
//       }
//     >
//   ) => {
//     if (!mentions) return <Text>{text}</Text>;

//     const parts = text.split(/(\@\w+)/g);

//     return (
//       <Text className='font-sans text-[14px] font-normal text-gray-5 whitespace-normal mt-3'>
//         {parts.map((part, index) => {
//           if (part.startsWith('@') && mentions[part]) {
//             const mention = mentions[part];
//             return (
//               <TouchableOpacity
//                 key={index}
//                 onPress={() => handleRedirectToProfileUser(mention.profile_id)}
//                 className='mt-[-2.5px]'>
//                 <Text className='text-blue-4'>{part}</Text>
//               </TouchableOpacity>
//             );
//           }
//           return <Text key={index}>{part}</Text>;
//         })}
//       </Text>
//     );
//   };

//   return renderTextWithMentions(item.caption, item.mentioned_users);
// }

// export default PostTagText;

import { Text, TouchableOpacity } from 'react-native';
import { PostData } from 'types/services/posts';
import { useState } from 'react';
import { IS_ANDROID } from 'lib/constants/platform';

interface CommentTagText {
  item: PostData;
  handleRedirectToProfileUser: (value: string) => void;
}

function PostTagText({ item, handleRedirectToProfileUser }: CommentTagText) {
  const [isExpanded, setIsExpanded] = useState(false);
  const quantity = 80;

  const truncatedText =
    item?.caption?.length > quantity
      ? item?.caption.substring(0, quantity) + '...'
      : item?.caption;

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
    <TouchableOpacity
      onPress={() => setIsExpanded(!isExpanded)}
      disabled={item.caption.length <= quantity}
      className={`mt-5 px-3 ${item.caption && (IS_ANDROID ? 'mb-3' : 'mb-5')}`}>
      <Text className='items-center font-inter text-sm font-normal text-txt-dm-primary'>
        {isExpanded || item.caption.length <= quantity
          ? renderTextWithMentions(item.caption, item.mentioned_users)
          : renderTextWithMentions(truncatedText, item.mentioned_users)}
        {item.caption.length > quantity && (
          <Text className='items-center font-inter text-sm font-normal text-blue-4 whitespace-nowrap'>
            {isExpanded ? ' Hide Text' : ' Read More'}
          </Text>
        )}
      </Text>
    </TouchableOpacity>
  );
}

export default PostTagText;
