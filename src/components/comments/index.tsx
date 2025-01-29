import { BottomSheetModal } from '@gorhom/bottom-sheet';
import ActionSheet from 'components/bottom-sheets/action-sheet';
import IconButton from 'components/icon-button';
import { LegacyRef, useCallback, useEffect, useRef, useState } from 'react';
import {
  View,
  Dimensions,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Text,
  FlatList,
  TouchableWithoutFeedback,
  Animated,
  Easing,
} from 'react-native';
import UserAvatar from 'components/avatar/user';
import TextSecondary from 'components/typography/text-secondary';
import PopupButtons, { PopupButtonsData } from 'components/popup-buttons';
import NoticeModal from 'components/NoticeModal';

import TelegramIcon from 'assets/svgs/telegram.svg';
import MicrophoneIcon from 'assets/svgs/microphone.svg';
import ClipIcon from 'assets/svgs/clip.svg';
import SmileIcon from 'assets/svgs/smile.svg';
import HeartFullIcon from 'assets/svgs/heartFull.svg';
import ReplyIcon from 'assets/svgs/reply.svg';
import ArrowDownIcon from 'assets/svgs/arrow-down.svg';
import CloseIcon from 'assets/svgs/lightClosePlus.svg';
import EditIcon from 'assets/svgs/edit.svg';
import TrashIcon from 'assets/svgs/trash.svg';
import FlagIcon from 'assets/svgs/flag.svg';
import BlockIcon from 'assets/svgs/block.svg';
import { timeAgo } from 'lib/utils/timeAgo';

interface CommentsData {
  sheetRef: LegacyRef<BottomSheetModal>;
  handleClose: () => void;
}

interface CommentsItemData {
  total_comments: number;
  comments: {
    id: number;
    created_at: string;
    comment_text: string;
    reply_count: number;
    user_id: string;
    likes_count: number;
    user_photo: null | string;
    replies?: {
      id: number;
      created_at: string;
      comment_text: string;
      user_id: string;
      likes_count: number;
      user_photo: null | string;
    }[];
  }[];
}

