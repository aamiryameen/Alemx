import React, {
  createRef,
  useCallback,
  useEffect,
  useRef,
  useState
} from 'react';

import {
  View,
  Dimensions,
  TextInput,
  TouchableOpacity,
  Text,
  Keyboard,
  NativeSyntheticEvent,
  NativeScrollEvent,
  Animated
} from 'react-native';
import { ScrollView } from 'react-native-gesture-handler';
import { useNavigation } from '@react-navigation/native';
import FastImage from 'react-native-fast-image';
import { launchImageLibrary } from 'react-native-image-picker';
import { BottomSheetModal } from '@gorhom/bottom-sheet';
import { FlashList } from '@shopify/flash-list';
import type { FlashList as FlashListType } from '@shopify/flash-list';

import ActionSheet from 'components/bottom-sheets/action-sheet';
import IconButton from 'components/icon-button';
import UserAvatar from 'components/avatar/user';
import TextSecondary from 'components/typography/text-secondary';
import NoticeModal from 'components/NoticeModal';
import DropdownTagUsers from 'components/dropdown-tag-users';
import EmojiOverlay from 'components/chat/emoji-overlay';
import CommentTagText from 'components/CommentTagText';
import Skeleton from 'components/skeleton';
import ReportActionSheet from 'components/report-action-sheet';
import type { MenuSheetButtonProps } from 'components/menu-sheet-button';
import useUser from 'store/user';
import ReelsDropDown from 'components/reels-dropdown';

import { createPostComment } from 'services/posts/create-comment';
import { createReplyPostComment } from 'services/posts/create-reply-comment';
import { deletePostComment } from 'services/posts/delete-comment';
import { reportPost } from 'services/posts/report-post';
import { likeReelsComment } from 'services/reels/like-reels-comments';
import { unlikeReelsComment } from 'services/reels/unlike-reels-comments';
import { createReelsComment } from 'services/reels/create-reels-comment';
import { createReplyReelsComment } from 'services/reels/create-reels-reply-comment';
import useRefetchReelsComments from 'services/reels/ger-reels-comments';

import { REPLY_COMMENTS_LIMIT } from 'lib/constants/pagination';
import { formatDateReelsComments, timeAgo } from 'lib/utils/date';
import { IS_IOS } from 'lib/constants/platform';
import { showSuccessToast } from 'lib/utils/toast';

import type { DropDownReelsType } from 'navigation/screens/reels';

import HeartFullIcon from 'assets/svgs/heartFull.svg';
import HeartIcon from 'assets/svgs/heart.svg';
import ArrowDownIcon from 'assets/svgs/arrow-down.svg';
import CloseIcon from 'assets/svgs/close-reels.svg';
import EditIcon from 'assets/svgs/edit.svg';
import TrashIcon from 'assets/svgs/trash.svg';
import FlagIcon from 'assets/svgs/flag.svg';
import BlockIcon from 'assets/svgs/block.svg';
import PlainReelsIcon from 'assets/svgs/plain-reels.svg';
import ArrowDown from 'assets/svgs/arrow-down.svg';
import { CommentsItemData } from 'components/comments';
import useRefetchReelsReplyComments from 'services/reels/get-reply-reels-comments';
import ReplyCommentTagText from 'components/ReplyCommentTagText';
import SelectedComment from 'components/selected-comments';

interface ShowAllReplyCommentsProps {
  sheetRef: React.RefObject<BottomSheetModal> | null;
  reelsId: string;
  isSheetOpen: boolean;
  allowComments: boolean;
  comment: CommentsItemData;
  handleOpenReportSheet: () => void;
  handleCommentsClose: () => void;
  handleOpenShare: () => void;
  toggleCommentsReel: (value: string) => void;
  setIsLoadingSend: (value: boolean) => void;
}

