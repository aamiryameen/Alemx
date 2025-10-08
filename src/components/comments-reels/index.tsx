import { createRef, useCallback, useEffect, useRef, useState } from 'react';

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
import ReplyReelsItem from './reply-item';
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
import { useCreateReplyComment } from 'services/reels/use-reply-comment';
import useRefetchReelsReplyComments from 'services/reels/get-reply-reels-comments';

import { REPLY_COMMENTS_LIMIT } from 'lib/constants/pagination';
import { formatDateReelsComments, timeAgo } from 'lib/utils/date';
import { IS_IOS } from 'lib/constants/platform';
import { showSuccessToast, showErrorToast } from 'lib/utils/toast';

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
import ShowAllReplyComments from 'components/show-all-reply-comments';
import SelectedComment from 'components/selected-comments';
import ShareReels from 'components/share-reels';
import LoadingModal from 'components/modals/loading';
import ToastContainer from 'components/toast';

interface CommentsData {
  sheetRef: React.RefObject<BottomSheetModal> | null;
  reelsId: string;
  isSheetOpen: boolean;
  allowComments: boolean;
  photoReel: string;
  toggleShareReel: (value: string) => void;
  toggleCommentsReel: (value: string) => void;
  reel?: any;
  handleFetchShareLinkToStory?: (reel: any) => void;
}

export interface CommentsItemData {
  id: number;
  created_at: string;
  comment_text: string;
  reply_count: number;
  user_id: string;
  likes_count: number;
  user_photo: null | string;
  user_name: string;
  nickname: string;
  is_liked: boolean;
  comment_id: number;
  username: string;
  comment_media: string | null;
  is_my_comment: boolean;
  mentions?: Record<
    string,
    {
      profile_id: string;
      nickname: string;
    }
  >;
}