function Comments({ sheetRef, handleClose }: CommentsData) {
  const screenHeight = Dimensions.get('window').height;
  const sheetHeight = screenHeight * 0.85;
  const [activeReplyUser, setActiveReplyUser] = useState<{
    id: string;
    name: string;
  } | null>(null);
  const [valueComment, setValueComment] = useState<string>('');
  const [activeCommentMenu, setActiveCommentMenu] = useState<number | null>(
    null,
  );
  const [isVisibleNotice, setIsVisibleNotice] = useState(false);
  const isYou = false;
  const [expandedComments, setExpandedComments] = useState<number[]>([]);
  const [visibleRepliesCount, setVisibleRepliesCount] = useState<{
    [key: number]: number;
  }>({});

  const tempComments: CommentsItemData = {
    total_comments: 5,
    comments: [
      {
        id: 1,
        user_id: 'user123',
        user_photo:
          'https://www.sanfrancisco.net/f/estados-unidos/san-francisco/guia/golden-gate.jpg',
        comment_text:
          'This is a great post! This is a great post! This is a great post! This is a great post! This is a great post! This is a great post! This is a great post! This is a great post! This is a great post! This is a great post! This is a great post! This is a great post! This is a great post! This is a great post! This is a great post! This is a great post! This is a great post! This is a great post! This is a great post! This is a great post! This is a great post! This is a great post! This is a great post! ',
        created_at: '2025-01-28T12:34:56Z',
        likes_count: 10,
        reply_count: 6,
        replies: [
          {
            id: 11,
            user_id: 'user456',
            user_photo: null,
            comment_text: 'I agree!',
            created_at: '2025-01-28T12:40:00Z',
            likes_count: 2,
          },
          {
            id: 12,
            user_id: 'user789',
            user_photo:
              'https://www.sanfrancisco.net/f/estados-unidos/san-francisco/guia/golden-gate.jpg',
            comment_text:
              'Nice! Nice! Nice! Nice! Nice! Nice! Nice! Nice! Nice! Nice! Nice! Nice! Nice! Nice! Nice! Nice! Nice! Nice! Nice! Nice! Nice! Nice! Nice! Nice! Nice! Nice! Nice! Nice! Nice! Nice! Nice! Nice! Nice! Nice! Nice! ',
            created_at: '2025-01-28T12:45:00Z',
            likes_count: 1,
          },
          {
            id: 13,
            user_id: 'user456',
            user_photo: null,
            comment_text: 'I agree!',
            created_at: '2025-01-28T12:40:00Z',
            likes_count: 2,
          },
          {
            id: 14,
            user_id: 'user789',
            user_photo:
              'https://www.sanfrancisco.net/f/estados-unidos/san-francisco/guia/golden-gate.jpg',
            comment_text: 'Nice!',
            created_at: '2025-01-28T12:45:00Z',
            likes_count: 1,
          },
          {
            id: 15,
            user_id: 'user456',
            user_photo: null,
            comment_text: 'I agree!',
            created_at: '2025-01-28T12:40:00Z',
            likes_count: 2,
          },
          {
            id: 16,
            user_id: 'user789',
            user_photo:
              'https://www.sanfrancisco.net/f/estados-unidos/san-francisco/guia/golden-gate.jpg',
            comment_text: 'Nice!',
            created_at: '2025-01-28T12:45:00Z',
            likes_count: 1,
          },
        ],
      },
      {
        id: 2,
        user_id: 'user123',
        user_photo:
          'https://www.sanfrancisco.net/f/estados-unidos/san-francisco/guia/golden-gate.jpg',
        comment_text: 'This is a great post!',
        created_at: '2025-01-28T12:34:56Z',
        likes_count: 10,
        reply_count: 2,
        replies: [
          {
            id: 11,
            user_id: 'user456',
            user_photo: null,
            comment_text: 'I agree!',
            created_at: '2025-01-28T12:40:00Z',
            likes_count: 2,
          },
          {
            id: 12,
            user_id: 'user789',
            user_photo:
              'https://www.sanfrancisco.net/f/estados-unidos/san-francisco/guia/golden-gate.jpg',
            comment_text: 'Nice!',
            created_at: '2025-01-28T12:45:00Z',
            likes_count: 1,
          },
        ],
      },
      {
        id: 3,
        user_id: 'user123',
        user_photo:
          'https://www.sanfrancisco.net/f/estados-unidos/san-francisco/guia/golden-gate.jpg',
        comment_text: 'This is a great post!',
        created_at: '2025-01-28T12:34:56Z',
        likes_count: 10,
        reply_count: 0,
      },
    ],
  };

  const handleReply = (id: string, name: string) => {
    setActiveReplyUser({
      id,
      name,
    });
  };

  const commentsBtns: PopupButtonsData[] = isYou
    ? [
        {
          icon: <EditIcon color="#717171" />,
          text: 'Edit',
          handleClick: () => {},
        },
        {
          icon: <TrashIcon color="#717171" />,
          text: 'Delete',
          handleClick: () => setIsVisibleNotice(true),
        },
      ]
    : [
        {
          icon: <FlagIcon color="#717171" />,
          text: 'Report',
          handleClick: () => {},
        },
        {
          icon: <BlockIcon color="#717171" />,
          text: 'Block',
          handleClick: () => setIsVisibleNotice(true),
        },
      ];

  const toggleExpandComment = (commentId: number) => {
    setExpandedComments(prev =>
      prev.includes(commentId)
        ? prev.filter(id => id !== commentId)
        : [...prev, commentId],
    );
  };

  const handleLoadMoreReplies = (commentId: number) => {
    setVisibleRepliesCount(prev => ({
      ...prev,
      [commentId]: (prev[commentId] || 5) + 5,
    }));
  };

  return (
    <ActionSheet
      ref={sheetRef}
      height={sheetHeight}
      isLine
      bg="rgba(36, 36, 57, 1)">
      <Text className="font-sans text-lg font-normal text-lm-primary mt-1">
        {tempComments?.total_comments} Comments
      </Text>
      <FlatList
        className="mt-8 mx-[-8px]"
        data={tempComments.comments}
        showsVerticalScrollIndicator={false}
        keyExtractor={(item, index) => index.toString()}
        ListEmptyComponent={
          <TextSecondary className="text-center">
            No results found
          </TextSecondary>
        }
        renderItem={({ item }) => {
          const visibleCount = visibleRepliesCount[item.id] || 5;

          return (
            <View
              className={`rounded-2xl px-2 ${
                activeCommentMenu === item.id && 'bg-gray-2'
              }`}>
              <TouchableOpacity
                className="flex-row justify-between items-start relative"
                activeOpacity={1}
                onLongPress={() => setActiveCommentMenu(item?.id)}
                onPress={() => setActiveCommentMenu(null)}>
                <View className={`py-4`}>
                  <View>
                    <View className="flex-row items-center">
                      <UserAvatar
                        category={'GRAY'}
                        className="w-11 h-11"
                        source={{ uri: item?.user_photo as string }}
                      />
                      <View className="ml-3">
                        <Text className="font-sans text-[12px] font-semibold text-lm-primary">
                          Ralph Edwards
                        </Text>
                        <Text className="font-sans text-[11px] font-normal text-gray-5 mt-[2px]">
                          {timeAgo(item.created_at)}
                        </Text>
                      </View>
                    </View>
                    <Text
                      className={`font-sans text-[14px] font-normal text-gray-5 whitespace-normal mt-3 max-w-[350px]`}>
                      {item.comment_text}
                    </Text>
                  </View>
                  <AnimatedReplies
                    replies={item.replies || []}
                    isVisible={expandedComments.includes(item.id)}
                    visibleCount={visibleRepliesCount[item.id] || 5}
                  />
                  <View className="mt-3 flex-row items-center">
                    {expandedComments.includes(item.id) ? (
                      <View className="flex-row items-center">
                        {item.replies && item.replies.length > visibleCount && (
                          <TouchableOpacity
                            className="flex-row items-center mr-4"
                            onPress={() => handleLoadMoreReplies(item.id)}>
                            <Text className="text-gray-16 font-sans text-[11px] font-normal mr-1">
                              View other {item.reply_count - visibleCount}{' '}
                              replies
                            </Text>
                            <ArrowDownIcon
                              width={14}
                              height={14}
                              color="#717171"
                            />
                          </TouchableOpacity>
                        )}
                        <TouchableOpacity
                          className="flex-row items-center mr-4"
                          onPress={() => {
                            toggleExpandComment(item.id);
                          }}>
                          <Text className="text-gray-16 font-sans text-[11px] font-normal mr-1">
                            Hide replies
                          </Text>
                          <ArrowDownIcon
                            width={14}
                            height={14}
                            color="#717171"
                          />
                        </TouchableOpacity>
                      </View>
                    ) : (
                      <View>
                        {item.reply_count !== 0 && (
                          <TouchableOpacity
                            className="flex-row items-center mr-4"
                            onPress={() => {
                              toggleExpandComment(item.id);
                              setVisibleRepliesCount(prev => ({
                                ...prev,
                                [item.id]: 5,
                              }));
                            }}>
                            <Text className="text-gray-16 font-sans text-[11px] font-normal mr-1">
                              See replies ({item.reply_count})
                            </Text>
                            <ArrowDownIcon
                              width={14}
                              height={14}
                              color="#717171"
                            />
                          </TouchableOpacity>
                        )}
                      </View>
                    )}
                    <TouchableOpacity
                      className="flex-row items-center"
                      onPress={() =>
                        handleReply(item.user_id, 'Relph Edwards')
                      }>
                      <ReplyIcon />
                      <Text className="text-gray-16 font-sans text-[11px] font-normal ml-1">
                        Reply
                      </Text>
                    </TouchableOpacity>
                  </View>
                </View>
                <View className="flex-col mt-6 absolute top-0 right-1">
                  <IconButton>
                    <HeartFullIcon />
                  </IconButton>
                  <Text className="font-sans text-[14px] font-medium text-lm-primary mt-1">
                    16
                  </Text>
                </View>
                <PopupButtons
                  isOpen={activeCommentMenu === item.id}
                  st={`top-[60px] right-[110px] w-[122px] h-auto z-10`}
                  data={commentsBtns}
                  styles={{ rowGap: 8 }}
                />
              </TouchableOpacity>
            </View>
          );
        }}
      />
      {activeReplyUser && (
        <View className="h-[34px] bg-blue-8 w-full rounded-lg flex-row items-center justify-between px-3 mb-1">
          <Text className="font-inter text-[14px] font-normal text-gray-5">
            Reply to {activeReplyUser?.name}
          </Text>
          <IconButton onPress={() => setActiveReplyUser(null)}>
            <CloseIcon width={16} height={16} />
          </IconButton>
        </View>
      )}
      <View
        className={`flex-row items-center justify-between bg-primary-bg h-[48px] border border-gray-2 px-5 mb-[35px] rounded-lg`}>
        <View className="flex-row items-center">
          <IconButton>
            <SmileIcon />
          </IconButton>
          <TextInput
            value={valueComment}
            onChangeText={value => setValueComment(value)}
            placeholder="Type comment ..."
            className="font-inter text-sm font-normal w-[200px] text-lm-primary ml-4 mb-1"
            placeholderTextColor="background: rgba(255, 255, 255, 0.3)"
          />
        </View>
        {valueComment ? (
          <IconButton>
            <TelegramIcon />
          </IconButton>
        ) : (
          <View className="flex-row items-center">
            <IconButton>
              <ClipIcon />
            </IconButton>
            <IconButton className="ml-4">
              <MicrophoneIcon />
            </IconButton>
          </View>
        )}
      </View>
      <NoticeModal
        isOpen={isVisibleNotice}
        setIsOpen={setIsVisibleNotice}
        title="Are you sure you want to delete your comment?"
        btnText="Delete comment"
        handleBtnClick={() => {}}
        type="bad"
      />
    </ActionSheet>
  );
}

