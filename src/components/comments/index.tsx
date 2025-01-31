import { BottomSheetModal } from '@gorhom/bottom-sheet';
import ActionSheet from 'components/bottom-sheets/action-sheet';
import IconButton from 'components/icon-button';
import { LegacyRef, useCallback, useEffect, useRef, useState } from 'react';
import {
  View,
  Dimensions,
  TextInput,
  TouchableOpacity,
  Text,
  FlatList,
  Animated,
  Easing,
} from 'react-native';
import UserAvatar from 'components/avatar/user';
import TextSecondary from 'components/typography/text-secondary';
import PopupButtons, { PopupButtonsData } from 'components/popup-buttons';
import NoticeModal from 'components/NoticeModal';
import { timeAgo } from 'lib/utils/timeAgo';
import useRefetchPostComments from 'services/posts/get-comments';

import TelegramIcon from 'assets/svgs/telegram.svg';
import MicrophoneIcon from 'assets/svgs/microphone.svg';
import ClipIcon from 'assets/svgs/clip.svg';
import SmileIcon from 'assets/svgs/smile.svg';
import HeartFullIcon from 'assets/svgs/heartFull.svg';
import HeartIcon from 'assets/svgs/heart.svg';
import ReplyIcon from 'assets/svgs/reply.svg';
import ArrowDownIcon from 'assets/svgs/arrow-down.svg';
import CloseIcon from 'assets/svgs/lightClosePlus.svg';
import EditIcon from 'assets/svgs/edit.svg';
import TrashIcon from 'assets/svgs/trash.svg';
import FlagIcon from 'assets/svgs/flag.svg';
import BlockIcon from 'assets/svgs/block.svg';
import ArrowLineIcon from 'assets/svgs/arrow-line.svg';
import StarIcon from 'assets/svgs/star.svg';
import ShuffleIcon from 'assets/svgs/shuffle.svg';
import FilterIcon from 'assets/svgs/filter-type-2.svg';
import LoadingModal from 'components/modals/loading';
import { createPostComment } from 'services/posts/create-comment';
import { createReplyPostComment } from 'services/posts/create-reply-comment';
import { likePostComment } from 'services/posts/like-comment';
import {
  fetchReplyComments,
  refetchComments,
} from 'services/posts/get-reply-comments';
import { REPLY_COMMENTS_LIMIT } from 'lib/constants/pagination';
import client from 'lib/utils/client';
import { UserConfig } from 'services/user/config';

interface CommentsData {
  sheetRef: LegacyRef<BottomSheetModal>;
  postId: number;
  isSheetOpen: boolean;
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
  }[];
}

interface ReplyCommentItemData {
  user_id: string;
  user_photo: string;
  reply_text: string;
  created_at: string;
  likes_count: number;
}

interface ReplyCommentsData {
  comment_id: number;
  currentPage: number;
  replies: ReplyCommentItemData[];
}