export interface ReplyCommentItemData {
  id: number;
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

export interface CommentMediaSendData {
  id: string;
  uri: string;
  fileName: string;
  fileSize: number;
  type: string;
  width: number;
  height: number;
}

const screenHeight = Dimensions.get('window').height;
const sheetHeight = screenHeight * 0.85;

function CommentsReels({
  sheetRef,
  reelsId,
  isSheetOpen,
  allowComments = true,
  photoReel,
  toggleShareReel,
  toggleCommentsReel,
  reel,
  handleFetchShareLinkToStory
}: CommentsData) {
  const [activeReplyUser, setActiveReplyUser] = useState<{
    id: number;
    name: string;
  } | null>(null);
  const [valueComment, setValueComment] = useState('');
  const [activeCommentMenu, setActiveCommentMenu] =
    useState<CommentsItemData | null>(null);
  const [isVisibleNotice, setIsVisibleNotice] = useState(false);
  const [expandedComments, setExpandedComments] = useState<number[]>([]);
  const [isOpenFilterMenu, setIsOpenFilterMenu] = useState(false);
  const [sort, setSort] = useState<
    'newest' | 'oldest' | 'popularity' | 'hybrid'
  >('hybrid');
  const {
    data,
    fetchNextPage,
    hasNextPage,
    refetchReelsComments,
    isLoading,
    isFetchingNextPage
  } = useRefetchReelsComments(reelsId, sort, isSheetOpen);
  const [comments, setComments] = useState<{
    total_comments: number;
    comments: CommentsItemData[];
  } | null>(null);
  const [replyComments, setReplyComments] = useState<ReplyCommentsData[]>([]);
  const [selectedUser, setSelectedUser] = useState<string | null>(null);
  const chatInputRef = createRef<TextInput>();
  const [isEmojiPickerShowing, setIsEmojiPickerShowing] = useState(false);
  const targetRef = useRef<View>(null);
  const scrollViewRef = useRef(null);
  const navigation = useNavigation();
  const user = useUser(state => state.user);
  const [activeEditComment, setActiveEditComment] =
    useState<CommentsItemData | null>(null);
  const [keyboardHeight] = useState(new Animated.Value(0));
  const [isKeyboardVisible, setIsKeyboardVisible] = useState(false);
  const [wrapperCommentId, setWrapperCommentId] = useState<number | null>(null);
  const reportRef = useRef<BottomSheetModal>(null);
  const ref = useRef<FlashList<''> | null>(null);
  const [activeReplyComment, setActiveReplyComment] =
    useState<CommentsItemData | null>(null);
  const shareSheetRef = useRef<BottomSheetModal>(null);
  const [isOpenShare, setIsOpenShare] = useState(false);
  const [isLoadingSend, setIsLoadingSend] = useState(false);
  const createReplyMutation = useCreateReplyComment();
  const [activeReplyComments, setActiveReplyComments] = useState<{
    commentId: number;
    isOpen: boolean;
  } | null>(null);

  const {
    fetchNextPage: fetchNextReplyPage,
    hasNextPage: hasNextReplyPage,
    isFetchingNextPage: isFetchingNextReplyPage
  } = useRefetchReelsReplyComments(
    activeReplyComments?.commentId || 0,
    activeReplyComments?.isOpen || false
  );

  const handleOpenReportSheet = useCallback(() => {
    reportRef.current?.present();
  }, []);

  const handleCloseReportSheet = useCallback(() => {
    if (reportRef?.current) {
      reportRef.current.dismiss();
    }
  }, []);

  const loadMoreComments = useCallback(() => {
    if (hasNextPage && !isFetchingNextPage) {
      fetchNextPage();
    }
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  function handleReply(id: number, name: string) {
    setActiveReplyUser({
      id,
      name
    });
    setActiveEditComment(null);
  }

  function handleEdit() {
    setActiveEditComment(activeCommentMenu);
    setActiveReplyUser(null);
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

  function formatSortCommentsReels(type: string) {
    switch (type) {
      case 'hybrid':
        return 'relevant';
      case 'newest':
        return 'newest';
      case 'oldest':
        return 'oldest';
      default:
        return type;
    }
  }

  const sortTypes: DropDownReelsType[] = [
    {
      title: 'Relevant',
      onPress: () => {
        setSort('hybrid');
        setIsOpenFilterMenu(false);
      }
    },
    {
      title: 'Newest',
      onPress: () => {
        setSort('newest');
        setIsOpenFilterMenu(false);
      }
    },
    {
      title: 'Oldest',
      onPress: () => {
        setSort('oldest');
        setIsOpenFilterMenu(false);
      }
    }
  ];

  function toggleExpandComment(commentId: number) {
    setExpandedComments(prev =>
      prev.includes(commentId)
        ? prev.filter(id => id !== commentId)
        : [...prev, commentId]
    );
  }

  async function handleCreateComment() {
    try {
      setIsLoadingSend(true);
      const data: {
        reel_id: number;
        content: string;
      } = {
        reel_id: reelsId as any,
        content: valueComment
      };
      console.log('dataCommentReels ++++++++++++++++++++=', data);
      const newComment = await createReelsComment(data);

      toggleCommentsReel && toggleCommentsReel(reelsId);

      setComments(prevComments => {
        if (!prevComments) return null;

        const newCommentData: CommentsItemData = {
          id: newComment.id || Date.now(),
          created_at: new Date().toISOString(),
          comment_text: valueComment,
          reply_count: 0,
          user_id: user?.user_id || '',
          likes_count: 0,
          user_photo: user?.profile_photo || null,
          user_name: user?.username || '',
          nickname: user?.nickname || '',
          is_liked: false,
          comment_id: newComment.id || Date.now(),
          username: user?.username || '',
          comment_media: null,
          is_my_comment: true,
          mentions: {}
        };

        return {
          total_comments: prevComments.total_comments + 1,
          comments: [newCommentData, ...prevComments.comments]
        };
      });

      setValueComment('');
    } catch (e) {
      console.error('Error create comment: ' + e);
    } finally {
      setIsLoadingSend(false);
    }
  }

  async function handleCreateReplyComment() {
    try {
      setIsLoadingSend(true);
      if (activeReplyUser) {
        const replyData: {
          reel_id: string;
          comment_id: number;
          content?: string;
        } = {
          reel_id: reelsId,
          comment_id: activeReplyUser.id,
          content: valueComment.trim() || undefined
        };

        await createReplyMutation.mutateAsync(replyData);

        toggleCommentsReel && toggleCommentsReel(reelsId);

        setComments(prevComments => {
          if (!prevComments) return null;

          return {
            ...prevComments,
            comments: prevComments.comments.map(comment => {
              if (comment.id === activeReplyUser.id) {
                return {
                  ...comment,
                  reply_count: comment.reply_count + 1
                };
              }
              return comment;
            })
          };
        });

        setValueComment('');
        setActiveReplyUser(null);
      }
    } catch (e) {
      console.error('Error create reply comment: ' + e);
    } finally {
      setIsLoadingSend(false);
    }
  }

  async function handleLikeCommentsToggle(id: number) {
    try {
      setComments(prevComments => {
        if (!prevComments) return null;

        return {
          ...prevComments,
          comments: prevComments.comments.map(comment => {
            if (comment.id === id) {
              return {
                ...comment,
                is_liked: !comment.is_liked,
                likes_count: comment.is_liked
                  ? comment.likes_count - 1
                  : comment.likes_count + 1
              };
            }
            return comment;
          })
        };
      });

      const comment = comments?.comments.find(comment => comment.id === id);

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

      setComments(prevComments => {
        if (!prevComments) return null;

        return {
          ...prevComments,
          comments: prevComments.comments.map(comment => {
            if (comment.id === activeCommentMenu.comment_id) {
              return {
                ...comment,
                is_liked: !comment.is_liked,
                likes_count: comment.is_liked
                  ? comment.likes_count - 1
                  : comment.likes_count + 1
              };
            }
            return comment;
          })
        };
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

  async function handleCloseReplyComments(comment_id: number) {
    toggleExpandComment(comment_id);

    setReplyComments(prevComments =>
      prevComments.filter(comment => comment.comment_id !== comment_id)
    );

    setWrapperCommentId(null);
  }

  function handleOpenReplyComments(commentId: number) {
    setActiveReplyComments({
      commentId,
      isOpen: true
    });
  }

  function handleCloseReplyCommentsView() {
    setActiveReplyComments(null);
  }

  function handleLoadMoreReplies() {
    if (hasNextReplyPage && !isFetchingNextReplyPage) {
      fetchNextReplyPage();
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

  async function handleDeleteComment() {
    try {
      if (activeCommentMenu) {
        await deletePostComment(activeCommentMenu?.id);

        setComments(prevComments => {
          if (!prevComments) return null;

          return {
            total_comments: prevComments.total_comments - 1,
            comments: prevComments.comments.filter(
              comment => comment.id !== activeCommentMenu.id
            )
          };
        });

        setActiveCommentMenu(null);
        setIsVisibleNotice(false);

        if (wrapperCommentId) {
          handleCloseReplyComments(wrapperCommentId);
        }
      }
    } catch (e) {
      console.error('Erorr delete comment: ' + e);
    }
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

  function handleDeleteEditCommentPhoto() {
    setActiveEditComment(prevState => {
      if (prevState) {
        return { ...prevState, comment_media: null };
      }
      return prevState;
    });
  }

  function handleCloseEditComment() {
    setActiveEditComment(null);
    setValueComment('');
  }

  function handleOnLongPress(item: CommentsItemData, commentId?: number) {
    setActiveCommentMenu(item);
    setIsOpenFilterMenu(false);

    if (commentId) {
      setWrapperCommentId(commentId);
    }
  }

  function handleOnPress() {
    setActiveCommentMenu(null);
    setIsOpenFilterMenu(false);
    setWrapperCommentId(null);
  }

  async function handleSendReport(reason: string) {
    console.log('handleSendReport called with reason:', reason);
    console.log('activeCommentMenu:', activeCommentMenu);
    console.log('comment_id:', activeCommentMenu?.comment_id);
    
    if (reason && activeCommentMenu?.comment_id) {
      console.log('Reporting reel comment - Content ID:', activeCommentMenu?.comment_id);
      console.log('Report reason:', reason);
      try {
        const data = {
          content_type: 'REEL_COMMENT',
          content_id: activeCommentMenu?.comment_id,
          report: reason,
          report_category: 'SPAM'
        };
        console.log('data>>>>>>>>><<<<<<<<<', data);
        
        // Import reportReel function
        const { reportReel } = await import('services/reels/report-reel');
        await reportReel(data);
        
        showSuccessToast('Report successfully sent');
        handleCloseReportSheet();
        setActiveCommentMenu(null);
        setIsOpenFilterMenu(false);
      } catch (e) {
        showErrorToast('Report Failed');
        console.log('Error send report: ' + e);
      }
    } else {
      console.log('Report not sent - Missing reason or comment_id');
      console.log('Reason provided:', !!reason);
      console.log('Comment ID provided:', !!activeCommentMenu?.comment_id);
    }
  }

  function renderCommentsData(item: any) {
    const foundReply = replyComments.find(
      reply => reply.comment_id === item.id
    );
    const repliesLength = foundReply ? foundReply.replies.length : 0;

    return (
      <View
        key={item.id}
        className={`flex-row items-start rounded-2xl px-4 py-2 ${
          activeCommentMenu?.id === item.id && 'bg-gray-2'
        }`}>
        <TouchableOpacity
          onPress={() => handleRedirectToProfileUser(item.user_id)}>
          <UserAvatar
            category={'GRAY'}
            className='w-11 h-11'
            source={{ uri: item?.user_photo as string }}
          />
        </TouchableOpacity>
        <View className='flex-row items-start relative mr-[40px] '>
          <View
            className={`${
              foundReply && item.reply_count > repliesLength && 'pb-4'
            } flex-1`}>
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
              {item.comment_media && (
                <FastImage
                  className='w-[140px] h-[115px] object-cover mt-3 rounded-2xl'
                  source={{
                    uri: item.comment_media,
                    priority: FastImage.priority.normal
                  }}
                  resizeMode={FastImage.resizeMode.cover}
                />
              )}
              {item.comment_text && (
                <View className='max-w-[95%]'>
                  {item.comment_text.startsWith('stck/') ? (
                    <FastImage
                      className='w-[140px] h-[115px] object-cover mt-3 rounded-2xl'
                      source={{
                        uri: item.comment_text?.split('stck/')?.[1],
                        priority: FastImage.priority.normal
                      }}
                      resizeMode={FastImage.resizeMode.cover}
                    />
                  ) : (
                    <CommentTagText
                      item={item}
                      handleRedirectToProfileUser={handleRedirectToProfileUser}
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
                  <TouchableOpacity
                    className='mx-2'
                    onPress={() => handleReply(item.id, item.nickname)}>
                    <Text className='text-lm-primary font-sans text-[13px] font-normal ml-1'>
                      Reply
                    </Text>
                  </TouchableOpacity>
                </View>
                <View className='flex-row items-center'>
                  {item?.is_liked ? (
                    <IconButton
                      onPress={() => handleLikeCommentsToggle(item?.id)}>
                      <HeartFullIcon />
                    </IconButton>
                  ) : (
                    <IconButton
                      onPress={() => handleLikeCommentsToggle(item?.id)}>
                      <HeartIcon />
                    </IconButton>
                  )}
                  <Text className='font-sans text-[13px] font-normal text-gray-16 ml-[6px]'>
                    {item?.likes_count != 0 && item?.likes_count}
                  </Text>
                </View>
              </View>
              <View className='pt-4 flex-row items-center'>
                {!expandedComments.includes(item.id) &&
                  item.reply_count !== 0 && (
                    <View className='flex-row items-center justify-between '>
                      <View className='h-[1px] bg-blue-16 flex-1 max-w-[36px]' />
                      <TouchableOpacity
                        className='flex-row items-center mx-2'
                        onPress={() => setActiveReplyComment(item)}>
                        <Text className='text-lm-primary font-sans text-[13px] font-normal mr-1'>
                          Show all replies ({item.reply_count})
                        </Text>
                        <ArrowDownIcon width={14} height={14} color='#717171' />
                      </TouchableOpacity>
                      <View className='h-[1px] bg-blue-16 flex-1' />
                    </View>
                  )}
              </View>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    );
  }

  function handleClose() {
    setActiveReplyComment(null);
  }

  function handleReplyActiveComment(id: number, nickname: string) {
    setActiveCommentMenu(null);
    handleReply(id, nickname);
  }

  const handleOpenShareSheet = useCallback(() => {
    shareSheetRef.current?.present();
    setIsOpenShare(true);
  }, []);

  useEffect(() => {
    if (isSheetOpen) {
      refetchReelsComments();
    }
  }, [sort]);

  useEffect(() => {
    if (data?.pages) {
      const commentsData = data.pages.flatMap(page =>
        page.comments.map(comment => ({
          id: comment.comment_id,
          created_at: comment.created_at,
          comment_text: comment.comment_text,
          reply_count: comment.reply_count,
          user_id: comment.user_id,
          likes_count: comment.likes_count,
          user_photo: comment.user_photo || null,
          user_name: comment.user_name,
          nickname: comment.nickname,
          is_liked: comment.is_liked,
          comment_id: comment.comment_id,
          username: comment.username,
          comment_media: comment.comment_media,
          is_my_comment: comment.is_my_comment,
          mentions: comment.mentions
        }))
      );

      const totalComments = data.pages.reduce(
        (total, page) => total + page.total_comments,
        0
      );

      setComments({
        total_comments: totalComments,
        comments: commentsData
      });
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
    <>
      <ActionSheet
        ref={sheetRef}
        height={sheetHeight}
        title={activeReplyComment ? 'Comment replies' : 'Comments'}
        btnClose
        handleBtnCustomClose={
          activeReplyComment ? handleClose : handleSheetDismiss
        }
        bg='rgba(21, 22, 35, 1)'>
        {isLoadingSend && <LoadingModal />}
        {activeReplyComment ? (
          <ShowAllReplyComments
            sheetRef={sheetRef}
            isSheetOpen={isSheetOpen}
            allowComments
            reelsId={reelsId}
            comment={activeReplyComment}
            handleOpenReportSheet={handleOpenReportSheet}
            handleCommentsClose={handleSheetDismiss}
            handleOpenShare={handleOpenShareSheet}
            toggleCommentsReel={toggleCommentsReel}
            setIsLoadingSend={setIsLoadingSend}
          />
        ) : (
          <Animated.View
            style={{ paddingBottom: keyboardHeight }}
            className='flex-1'>
            <TouchableOpacity
              className={`flex-1 ${
                isEmojiPickerShowing && (IS_IOS ? 'mb-[30px]' : 'mb-[15px]')
              } mx-[-16px]`}
              onPress={handleOnPress}
              activeOpacity={1}>
              <View className='relative z-50'>
                <TouchableOpacity
                  className='flex-row items-center relative mx-4 mt-6 z-50'
                  onPress={() => {
                    setIsOpenFilterMenu(!isOpenFilterMenu);
                    setActiveCommentMenu(null);
                  }}>
                  <Text className='font-sans font-normal text-sm text-lm-primary mt-1'>
                    Sort by {formatSortCommentsReels(sort)}
                  </Text>
                  <ArrowDown
                    color='white'
                    width={14}
                    height={14}
                    className='mt-[5px] ml-2'
                  />
                </TouchableOpacity>
                {isOpenFilterMenu && (
                  <View className='absolute w-[264px] top-[56px] left-[16px]'>
                    <ReelsDropDown
                      data={sortTypes}
                      activeTab={'123'}
                      blurType='light'
                    />
                  </View>
                )}
              </View>
              {isLoading ? (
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
                  {comments && comments?.comments?.length > 0 ? (
                    IS_IOS ? (
                      <View className='flex-1 mt-4 mx-[-12px] -z-10'>
                        <FlashList
                          data={comments?.comments}
                          estimatedItemSize={200}
                          ref={ref}
                          showsVerticalScrollIndicator={false}
                          keyExtractor={item => item.id}
                          renderItem={({
                            item,
                            index
                          }: {
                            item: any;
                            index: number;
                          }) => renderCommentsData(item)}
                          ListFooterComponent={<View />}
                          ListHeaderComponent={<View />}
                          onEndReached={loadMoreComments}
                          onEndReachedThreshold={0.5}
                          extraData={[activeCommentMenu, replyComments]}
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
                        {comments?.comments.map(item =>
                          renderCommentsData(item)
                        )}
                        <View ref={targetRef} className='h-[5px]' />
                      </ScrollView>
                    )
                  ) : (
                    <TextSecondary className='text-center flex-1 mt-3'>
                      No results found
                    </TextSecondary>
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
                {activeEditComment?.comment_media && (
                  <View className='flex-row flex-wrap justify-end bg-blue-8  absolute  right-8 -z-10 rounded-md p-1 bottom-[45px]'>
                    <FastImage
                      className='w-[50px] h-[40px] object-cover rounded mr-2'
                      source={{
                        uri: activeEditComment?.comment_media,
                        priority: FastImage.priority.normal
                      }}
                      resizeMode={FastImage.resizeMode.cover}
                    />
                    <IconButton onPress={handleDeleteEditCommentPhoto}>
                      <CloseIcon width={16} height={16} />
                    </IconButton>
                  </View>
                )}
              </View>
              <View
                style={[!allowComments && { pointerEvents: 'none' }]}
                className={`relative flex-row items-end justify-between ${
                  activeReplyUser ? 'h-[84px]' : 'h-[58px]'
                } border-t border-blue-2 px-3 mx-[-4px] ${
                  !isEmojiPickerShowing
                    ? IS_IOS
                      ? 'mb-[35px]'
                      : 'mb-[15px]'
                    : 'mb-[5px]'
                }`}>
                <View className='flex-1'>
                  {activeReplyUser && (
                    <View className='py-[7px] px-3 border-t border-r border-l border-blue-15 rounded-2xl rounded-b-none flex-row items-center justify-between bg-blue-17 mb-[-3px]'>
                      <Text className='font-inter text-[12px] font-normal text-gray-20'>
                        Replying to {activeReplyUser?.name}
                      </Text>

                      <IconButton onPress={() => setActiveReplyUser(null)}>
                        <CloseIcon color='white' />
                      </IconButton>
                    </View>
                  )}
                  <View className='flex-row items-center'>
                    <TextInput
                      value={valueComment}
                      onChangeText={handleTextChange}
                      placeholder='Write a message...'
                      className={`font-inter text-sm font-normal text-lm-primary px-3 h-[42px] bg-[#181a2a] border-r border-b border-l ${
                        !activeReplyUser && 'border-t'
                      } border-blue-2 rounded-2xl ${
                        IS_IOS ? 'pb-[2px]' : 'pb-[10px]'
                      } flex-1 ${
                        activeReplyUser && 'rounded-t-none border-blue-15'
                      }`}
                      placeholderTextColor='rgba(255, 255, 255, 0.3)'
                      onFocus={handleCloseEmojiWindow}
                    />
                    {/* {activeReplyUser && (
                    <TouchableOpacity
                      onPress={() =>
                        handleReplyWithMedia(
                          activeReplyUser.id,
                          activeReplyUser.name
                        )
                      }
                      className='ml-2 p-2'>
                      <Text className='text-blue-500 text-sm'>📎</Text>
                    </TouchableOpacity>
                  )} */}
                  </View>
                </View>
                <IconButton
                  onPress={
                    activeReplyUser
                      ? handleCreateReplyComment
                      : handleCreateComment
                  }
                  disabled={!valueComment.trim()}
                  className={`ml-[8px] p-[9px] rounded-full ${
                    !!valueComment.trim() ? 'bg-red-9' : 'bg-primary-bg'
                  }`}>
                  <PlainReelsIcon
                    color={!!valueComment.trim() ? 'white' : '#ffffff33'}
                  />
                </IconButton>
              </View>
              <NoticeModal
                isOpen={isVisibleNotice}
                setIsOpen={setIsVisibleNotice}
                title='Are you sure you want to delete your comment?'
                btnText='Delete comment'
                handleBtnClick={handleDeleteComment}
                type='bad'
              />
              {activeCommentMenu && (
                <SelectedComment
                  isOpen={!!activeCommentMenu}
                  setIsOpen={handleOnPress}
                  comment={activeCommentMenu as any}
                  isReply={false}
                  handleRedirectToProfileUser={handleRedirectToProfileUser}
                  handleLikeCommentsToggle={handleLikeActiveCommentToggle}
                  handleOpenReportSheet={handleOpenReportSheet}
                  handleReply={handleReplyActiveComment}
                  handleCommentsClose={handleSheetDismiss}
                  handleOpenShare={handleOpenShareSheet}
                />
              )}
            </TouchableOpacity>
            <ToastContainer />
          </Animated.View>
        )}
        <ReportActionSheet
          sheetRef={reportRef}
          handleSendReport={handleSendReport}
        />
        <ShareReels
          sheetRef={shareSheetRef}
          isOpen={isOpenShare}
          photoLink={photoReel}
          reelId={reelsId}
          toggleShareReel={toggleShareReel}
          reel={reel}
          handleFetchShareLinkToStory={handleFetchShareLinkToStory || (() => {})}
        />
      </ActionSheet>
    </>
  );
}

export default CommentsReels;