export interface ReplyCommentItemData {
  user_id: string;
  user_photo: string;
  reply_text: string;
  created_at: string;
  likes_count: number;
  user_name: string;
  nickname: string;
  is_liked: boolean;
  comment_id: number;
  username: string;
  reply_media: string;
  is_my_comment: boolean;
  mentions?: Record<
    string,
    {
      profile_id: string;
      nickname: string;
    }
  >;
}

export interface ReplyCommentsData {
  comment_id: number;
  currentPage: number;
  replies: ReplyCommentItemData[];
}

function ShowAllReplyComments({
  sheetRef,
  reelsId,
  isSheetOpen,
  allowComments = true,
  comment,
  handleOpenReportSheet,
  handleCommentsClose,
  handleOpenShare,
  toggleCommentsReel,
  setIsLoadingSend
}: ShowAllReplyCommentsProps) {
  const [valueComment, setValueComment] = useState('');
  const [activeCommentMenu, setActiveCommentMenu] =
    useState<ReplyCommentItemData | null>(null);
  const { data, fetchNextPage, hasNextPage, isLoading, isFetchingNextPage } =
    useRefetchReelsReplyComments(comment.comment_id, isSheetOpen);
  const [comments, setComments] = useState<ReplyCommentItemData[]>([]);
  const [selectedUser, setSelectedUser] = useState<string | null>(null);
  const [isEmojiPickerShowing, setIsEmojiPickerShowing] = useState(false);
  const targetRef = useRef<View>(null);
  const scrollViewRef = useRef(null);
  const navigation = useNavigation();
  const user = useUser(state => state.user);
  const [activeEditComment, setActiveEditComment] =
    useState<ReplyCommentItemData | null>(null);
  const [keyboardHeight] = useState(new Animated.Value(0));
  const [isKeyboardVisible, setIsKeyboardVisible] = useState(false);
  const ref = useRef<FlashListType<ReplyCommentItemData>>(null);

  const loadMoreComments = useCallback(() => {
    if (hasNextPage && !isFetchingNextPage && comments.length > 0) {
      fetchNextPage();
    }
  }, [hasNextPage, isFetchingNextPage, fetchNextPage, comments.length]);

  function handleEdit() {
    setActiveEditComment(activeCommentMenu);
    setActiveCommentMenu(null);

    if (valueComment) {
      setValueComment('');
    }
  }

  const handleSheetDismiss = useCallback(() => {
    if (sheetRef?.current) {
      sheetRef.current.dismiss();
    }
  }, [sheetRef]);

  async function handleCreateReplyComment() {
    try {
      setIsLoadingSend(true);
      if (comment) {
        const data: {
          reel_id: number;
          comment_id: number;
          content: string;
        } = {
          reel_id: reelsId as any,
          content: valueComment,
          comment_id: comment?.id
        };

        const newReply = await createReplyReelsComment(data);

        setComments(prevComments => {
          const newReplyData: ReplyCommentItemData = {
            user_id: user?.user_id || '',
            user_photo: user?.profile_photo || '',
            reply_text: valueComment,
            created_at: new Date().toISOString(),
            likes_count: 0,
            user_name: user?.username || '',
            nickname: user?.nickname || '',
            is_liked: false,
            comment_id: newReply.id || Date.now(),
            username: user?.username || '',
            reply_media: '',
            is_my_comment: true,
            mentions: {}
          };

          return [newReplyData, ...prevComments];
        });

        setValueComment('');
        toggleCommentsReel && toggleCommentsReel(reelsId);
      }
    } catch (e) {
      console.error('Error create reply comment: ' + e);
    } finally {
      setIsLoadingSend(false);
    }
  }

  async function handleLikeCommentsToggle(id: number) {
    try {
      setComments((prevComments: any) => {
        if (!prevComments) return null;

        return prevComments.map((comment: any) => {
          if (comment.comment_id === id) {
            const isCurrentlyLiked = comment.is_liked;
            return {
              ...comment,
              is_liked: !isCurrentlyLiked,
              likes_count: isCurrentlyLiked
                ? comment.likes_count - 1
                : comment.likes_count + 1
            };
          }
          return comment;
        });
      });

      const comment = comments?.find(comment => comment.comment_id === id);

      if (comment) {
        if (comment.is_liked) {
          await unlikeReelsComment(id);
        } else {
          await likeReelsComment(id);
        }
      }
    } catch (e) {
      console.error('Error toggling like: ' + e);
    }
  }

  async function handleLikeActiveCommentToggle() {
    try {
      if (!activeCommentMenu) return;

      const commentId = activeCommentMenu.comment_id;
      const isCurrentlyLiked = activeCommentMenu.is_liked;

      setComments((prevComments: any) => {
        if (!prevComments) return null;

        return prevComments.map((comment: any) => {
          if (comment.comment_id === commentId) {
            return {
              ...comment,
              is_liked: !isCurrentlyLiked,
              likes_count: isCurrentlyLiked
                ? comment.likes_count - 1
                : comment.likes_count + 1
            };
          }
          return comment;
        });
      });

      if (isCurrentlyLiked) {
        await unlikeReelsComment(commentId);
      } else {
        await likeReelsComment(commentId);
      }

      setActiveCommentMenu(prev => {
        if (!prev) return null;
        return {
          ...prev,
          is_liked: !isCurrentlyLiked,
          likes_count: isCurrentlyLiked
            ? prev.likes_count - 1
            : prev.likes_count + 1
        };
      });
    } catch (e) {
      console.error('Error toggling like on active comment: ' + e);
    }
  }

  function handleTextChange(text: string) {
    if (selectedUser && !text.includes(`@${selectedUser}`)) {
      setSelectedUser(null);
    }
    setValueComment(text);
  }

  function handleUserSelect(user: string) {
    setSelectedUser(user);
    setValueComment(prev => prev.replace(/@\w*$/, `@${user} `));
  }

  function handleCloseEmojiWindow() {
    setIsEmojiPickerShowing(false);
  }

  function handleScroll(event: NativeSyntheticEvent<NativeScrollEvent>) {
    const { layoutMeasurement, contentOffset, contentSize } = event.nativeEvent;

    if (layoutMeasurement.height + contentOffset.y >= contentSize.height - 20) {
      loadMoreComments();
    }
  }

  function handleRedirectToProfileUser(user_id: string) {
    handleSheetDismiss();

    if (user?.user_id === user_id) {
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

  function handleCloseEditComment() {
    setActiveEditComment(null);
    setValueComment('');
  }

  function handleOnLongPress(item: ReplyCommentItemData, commentId?: number) {
    setActiveCommentMenu(item);
  }

  function handleOnPress() {
    setActiveCommentMenu(null);
  }

  function renderCommentsData(item: ReplyCommentItemData, index: number) {
    return (
      <>
        {index === 0 && (
          <View
            key={item.comment_id}
            className={`flex-row items-start rounded-2xl px-4 py-3 border-b border-blue-16 pb-8 ${
              activeCommentMenu?.comment_id === item.comment_id && 'bg-gray-2'
            }`}>
            <TouchableOpacity
              onPress={() => handleRedirectToProfileUser(comment.user_id)}>
              <UserAvatar
                category={'GRAY'}
                className='w-11 h-11'
                source={{ uri: comment?.user_photo as string }}
              />
            </TouchableOpacity>
            <View className='flex-row items-start relative mr-[40px]'>
              <View className='flex-1'>
                <TouchableOpacity
                  activeOpacity={1}
                  // onLongPress={() => {
                  //   handleOnLongPress(item);
                  // }}
                  onPress={handleOnPress}
                  className='rounded-2xl pl-3'>
                  <View className='flex-row items-center'>
                    <TouchableOpacity
                      className='flex-row items-center'
                      onPress={() =>
                        handleRedirectToProfileUser(comment.user_id)
                      }>
                      <Text className='font-sans font-normal text-sm text-lm-primary'>
                        {comment.nickname}
                      </Text>
                      {comment.user_id === user?.user_id && (
                        <Text className='font-sans font-normal text-[13px] text-gray-5 mt-[2px] ml-[6px]'>
                          Author
                        </Text>
                      )}
                    </TouchableOpacity>
                  </View>
                  {comment.comment_text && (
                    <View className='max-w-[95%]'>
                      {comment.comment_text.startsWith('stck/') ? (
                        <FastImage
                          className='w-[140px] h-[115px] object-cover mt-3 rounded-2xl'
                          source={{
                            uri: comment.comment_text?.split('stck/')?.[1],
                            priority: FastImage.priority.normal
                          }}
                          resizeMode={FastImage.resizeMode.cover}
                        />
                      ) : (
                        <CommentTagText
                          item={comment}
                          handleRedirectToProfileUser={
                            handleRedirectToProfileUser
                          }
                          isReels
                        />
                      )}
                    </View>
                  )}
                  <View className='flex-1 flex-row items-center justify-between mt-[7px] w-full min-h-[20px]'>
                    <View className='flex-row items-center'>
                      <Text className='font-sans font-normal text-[13px] text-gray-5'>
                        {formatDateReelsComments(comment?.created_at)}
                      </Text>
                    </View>
                    <View className='flex-row items-center'>
                      {comment?.is_liked ? (
                        <IconButton
                          onPress={() =>
                            handleLikeCommentsToggle(comment?.comment_id)
                          }>
                          <HeartFullIcon />
                        </IconButton>
                      ) : (
                        <IconButton
                          onPress={() =>
                            handleLikeCommentsToggle(comment?.comment_id)
                          }>
                          <HeartIcon />
                        </IconButton>
                      )}
                      <Text className='font-sans text-[13px] font-normal text-gray-16 ml-[6px]'>
                        {comment?.likes_count != 0 && comment?.likes_count}
                      </Text>
                    </View>
                  </View>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        )}
        <View
          key={item.comment_id}
          className={`flex-row items-start rounded-2xl px-4 py-3 ${
            activeCommentMenu?.comment_id === item.comment_id && 'bg-gray-2'
          } ${index === 0 && 'mt-[14px]'}`}>
          <TouchableOpacity
            onPress={() => handleRedirectToProfileUser(item.user_id)}>
            <UserAvatar
              category={'GRAY'}
              className='w-11 h-11'
              source={{ uri: item?.user_photo as string }}
            />
          </TouchableOpacity>
          <View className='flex-row items-start relative mr-[40px] '>
            <View className='flex-1'>
              <TouchableOpacity
                activeOpacity={1}
                onLongPress={() => {
                  handleOnLongPress(item);
                }}
                onPress={handleOnPress}
                className='rounded-2xl pl-3'>
                <View className='flex-row items-center'>
                  <TouchableOpacity
                    className='flex-row items-center'
                    onPress={() => handleRedirectToProfileUser(item.user_id)}>
                    <Text className='font-sans font-normal text-sm text-lm-primary'>
                      {item.nickname}
                    </Text>
                    {item.user_id === user?.user_id && (
                      <Text className='font-sans font-normal text-[13px] text-gray-5 mt-[2px] ml-[6px]'>
                        Author
                      </Text>
                    )}
                  </TouchableOpacity>
                </View>
                {item.reply_media && (
                  <FastImage
                    className='w-[140px] h-[115px] object-cover mt-3 rounded-2xl'
                    source={{
                      uri: item.reply_media,
                      priority: FastImage.priority.normal
                    }}
                    resizeMode={FastImage.resizeMode.cover}
                  />
                )}
                {item.reply_text && (
                  <View className='max-w-[95%]'>
                    {item.reply_text.startsWith('stck/') ? (
                      <FastImage
                        className='w-[140px] h-[115px] object-cover mt-3 rounded-2xl'
                        source={{
                          uri: item.reply_text?.split('stck/')?.[1],
                          priority: FastImage.priority.normal
                        }}
                        resizeMode={FastImage.resizeMode.cover}
                      />
                    ) : (
                      <ReplyCommentTagText
                        item={item}
                        handleRedirectToProfileUser={
                          handleRedirectToProfileUser
                        }
                        isReels
                      />
                    )}
                  </View>
                )}
                <View className='flex-1 flex-row items-center justify-between mt-[7px] w-full min-h-[20px]'>
                  <View className='flex-row items-center'>
                    <Text className='font-sans font-normal text-[13px] text-gray-5'>
                      {formatDateReelsComments(item?.created_at)}
                    </Text>
                  </View>
                  <View className='flex-row items-center'>
                    {item?.is_liked ? (
                      <IconButton
                        onPress={() =>
                          handleLikeCommentsToggle(item?.comment_id)
                        }>
                        <HeartFullIcon />
                      </IconButton>
                    ) : (
                      <IconButton
                        onPress={() =>
                          handleLikeCommentsToggle(item?.comment_id)
                        }>
                        <HeartIcon />
                      </IconButton>
                    )}
                    <Text className='font-sans text-[13px] font-normal text-gray-16 ml-[6px]'>
                      {item?.likes_count != 0 && item?.likes_count}
                    </Text>
                  </View>
                </View>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </>
    );
  }

  useEffect(() => {
    console.log('ShowAllReplyComments - data:', JSON.stringify(data, null, 2));
    if (data?.pages) {
      const allReplyComments = data.pages.flatMap(page => page.data || []);
      console.log('ShowAllReplyComments - allReplyComments:', allReplyComments);
      setComments(allReplyComments);
    }
  }, [data]);

  useEffect(() => {
    const keyboardWillShowListener = Keyboard.addListener(
      'keyboardWillShow',
      event => {
        keyboardHeight.setValue(event.endCoordinates.height - 20);
        setIsKeyboardVisible(true);
      }
    );

    const keyboardWillHideListener = Keyboard.addListener(
      'keyboardWillHide',
      () => {
        keyboardHeight.setValue(0);
        setIsKeyboardVisible(false);
      }
    );

    return () => {
      keyboardWillShowListener.remove();
      keyboardWillHideListener.remove();
    };
  }, []);

  return (
    <Animated.View style={{ paddingBottom: keyboardHeight }} className='flex-1'>
      <TouchableOpacity
        className={`flex-1 ${
          isEmojiPickerShowing && (IS_IOS ? 'mb-[30px]' : 'mb-[15px]')
        } mx-[-16px]`}
        onPress={handleOnPress}
        activeOpacity={1}>
        {isLoading && data ? (
          <ScrollView className='flex-1 mt-4 mx-4'>
            {Array.from(
              {
                length: 10
              },
              (_, index) => (
                <View className='my-4' key={index}>
                  <View className='flex-row items-center'>
                    <Skeleton width={42} height={42} borderRadius={100} />
                    <View className='ml-3'>
                      <Skeleton
                        width={100}
                        height={12}
                        borderRadius={8}
                        style={{ marginBottom: 10 }}
                      />
                      <Skeleton width={75} height={12} borderRadius={8} />
                    </View>
                  </View>
                  <Skeleton
                    width={280}
                    height={12}
                    borderRadius={8}
                    style={{
                      marginTop: 16
                    }}
                  />
                </View>
              )
            )}
          </ScrollView>
        ) : (
          <View className='flex-1 mx-4'>
            {comments && comments.length > 0 ? (
              IS_IOS ? (
                <View className='flex-1 mt-4 mx-[-12px] -z-10'>
                  <FlashList
                    data={comments}
                    estimatedItemSize={200}
                    ref={ref}
                    showsVerticalScrollIndicator={false}
                    keyExtractor={item => item.comment_id.toString()}
                    renderItem={({
                      item,
                      index
                    }: {
                      item: ReplyCommentItemData;
                      index: number;
                    }) => renderCommentsData(item, index)}
                    ListFooterComponent={<View />}
                    ListHeaderComponent={<View />}
                    onEndReached={loadMoreComments}
                    onEndReachedThreshold={0.5}
                    extraData={[activeCommentMenu]}
                  />
                </View>
              ) : (
                <ScrollView
                  className='mt-4 mx-[-12px] -z-10'
                  bounces={false}
                  ref={scrollViewRef}
                  contentContainerStyle={{
                    paddingBottom: 0,
                    marginBottom: 0
                  }}
                  onScroll={handleScroll}
                  scrollEventThrottle={16}
                  showsVerticalScrollIndicator={false}
                  showsHorizontalScrollIndicator={false}>
                  {comments?.map((item, index) =>
                    renderCommentsData(item, index)
                  )}
                  <View ref={targetRef} className='h-[5px]' />
                </ScrollView>
              )
            ) : (
              <View className='flex-1 justify-center items-center'>
                <TextSecondary className='text-center'>
                  No replies found
                </TextSecondary>
                <Text className='text-gray-20 text-center mt-2'>
                  Be the first to reply to this comment!
                </Text>
              </View>
            )}
            {activeEditComment && (
              <View className='h-[34px] bg-blue-8 w-full rounded-lg flex-row items-center justify-between px-3 mb-1'>
                <Text className='font-inter text-[14px] font-normal text-gray-5'>
                  Edit comment
                </Text>
                <IconButton onPress={handleCloseEditComment}>
                  <CloseIcon width={16} height={16} />
                </IconButton>
              </View>
            )}
          </View>
        )}
        <View className='relative mx-4'>
          <DropdownTagUsers
            st='bottom-1 left-0 z-10'
            valueSearch={valueComment}
            onSelectUser={handleUserSelect}
          />
        </View>
        <View
          style={[!allowComments && { pointerEvents: 'none' }]}
          className={`relative flex-row items-end justify-between h-[58px] border-t border-blue-2 px-3 mx-[-4px] ${
            !isEmojiPickerShowing
              ? IS_IOS
                ? 'mb-[35px]'
                : 'mb-[15px]'
              : 'mb-[5px]'
          }`}>
          <View className='flex-1'>
            <View className='flex-row items-center'>
              <TextInput
                value={valueComment}
                onChangeText={handleTextChange}
                placeholder='Write a message...'
                className='font-inter text-sm font-normal text-lm-primary px-3 h-[42px] bg-[#181a2a] border border-blue-2  rounded-2xl pb-[2px] flex-1'
                placeholderTextColor='rgba(255, 255, 255, 0.3)'
                onFocus={handleCloseEmojiWindow}
              />
            </View>
          </View>
          <IconButton
            onPress={handleCreateReplyComment}
            disabled={!valueComment.trim()}
            // className=''>
            className={`ml-[8px] p-[9px] rounded-full ${
              !!valueComment.trim() ? 'bg-red-9' : 'bg-primary-bg'
            }`}>
            <PlainReelsIcon
              color={!!valueComment.trim() ? 'white' : '#ffffff33'}
            />
          </IconButton>
        </View>
        {activeCommentMenu && (
          <SelectedComment
            isOpen={!!activeCommentMenu}
            setIsOpen={handleOnPress}
            comment={activeCommentMenu as ReplyCommentItemData}
            isReply
            handleRedirectToProfileUser={handleRedirectToProfileUser}
            handleLikeCommentsToggle={handleLikeActiveCommentToggle}
            handleOpenReportSheet={handleOpenReportSheet}
            handleCommentsClose={handleCommentsClose}
            handleOpenShare={handleOpenShare}
          />
        )}
      </TouchableOpacity>
    </Animated.View>
  );
}

export default ShowAllReplyComments;