function Comments({ sheetRef, postId, isSheetOpen }: CommentsData) {
  const screenHeight = Dimensions.get('window').height;
  const sheetHeight = screenHeight * 0.85;
  const [activeReplyUser, setActiveReplyUser] = useState<{
    id: number;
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
  const [isOpenFilterMenu, setIsOpenFilterMenu] = useState(false);
  const [sort, setSort] = useState<
    'newest' | 'oldest' | 'popularity' | 'hybrid'
  >('hybrid');
  const {
    data,
    fetchNextPage,
    hasNextPage,
    refetchPostComments,
    isLoading,
    isFetchingNextPage,
  } = useRefetchPostComments(postId, sort, isSheetOpen);
  const [comments, setComments] = useState<CommentsItemData | null>(null);
  const [replyComments, setReplyComments] = useState<ReplyCommentsData[]>([]);

  const loadMoreComments = useCallback(() => {
    if (hasNextPage && !isFetchingNextPage) {
      fetchNextPage();
    }
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  const handleReply = (id: number, name: string) => {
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

  const filtersBtns: PopupButtonsData[] = [
    {
      icon: (
        <ShuffleIcon
          color={sort === 'hybrid' ? '#9A2337' : '#717171'}
          width={14}
          height={14}
        />
      ),
      text: 'Mixed Sorting',
      handleClick: () => {
        setSort('hybrid');
        setIsOpenFilterMenu(false);
      },
    },
    {
      icon: (
        <ArrowLineIcon
          color={sort === 'newest' ? '#9A2337' : '#717171'}
          width={16}
          height={16}
        />
      ),
      text: 'Newest First',
      handleClick: () => {
        setSort('newest');
        setIsOpenFilterMenu(false);
      },
    },
    {
      icon: (
        <View className="rotate-180">
          <ArrowLineIcon
            color={sort === 'oldest' ? '#9A2337' : '#717171'}
            width={16}
            height={16}
          />
        </View>
      ),
      text: 'Oldest First',
      handleClick: () => {
        setSort('oldest');
        setIsOpenFilterMenu(false);
      },
    },
    {
      icon: (
        <View className="pb-[2px]">
          <StarIcon
            color={sort === 'popularity' ? '#9A2337' : '#717171'}
            width={16}
            height={16}
          />
        </View>
      ),
      text: 'Most Popular',
      handleClick: () => {
        setSort('popularity');
        setIsOpenFilterMenu(false);
      },
    },
  ];

  const toggleExpandComment = (commentId: number) => {
    setExpandedComments(prev =>
      prev.includes(commentId)
        ? prev.filter(id => id !== commentId)
        : [...prev, commentId],
    );
  };

  useEffect(() => {
    if (isSheetOpen) {
      refetchPostComments();
    }
  }, [sort]);

  useEffect(() => {
    if (data?.pages) {
      const commentsData = data.pages.flatMap(page =>
        page.comments.map(comment => ({
          id: comment.id,
          created_at: comment.created_at,
          comment_text: comment.comment_text,
          reply_count: comment.reply_count,
          user_id: comment.user_id,
          likes_count: comment.likes_count,
          user_photo: comment.user_photo || null,
        })),
      );

      const totalComments = data.pages.reduce(
        (total, page) => total + page.total_comments,
        0,
      );

      setComments({
        total_comments: totalComments,
        comments: commentsData,
      });
    }
  }, [data]);

  const handleCreateComment = async () => {
    try {
      if (valueComment) {
        const data = {
          post_id: postId,
          content: valueComment,
        };

        await createPostComment(data);
        refetchPostComments();
        setValueComment('');
      }
    } catch (e) {
      console.error('Error create comment: ' + e);
    }
  };

  const handleCreateReplyComment = async () => {
    try {
      if (valueComment && activeReplyUser) {
        const data = {
          post_id: postId,
          content: valueComment,
          comment_id: activeReplyUser?.id,
        };

        await createReplyPostComment(data);
        refetchPostComments();
        setValueComment('');
        setActiveReplyUser(null);
      }
    } catch (e) {
      console.error('Error create reply comment: ' + e);
    }
  };

  const handleLikeComment = async (id: number) => {
    try {
      if (id) {
        await likePostComment(id);
        refetchPostComments();
      }
    } catch (e) {
      console.error('Error like comment: ' + e);
    }
  };

  const handleFetchReplyComments = async (comment_id: number) => {
    try {
      const comment = replyComments.find(c => c.comment_id === comment_id);
      const page = comment ? comment.currentPage : 1;

      const newReplies = await fetchReplyComments(comment_id, page);

      if (newReplies.length > 0) {
        setReplyComments(prevComments => {
          const commentIndex = prevComments.findIndex(
            c => c.comment_id === comment_id,
          );

          if (commentIndex !== -1) {
            const updatedComments = [...prevComments];
            //@ts-ignore
            updatedComments[commentIndex] = {
              ...updatedComments[commentIndex],
              replies: [
                //@ts-ignore
                ...updatedComments[commentIndex].replies,
                ...newReplies,
              ],
              currentPage: page + 1,
            };
            return updatedComments;
          } else {
            return [
              ...prevComments,
              { comment_id, replies: newReplies, currentPage: 1 },
            ];
          }
        });
      }
    } catch (error) {
      console.error('Error fetching comments:', error);
    }
  };

  const handleLoadMoreReplies = async (comment_id: number) => {
    setVisibleRepliesCount(prev => ({
      ...prev,
      [comment_id]:
        (prev[comment_id] || REPLY_COMMENTS_LIMIT) + REPLY_COMMENTS_LIMIT,
    }));

    try {
      const comment = replyComments.find(c => c.comment_id === comment_id);

      if (!comment) {
        console.error(`Comment with ID ${comment_id} not found`);
        return;
      }

      const page = comment.currentPage;
      console.log(`Loading page ${page} for comment ${comment_id}`);

      const res = await client.get(
        `${UserConfig.replyComments}${comment_id}/`,
        {
          params: {
            page: page,
            limit: REPLY_COMMENTS_LIMIT,
          },
        },
      );

      const newReplies = res.data;

      if (Array.isArray(newReplies)) {
        console.log(
          `Loaded ${newReplies.length} replies for comment ${comment_id}`,
        );

        if (newReplies.length > 0) {
          setReplyComments(prevComments => {
            const commentIndex = prevComments.findIndex(
              c => c.comment_id === comment_id,
            );

            if (commentIndex !== -1) {
              const updatedComments = [...prevComments];
              //@ts-ignore
              updatedComments[commentIndex] = {
                ...updatedComments[commentIndex],
                replies: [
                  //@ts-ignore
                  ...updatedComments[commentIndex].replies,
                  ...newReplies,
                ],
                currentPage: page + 1,
              };
              return updatedComments;
            } else {
              return [
                ...prevComments,
                { comment_id, replies: newReplies, currentPage: 2 },
              ];
            }
          });
        } else {
          console.warn(`No new replies found for comment ${comment_id}.`);
        }
      } else {
        console.error(`Expected an array, but got:`, newReplies);
      }
    } catch (error) {
      console.error('Error loading more comments:', error);
    }
  };

  const handleCloseReplyComments = (comment_id: number) => {
    toggleExpandComment(comment_id);

    setReplyComments(prevComments =>
      prevComments.filter(comment => comment.comment_id !== comment_id),
    );
  };

  console.log('replyComments: ' + JSON.stringify(replyComments, null, 2));

  return (
    <ActionSheet
      ref={sheetRef}
      height={sheetHeight}
      isLine
      bg="rgba(36, 36, 57, 1)">
      {isLoading && <LoadingModal />}
      <TouchableOpacity
        className="flex-1"
        onPress={() => {
          setIsOpenFilterMenu(false);
          setActiveCommentMenu(null);
        }}
        activeOpacity={1}>
        <View className="flex-row items-center justify-between relative">
          <Text className="font-sans text-lg font-normal text-lm-primary mt-1">
            {comments?.total_comments} Comments
          </Text>
          <IconButton
            onPress={() => {
              setIsOpenFilterMenu(!isOpenFilterMenu);
              setActiveCommentMenu(null);
            }}>
            <FilterIcon />
          </IconButton>
          <PopupButtons
            isOpen={isOpenFilterMenu}
            st={`top-[20px] right-[30px] w-[170px] h-auto z-100`}
            data={filtersBtns}
            styles={{ rowGap: 8 }}
          />
        </View>
        <FlatList
          className="mt-8 mx-[-8px] -z-10"
          data={comments?.comments}
          showsVerticalScrollIndicator={false}
          keyExtractor={(item, index) => index.toString()}
          ListEmptyComponent={
            <TextSecondary className="text-center">
              No results found
            </TextSecondary>
          }
          onEndReached={loadMoreComments}
          renderItem={({ item }) => {
            const visibleCount = visibleRepliesCount[item.id] || 5;
            const foundReply = replyComments.find(
              reply => reply.comment_id === item.id,
            );
            const repliesLength = foundReply ? foundReply.replies.length : 0;

            return (
              <View
                className={`rounded-2xl px-2 ${
                  activeCommentMenu === item.id && 'bg-gray-2'
                }`}>
                <TouchableOpacity
                  className="flex-row justify-between items-start relative"
                  activeOpacity={1}
                  onLongPress={() => {
                    setActiveCommentMenu(item?.id);
                    setIsOpenFilterMenu(false);
                  }}
                  onPress={() => {
                    setActiveCommentMenu(null);
                    setIsOpenFilterMenu(false);
                  }}>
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
                            Mock Data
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
                      item={item}
                      expandedComments={expandedComments}
                      visibleRepliesCount={visibleRepliesCount}
                      replyComments={replyComments}
                      handleLikeComment={handleLikeComment}
                    />
                    <View className="mt-3 flex-row items-center">
                      {expandedComments.includes(item.id) ? (
                        <View className="flex-row items-center">
                          {foundReply && item.reply_count > repliesLength && (
                            <TouchableOpacity
                              className="flex-row items-center mr-4"
                              onPress={() => handleLoadMoreReplies(item.id)}>
                              <Text className="text-gray-16 font-sans text-[11px] font-normal mr-1">
                                View other {item.reply_count - repliesLength}{' '}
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
                              handleCloseReplyComments(item.id);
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
                                  [item.id]: REPLY_COMMENTS_LIMIT,
                                }));
                                handleFetchReplyComments(item?.id);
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
                        onPress={() => handleReply(item.id, 'Mock Data')}>
                        <ReplyIcon />
                        <Text className="text-gray-16 font-sans text-[11px] font-normal ml-1">
                          Reply
                        </Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                  <View className="flex-col mt-6 absolute top-0 right-1">
                    <IconButton onPress={() => handleLikeComment(item?.id)}>
                      <HeartIcon />
                    </IconButton>
                    <Text className="font-sans text-[14px] font-medium text-lm-primary mt-1 text-center">
                      {item?.likes_count}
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
            <IconButton
              onPress={
                activeReplyUser ? handleCreateReplyComment : handleCreateComment
              }>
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
      </TouchableOpacity>
    </ActionSheet>
  );
}

const AnimatedReplies = ({
  item,
  expandedComments,
  visibleRepliesCount,
  replyComments,
  handleLikeComment,
}: {
  item: any;
  visibleRepliesCount: any;
  expandedComments: any;
  replyComments: ReplyCommentsData[];
  handleLikeComment: (value: number) => void;
}) => {
  const heightAnim = useRef(new Animated.Value(0)).current;
  const [contentHeight, setContentHeight] = useState(0);

  const isVisible = expandedComments.includes(item.id);
  const visibleCount = visibleRepliesCount[item.id] || 5;

  const replies =
    item?.reply_count > 0
      ? replyComments.find(rc => rc.comment_id === item.id)?.replies || []
      : [];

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
        className="absolute opacity-0 top-"
        style={{ rowGap: 15 }}
        onLayout={event => setContentHeight(event.nativeEvent.layout.height)}>
        {replies.slice(0, visibleCount).map((reply, index) => (
          <ReplyItem
            key={index}
            reply={reply}
            handleLikeComment={handleLikeComment}
          />
        ))}
      </View>
      <View style={{ rowGap: 15 }}>
        {replies.slice(0, visibleCount).map((reply, index) => (
          <ReplyItem
            key={index}
            reply={reply}
            handleLikeComment={handleLikeComment}
          />
        ))}
      </View>
    </Animated.View>
  );
};

const ReplyItem = ({
  reply,
  handleLikeComment,
}: {
  reply: ReplyCommentItemData;
  handleLikeComment: (value: number) => void;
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
            {reply.user_id}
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
      <IconButton onPress={() => {}}>
        <HeartIcon />
      </IconButton>
      <Text className="font-sans text-[14px] font-medium text-lm-primary mt-1 text-center">
        {reply.likes_count}
      </Text>
    </View>
  </View>
);

export default Comments;