const AnimatedReplies = ({
  replies,
  isVisible,
  visibleCount,
}: {
  replies: any;
  isVisible: boolean;
  visibleCount: number;
}) => {
  const heightAnim = useRef(new Animated.Value(0)).current;
  const [contentHeight, setContentHeight] = useState(0);

  useEffect(() => {
    Animated.timing(heightAnim, {
      toValue: isVisible ? contentHeight : 0,
      duration: 200,
      easing: Easing.ease,
      useNativeDriver: false,
    }).start();
  }, [isVisible, contentHeight]);

  return (
    <Animated.View
      style={{
        opacity: heightAnim.interpolate({
          inputRange: [0, contentHeight],
          outputRange: [0, 1],
        }),
        height: heightAnim,
        overflow: 'hidden',
      }}
      className={`${isVisible && 'mt-3'}`}>
      <View
        className="absolute opacity-0 top-0"
        style={{ rowGap: 15 }}
        onLayout={event => setContentHeight(event.nativeEvent.layout.height)}>
        {replies.slice(0, visibleCount).map((reply: any, index: any) => (
          <View
            key={index}
            className="ml-5 flex-row items-start justify-between">
            <View>
              <View className="flex-row items-center">
                <UserAvatar
                  category={'GRAY'}
                  className="w-8 h-8"
                  source={{ uri: reply?.user_photo as string }}
                />
                <View className="ml-5">
                  <Text className="font-sans text-[12px] font-semibold text-lm-primary">
                    {reply.user_id}
                  </Text>
                  <Text className="font-sans text-[11px] font-normal text-gray-5 mt-[2px]">
                    {timeAgo(reply.created_at)}
                  </Text>
                </View>
              </View>
              <Text className="font-sans text-[14px] font-normal text-gray-5 whitespace-normal mt-3">
                {reply.comment_text}
              </Text>
            </View>
            <View className="flex-col">
              <IconButton>
                <HeartFullIcon />
              </IconButton>
              <Text className="font-sans text-[14px] font-medium text-lm-primary mt-1">
                16
              </Text>
            </View>
          </View>
        ))}
      </View>
      <View style={{ rowGap: 15 }}>
        {replies.slice(0, visibleCount).map((reply: any, index: any) => (
          <View
            key={index}
            className="ml-5 flex-row items-start justify-between">
            <View>
              <View className="flex-row items-center">
                <UserAvatar
                  category={'GRAY'}
                  className="w-8 h-8"
                  source={{ uri: reply?.user_photo as string }}
                />
                <View className="ml-5">
                  <Text className="font-sans text-[12px] font-semibold text-lm-primary">
                    {reply.user_id}
                  </Text>
                  <Text className="font-sans text-[11px] font-normal text-gray-5 mt-[2px]">
                    {timeAgo(reply.created_at)}
                  </Text>
                </View>
              </View>
              <Text className="font-sans text-[14px] font-normal text-gray-5 whitespace-normal mt-3">
                {reply.comment_text}
              </Text>
            </View>
            <View className="flex-col">
              <IconButton>
                <HeartFullIcon />
              </IconButton>
              <Text className="font-sans text-[14px] font-medium text-lm-primary mt-1">
                16
              </Text>
            </View>
          </View>
        ))}
      </View>
    </Animated.View>
  );
};

export default Comments;
