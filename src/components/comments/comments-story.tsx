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

import ActionSheet from 'components/bottom-sheets/action-sheet';
import IconButton from 'components/icon-button';
import UserAvatar from 'components/avatar/user';
import TextSecondary from 'components/typography/text-secondary';
import TextPrimary from 'components/typography/text-primary';
import Caption from 'components/typography/caption';
import PopupButtons from 'components/popup-buttons';
import NoticeModal from 'components/NoticeModal';
import DropdownTagUsers from 'components/dropdown-tag-users';
import EmojiOverlay from 'components/chat/emoji-overlay';
import CommentTagText from 'components/CommentTagText';
import AnimatedReplies from './replies-wrapper';
import Skeleton from 'components/skeleton';
import ReportActionSheet from 'components/report-action-sheet';

import useUser from 'store/user';
import { uploadCommentsImage } from 'services/posts/upload-comments-image';
import useRefetchStoryComments from 'services/stories/get-stories-comments';
import { fetchReplyStoryComments } from 'services/stories/get-reply-story-comments';
import { replyStoryComment } from 'services/stories/reply-story-comments';
import { createStoryComment } from 'services/stories/create-story-comment';
import { createReplyStoryComment } from 'services/stories/create-reply-story-comment';
import { likeStoryComment } from 'services/stories/like-story-comments';
import { unlikeStoryComment } from 'services/stories/unlike-story-comment';
import { deleteStoryComment } from 'services/stories/delete-story-comment';
import { editStoryComment } from 'services/stories/edit-story-comment';
import { reportPost } from 'services/posts/report-post';

import { REPLY_COMMENTS_LIMIT } from 'lib/constants/pagination';
import { COLORS } from 'lib/colors';
import { timeAgo } from 'lib/utils/date';
import { generateUniqueId } from 'lib/utils/generateUniqueId';
import { IS_IOS } from 'lib/constants/platform';
import { showSuccessToast } from 'lib/utils/toast';

import type { MediaFile } from 'types/form/adv-form';
import type { MenuSheetButtonProps } from 'components/menu-sheet-button';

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
import AttachIcon from 'assets/svgs/attachment.svg';
import ReplyItem from './reply-item';

interface CommentsData {
  sheetRef: React.RefObject<BottomSheetModal> | null;
  storyId: number;
  isSheetOpen: boolean;
  setIsSheetOpen: (value: boolean) => void;
  customHandleClose: () => void;
  isAllowComments: boolean;
  toggleCommentStory: () => void;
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

function CommentsStory({
  sheetRef,
  storyId,
  isSheetOpen,
  setIsSheetOpen,
  customHandleClose,
  isAllowComments,
  toggleCommentStory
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
    refetchStoryComments,
    isLoading,
    isFetchingNextPage
  } = useRefetchStoryComments(storyId, sort, isSheetOpen);
  const [comments, setComments] = useState<{
    total_comments: number;
    comments: CommentsItemData[];
  } | null>(null);
  const [replyComments, setReplyComments] = useState<ReplyCommentsData[]>([]);
  const [selectedUser, setSelectedUser] = useState<string | null>(null);
  const chatInputRef = createRef<TextInput>();
  const [mediaFileSend, setMediaFileSend] =
    useState<CommentMediaSendData | null>(null);
  const uploadedImageIdsRef = useRef<number | null>(null);
  const uploadedReplyImageIdsRef = useRef<number | null>(null);
  const [isEmojiPickerShowing, setIsEmojiPickerShowing] = useState(false);
  const [isLoadingUpload, setIsLoadingUpload] = useState(false);
  const targetRef = useRef<View>(null);
  const scrollViewRef = useRef(null);
  const navigation = useNavigation();
  const ownerUser = useUser(state => state.user);
  const [activeEditComment, setActiveEditComment] =
    useState<CommentsItemData | null>(null);
  const [keyboardHeight] = useState(new Animated.Value(0));
  const [isKeyboardVisible, setIsKeyboardVisible] = useState(false);
  const [wrapperCommentId, setWrapperCommentId] = useState<number | null>(null);
  const reportRef = useRef<BottomSheetModal>(null);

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

    if (mediaFileSend) {
      setMediaFileSend(null);
    }

    if (valueComment) {
      setValueComment('');
    }
  }

  const handleSheetDismiss = useCallback(() => {
    if (sheetRef?.current) {
      sheetRef.current.dismiss();
    }
  }, [sheetRef]);

  const myCommentsBtns: MenuSheetButtonProps[] = [
    {
      icon: <EditIcon color='#717171' />,
      text: 'Edit',
      onPress: () => handleEdit()
    },
    {
      icon: <TrashIcon color='#717171' />,
      text: 'Delete',
      onPress: () => setIsVisibleNotice(true)
    }
  ];

  const otherCommentsBtns: MenuSheetButtonProps[] = [
    {
      icon: <FlagIcon color='#717171' />,
      text: 'Report',
      onPress: () => handleOpenReportSheet()
    },
    {
      icon: <BlockIcon color='#717171' />,
      text: 'Block'
    }
  ];

  const filtersBtns: MenuSheetButtonProps[] = [
    {
      icon: (
        <ShuffleIcon
          color={sort === 'hybrid' ? '#9A2337' : '#717171'}
          width={14}
          height={14}
        />
      ),
      text: 'Mixed Sorting',
      onPress: () => {
        setSort('hybrid');
        setIsOpenFilterMenu(false);
      }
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
      onPress: () => {
        setSort('newest');
        setIsOpenFilterMenu(false);
      }
    },
    {
      icon: (
        <View className='rotate-180'>
          <ArrowLineIcon
            color={sort === 'oldest' ? '#9A2337' : '#717171'}
            width={16}
            height={16}
          />
        </View>
      ),
      text: 'Oldest First',
      onPress: () => {
        setSort('oldest');
        setIsOpenFilterMenu(false);
      }
    },
    {
      icon: (
        <View className='pb-[2px]'>
          <StarIcon
            color={sort === 'popularity' ? '#9A2337' : '#717171'}
            width={16}
            height={16}
          />
        </View>
      ),
      text: 'Most Popular',
      onPress: () => {
        setSort('popularity');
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
    setIsLoadingUpload(true);
    try {
      const uploadImage = async (image: MediaFile) => {
        const wallpaperFile = {
          uri: image.uri,
          fileName: image.fileName,
          fileSize: image.fileSize,
          type: image.type,
          height: image.height,
          width: image.width
        };

        const formData = new FormData();

        const fileWithName = {
          ...wallpaperFile,
          name: wallpaperFile.fileName
        };

        formData.append('image', fileWithName);

        const response = await uploadCommentsImage(formData);

        if (response.data.success) {
          uploadedImageIdsRef.current = response.data.data.id;
        }
      };

      if (mediaFileSend) {
        await uploadImage(mediaFileSend);
      }

      const data: {
        story_id: number;
        content: string;
        image_id?: number;
      } = {
        story_id: storyId,
        content: valueComment
      };

      if (uploadedImageIdsRef?.current) {
        data.image_id = uploadedImageIdsRef.current;
      }

      await createStoryComment(data);
      refetchStoryComments();
      setValueComment('');
      setMediaFileSend(null);
      uploadedImageIdsRef.current = null;
      toggleCommentStory();
    } catch (e) {
      console.error('Error create comment: ' + e);
    } finally {
      setIsLoadingUpload(false);
    }
  }

  async function handleCreateReplyComment() {
    setIsLoadingUpload(true);

    try {
      if (activeReplyUser) {
        const uploadImage = async (image: MediaFile) => {
          const wallpaperFile = {
            uri: image.uri,
            fileName: image.fileName,
            fileSize: image.fileSize,
            type: image.type,
            height: image.height,
            width: image.width
          };

          const formData = new FormData();

          const fileWithName = {
            ...wallpaperFile,
            name: wallpaperFile.fileName
          };

          formData.append('image', fileWithName);

          const response = await uploadCommentsImage(formData);

          if (response.data.success) {
            uploadedReplyImageIdsRef.current = response.data.data.id;
          }
        };

        if (mediaFileSend) {
          await uploadImage(mediaFileSend);
        }

        const data: {
          story_id: number;
          comment_id: number;
          content: string;
          image_id?: number;
        } = {
          story_id: storyId,
          content: valueComment,
          comment_id: activeReplyUser?.id
        };

        if (uploadedReplyImageIdsRef?.current) {
          data.image_id = uploadedReplyImageIdsRef.current;
        }

        await createReplyStoryComment(data);
        refetchStoryComments();
        setValueComment('');
        setActiveReplyUser(null);
        setMediaFileSend(null);
        uploadedReplyImageIdsRef.current = null;
        toggleCommentStory();
      }
    } catch (e) {
      console.error('Error create reply comment: ' + e);
    } finally {
      setIsLoadingUpload(false);
    }
  }

  async function handleLikeReplyCommentsToggle(id: number, is_liked: boolean) {
    try {
      if (is_liked) {
        await unlikeStoryComment(id);
      } else {
        await likeStoryComment(id);
      }

      setReplyComments(prevComments => {
        return prevComments.map(comment => ({
          ...comment,
          replies: comment.replies.map(reply => {
            if (reply.comment_id === id) {
              return {
                ...reply,
                is_liked: !reply.is_liked,
                likes_count: reply.is_liked
                  ? reply.likes_count - 1
                  : reply.likes_count + 1
              };
            }
            return reply;
          })
        }));
      });
    } catch (e) {
      console.error('Error toggling like: ' + e);
    }
  }

  function handlePickImages() {
    launchImageLibrary(
      {
        mediaType: 'photo',
        selectionLimit: 1
      },
      response => {
        if (response.didCancel) {
          return;
        }
        if (response.errorCode) {
          console.error('Image picker error: ', response.errorMessage);
          return;
        }

        const asset = response.assets?.[0];
        if (!asset) return;

        const allowedTypes = [
          'image/jpeg',
          'image/png',
          'image/jpg',
          'image/gif',
          'image/webp',
          'image/bmp',
          'image/tiff',
          'image/svg+xml',
          'image/heif'
        ];

        if (!allowedTypes.includes(asset.type || '')) {
          console.warn('Unsupported file type:', asset.type);
          return;
        }

        const selectedFile = {
          id: generateUniqueId(),
          uri: asset.uri || '',
          fileName: asset.fileName || '',
          fileSize: asset.fileSize || 0,
          type: asset.type || '',
          width: asset.width || 0,
          height: asset.height || 0
        };

        setMediaFileSend(selectedFile);

        if (activeEditComment?.comment_media) {
          handleDeleteEditCommentPhoto();
        }
      }
    );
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
          await unlikeStoryComment(id);
        } else {
          await likeStoryComment(id);
        }
        // refetchPostComments();
      }
    } catch (e) {
      console.error('Error toggling like: ' + e);
    }
  }

  async function handleFetchReplyComments(comment_id: number) {
    try {
      const comment = replyComments.find(c => c.comment_id === comment_id);
      const page = comment ? comment.currentPage : 1;

      const newReplies = await fetchReplyStoryComments(comment_id, page);

      if (newReplies.length > 0) {
        setReplyComments(prevComments => {
          const commentIndex = prevComments.findIndex(
            c => c.comment_id === comment_id
          );

          if (commentIndex !== -1) {
            const updatedComments = [...prevComments];

            if (updatedComments[commentIndex]) {
              updatedComments[commentIndex] = {
                ...updatedComments[commentIndex],
                replies: [
                  ...(updatedComments[commentIndex].replies ?? []),
                  ...newReplies
                ],
                currentPage: page + 1
              };
            }

            return updatedComments;
          } else {
            return [
              ...prevComments,
              {
                comment_id: comment_id ?? 0,
                replies: newReplies,
                currentPage: 1
              }
            ];
          }
        });
      }
    } catch (error) {
      console.error('Error fetching comments:', error);
    }
  }

  async function handleLoadMoreReplies(comment_id: number) {
    setVisibleRepliesCount(prev => ({
      ...prev,
      [comment_id]:
        (prev[comment_id] || REPLY_COMMENTS_LIMIT) + REPLY_COMMENTS_LIMIT
    }));

    try {
      const comment = replyComments.find(c => c.comment_id === comment_id);

      if (!comment) {
        return;
      }

      const currentReplies = comment.replies || [];
      const nextPage = comment.currentPage + 1;

      const res = await replyStoryComment(comment_id, nextPage);
      const newReplies = res.data;

      if (Array.isArray(newReplies) && newReplies.length > 0) {
        setReplyComments(prevComments =>
          prevComments.map(c =>
            c.comment_id === comment_id
              ? {
                  ...c,
                  replies: [
                    ...currentReplies,
                    ...newReplies.filter(
                      newReply =>
                        !currentReplies.some(
                          reply => reply.comment_id === newReply.comment_id
                        )
                    )
                  ],
                  currentPage: nextPage
                }
              : c
          )
        );
      } else {
        console.warn(`No new replies found for comment ${comment_id}.`);
      }
    } catch (error) {
      console.error('Error loading more comments:', error);
    }
  }

  async function handleCloseReplyComments(comment_id: number) {
    toggleExpandComment(comment_id);

    setReplyComments(prevComments =>
      prevComments.filter(comment => comment.comment_id !== comment_id)
    );

    setWrapperCommentId(null);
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

  function handleEmojiPicker() {
    setIsEmojiPickerShowing(!isEmojiPickerShowing);

    if (isEmojiPickerShowing) {
      chatInputRef?.current?.focus();
    } else {
      Keyboard.dismiss();
    }
  }

  function handleCloseEmojiWindow() {
    setIsEmojiPickerShowing(false);
  }

  function handleEmojiSelect(emojis: string) {
    if (emojis.startsWith('https://')) {
      activeReplyUser
        ? handleSendReplySticker(emojis)
        : handleSendSticker(emojis);
    } else {
      setValueComment(valueComment + emojis);
    }
  }

  async function handleDeleteComment() {
    try {
      if (activeCommentMenu) {
        await deleteStoryComment(activeCommentMenu?.id);
        await refetchStoryComments();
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

  async function handleSendSticker(url: string) {
    setIsLoadingUpload(true);
    try {
      const data: {
        story_id: number;
        content: string;
      } = {
        story_id: storyId,
        content: `stck/${url}`
      };

      await createStoryComment(data);
      refetchStoryComments();
      setIsEmojiPickerShowing(false);
    } catch (e) {
      console.error('Error send sticker: ' + e);
    } finally {
      setIsLoadingUpload(false);
    }
  }

  async function handleSendReplySticker(url: string) {
    setIsLoadingUpload(true);

    try {
      if (activeReplyUser) {
        const data: {
          story_id: number;
          comment_id: number;
          content: string;
        } = {
          story_id: storyId,
          content: `stck/${url}`,
          comment_id: activeReplyUser?.id
        };

        await createReplyStoryComment(data);
        setActiveReplyUser(null);
        refetchStoryComments();
        setIsEmojiPickerShowing(false);
      }
    } catch (e) {
      console.error('Error send reply sticker: ' + e);
    } finally {
      setIsLoadingUpload(false);
    }
  }

  async function handleEditComment() {
    setIsLoadingUpload(true);
    try {
      if (activeEditComment) {
        const uploadImage = async (image: MediaFile) => {
          const wallpaperFile = {
            uri: image.uri,
            fileName: image.fileName,
            fileSize: image.fileSize,
            type: image.type,
            height: image.height,
            width: image.width
          };

          const formData = new FormData();

          const fileWithName = {
            ...wallpaperFile,
            name: wallpaperFile.fileName
          };

          formData.append('image', fileWithName);

          const response = await uploadCommentsImage(formData);

          if (response.data.success) {
            uploadedImageIdsRef.current = response.data.data.id;
          }
        };

        if (mediaFileSend && !activeEditComment?.comment_media) {
          await uploadImage(mediaFileSend);
        }

        const data: {
          comment_id: number;
          content: string;
          image_id: number | null;
        } = {
          comment_id: activeEditComment?.comment_id,
          content: valueComment,
          image_id: uploadedImageIdsRef.current
            ? uploadedImageIdsRef.current
            : null
        };

        if (uploadedImageIdsRef?.current) {
          data.image_id = uploadedImageIdsRef.current;
        }

        await editStoryComment(data);
        refetchStoryComments();
        setValueComment('');
        setActiveEditComment(null);
        setMediaFileSend(null);
        uploadedImageIdsRef.current = null;

        if (wrapperCommentId) {
          handleCloseReplyComments(wrapperCommentId);
        }
      }
    } catch (e) {
      console.error('Error create comment: ' + e);
    } finally {
      setIsLoadingUpload(false);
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
    setMediaFileSend(null);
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
    if (reason && activeCommentMenu?.comment_id) {
      try {
        const data = {
          content_type: 'STORY_COMMENT',
          content_id: activeCommentMenu?.comment_id,
          report: reason
        };
        await reportPost(data);
        showSuccessToast('Report successfully sent');
        handleCloseReportSheet();
        setActiveCommentMenu(null);
        setIsOpenFilterMenu(false);
      } catch (e) {
        console.log('Error send report: ' + e);
      }
    }
  }

  useEffect(() => {
    if (isSheetOpen) {
      refetchStoryComments();
    }
  }, [sort]);

  useEffect(() => {
    if (data?.pages) {
      const commentsData = data.pages.flatMap(page =>
        Array.isArray(page.comments)
          ? page.comments.map(comment => ({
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
          : []
      );

      const totalComments = data.pages.reduce(
        (total, page) => total + (page.total_comments || 0),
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
    <ActionSheet
      ref={sheetRef}
      height={sheetHeight}
      isLine
      bg='rgba(36, 36, 57, 1)'
      onSheetClose={() => {
        setIsSheetOpen(false);
        customHandleClose();
      }}>
      <Animated.View
        style={{ paddingBottom: keyboardHeight }}
        className='flex-1'>
        <TouchableOpacity
          className={`flex-1 ${
            isEmojiPickerShowing && (IS_IOS ? 'mb-[30px]' : 'mb-[15px]')
          } mx-[-16px]`}
          onPress={handleOnPress}
          activeOpacity={1}>
          <View className='flex-row items-center justify-between relative mx-4 z-50'>
            <Text className='font-sans text-lg font-normal text-lm-primary mt-1'>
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
              st='top-[20px] right-[30px] w-[170px] h-auto z-100'
              data={filtersBtns}
              styles={{ rowGap: 8 }}
            />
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
                <ScrollView
                  className='mt-4 mx-[-8px] -z-10'
                  bounces={false}
                  ref={scrollViewRef}
                  contentContainerStyle={{ paddingBottom: 0, marginBottom: 0 }}
                  onScroll={handleScroll}
                  scrollEventThrottle={16}
                  showsHorizontalScrollIndicator={false}>
                  {comments?.comments.map(item => {
                    const foundReply = replyComments.find(
                      reply => reply.comment_id === item.id
                    );
                    const repliesLength = foundReply
                      ? foundReply.replies.length
                      : 0;

                    return (
                      <View key={item.id}>
                        <TouchableOpacity
                          className='flex-row items-start relative'
                          activeOpacity={1}
                          onLongPress={() => {
                            handleOnLongPress(item);
                          }}
                          onPress={handleOnPress}>
                          <View className='py-4 flex-1'>
                            <View
                              className={`rounded-2xl py-2 px-3 ${
                                activeCommentMenu?.id === item.id && 'bg-gray-2'
                              }`}>
                              <View className='flex-row items-center'>
                                <TouchableOpacity
                                  onPress={() =>
                                    handleRedirectToProfileUser(item.user_id)
                                  }>
                                  <UserAvatar
                                    category={'GRAY'}
                                    className='w-11 h-11'
                                    source={{ uri: item?.user_photo as string }}
                                  />
                                </TouchableOpacity>
                                <TouchableOpacity
                                  className='ml-3'
                                  onPress={() =>
                                    handleRedirectToProfileUser(item.user_id)
                                  }>
                                  <Text className='font-sans text-[12px] font-semibold text-lm-primary'>
                                    {item.nickname}
                                  </Text>
                                  <Text className='font-sans text-[11px] font-normal text-gray-5 mt-[2px]'>
                                    {timeAgo(item.created_at)}
                                  </Text>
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
                                        uri: item.comment_text?.split(
                                          'stck/'
                                        )?.[1],
                                        priority: FastImage.priority.normal
                                      }}
                                      resizeMode={FastImage.resizeMode.cover}
                                    />
                                  ) : (
                                    <CommentTagText
                                      item={item}
                                      handleRedirectToProfileUser={
                                        handleRedirectToProfileUser
                                      }
                                    />
                                  )}
                                </View>
                              )}
                            </View>
                            {/* <AnimatedReplies
                              item={item}
                              expandedComments={expandedComments}
                              visibleRepliesCount={visibleRepliesCount}
                              replyComments={replyComments}
                              setReplyComments={setReplyComments}
                              handleLikeReplyCommentsToggle={
                                handleLikeReplyCommentsToggle
                              }
                              handleRedirectToProfileUser={
                                handleRedirectToProfileUser
                              }
                              handleOnLongPress={handleOnLongPress}
                              handleOnPress={handleOnPress}
                              activeCommentMenu={activeCommentMenu}
                              myCommentsBtns={myCommentsBtns}
                              otherCommentsBtns={otherCommentsBtns}
                            /> */}
                            {item?.reply_count > 0 &&
                              replyComments
                                .find(rc => rc.comment_id === item.id)
                                ?.replies.slice(
                                  0,
                                  visibleRepliesCount[item.id] || 5
                                )
                                .map((reply, index) => (
                                  <ReplyItem
                                    key={index}
                                    reply={reply}
                                    handleLikeReplyCommentsToggle={
                                      handleLikeReplyCommentsToggle
                                    }
                                    handleRedirectToProfileUser={
                                      handleRedirectToProfileUser
                                    }
                                    handleOnLongPress={handleOnLongPress}
                                    handleOnPress={handleOnPress}
                                    activeCommentMenu={activeCommentMenu}
                                    setReplyComments={setReplyComments}
                                    commentId={item.id}
                                    myCommentsBtns={myCommentsBtns}
                                    otherCommentsBtns={otherCommentsBtns}
                                  />
                                ))}
                            <View className='mt-3 flex-row items-center px-3'>
                              {expandedComments.includes(item.id) ? (
                                <View className='flex-row items-center'>
                                  {foundReply &&
                                    item.reply_count > repliesLength && (
                                      <TouchableOpacity
                                        className='flex-row items-center mr-4'
                                        onPress={() =>
                                          handleLoadMoreReplies(item.id)
                                        }>
                                        <Text className='text-gray-16 font-sans text-[11px] font-normal mr-1'>
                                          View other{' '}
                                          {item.reply_count - repliesLength}{' '}
                                          replies
                                        </Text>
                                        <ArrowDownIcon
                                          width={14}
                                          height={14}
                                          color='#717171'
                                        />
                                      </TouchableOpacity>
                                    )}
                                  <TouchableOpacity
                                    className='flex-row items-center mr-4'
                                    onPress={() => {
                                      handleCloseReplyComments(item.id);
                                    }}>
                                    <Text className='text-gray-16 font-sans text-[11px] font-normal mr-1'>
                                      Hide replies
                                    </Text>
                                    <ArrowDownIcon
                                      width={14}
                                      height={14}
                                      color='#717171'
                                    />
                                  </TouchableOpacity>
                                </View>
                              ) : (
                                <View>
                                  {item.reply_count !== 0 && (
                                    <TouchableOpacity
                                      className='flex-row items-center mr-4'
                                      onPress={() => {
                                        toggleExpandComment(item.id);
                                        setVisibleRepliesCount(prev => ({
                                          ...prev,
                                          [item.id]: REPLY_COMMENTS_LIMIT
                                        }));
                                        handleFetchReplyComments(item?.id);
                                      }}>
                                      <Text className='text-gray-16 font-sans text-[11px] font-normal mr-1'>
                                        See replies ({item.reply_count})
                                      </Text>
                                      <ArrowDownIcon
                                        width={14}
                                        height={14}
                                        color='#717171'
                                      />
                                    </TouchableOpacity>
                                  )}
                                </View>
                              )}
                              <TouchableOpacity
                                className='flex-row items-center'
                                onPress={() =>
                                  handleReply(item.id, item.nickname)
                                }>
                                <ReplyIcon color='#717171' />
                                <Text className='text-gray-16 font-sans text-[11px] font-normal ml-1'>
                                  Reply
                                </Text>
                              </TouchableOpacity>
                            </View>
                          </View>
                          <View className='flex-col mt-6 absolute top-1 right-3'>
                            {item?.is_liked ? (
                              <IconButton
                                onPress={() =>
                                  handleLikeCommentsToggle(item?.id)
                                }>
                                <HeartFullIcon />
                              </IconButton>
                            ) : (
                              <IconButton
                                onPress={() =>
                                  handleLikeCommentsToggle(item?.id)
                                }>
                                <HeartIcon />
                              </IconButton>
                            )}
                            <Text className='font-sans text-[14px] font-medium text-lm-primary mt-1 text-center'>
                              {item?.likes_count}
                            </Text>
                          </View>
                          <PopupButtons
                            isOpen={activeCommentMenu?.id === item.id}
                            st='top-[15px] right-[110px] w-[122px] h-auto z-10'
                            data={
                              item?.is_my_comment
                                ? myCommentsBtns
                                : otherCommentsBtns
                            }
                            styles={{ rowGap: 8 }}
                          />
                        </TouchableOpacity>
                      </View>
                    );
                  })}
                  <View ref={targetRef} className='h-[5px]' />
                </ScrollView>
              ) : (
                <TextSecondary className='text-center flex-1'>
                  No results found
                </TextSecondary>
              )}
              {activeReplyUser && (
                <View className='h-[34px] bg-blue-8 w-full rounded-lg flex-row items-center justify-between px-3 mb-1'>
                  <Text className='font-inter text-[14px] font-normal text-gray-5'>
                    Reply to {activeReplyUser?.name}
                  </Text>
                  <IconButton onPress={() => setActiveReplyUser(null)}>
                    <CloseIcon width={16} height={16} />
                  </IconButton>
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
            {mediaFileSend && (
              <View
                className={`flex-row flex-wrap justify-end bg-dm-primary absolute  right-8 -z-10 rounded-md ${
                  activeEditComment
                    ? 'bottom-[45px]'
                    : activeReplyUser
                    ? 'bottom-11'
                    : 'bottom-1'
                }`}>
                <TouchableOpacity
                  key={mediaFileSend.uri}
                  className='h-12 flex-row items-center px-2 border rounded-md border-brdr-primary-lm w-[225px]'>
                  <AttachIcon width={20} height={20} />
                  <View className='flex-1 px-1 pl-[10px]'>
                    <TextPrimary numberOfLines={1} className='text-xs'>
                      {mediaFileSend.fileName}
                    </TextPrimary>
                    <Caption className='uppercase text-[11px]'>
                      {mediaFileSend.type?.split('/')?.[1]}
                    </Caption>
                  </View>
                  <IconButton onPress={() => setMediaFileSend(null)}>
                    <CloseIcon width={16} height={16} />
                  </IconButton>
                </TouchableOpacity>
              </View>
            )}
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
            style={[!isAllowComments && { pointerEvents: 'none' }]}
            className={`mx-4 relative flex-row items-center justify-between bg-primary-bg h-[48px] border border-gray-2 pl-5 ${
              valueComment ? 'pr-[72px]' : 'pr-[72px]'
            } rounded-lg ${
              !isEmojiPickerShowing
                ? IS_IOS
                  ? 'mb-[35px]'
                  : 'mb-[15px]'
                : 'mb-[5px]'
            }`}>
            <View className='flex-row items-center'>
              <IconButton onPress={handleEmojiPicker}>
                <SmileIcon
                  color={isEmojiPickerShowing ? COLORS.lightBlue : '#717171'}
                />
              </IconButton>
              <TextInput
                value={valueComment}
                onChangeText={handleTextChange}
                placeholder='Type comment ...'
                className='font-inter text-sm font-normal text-lm-primary ml-4 mb-1 flex-1 mr-1'
                placeholderTextColor='rgba(255, 255, 255, 0.3)'
                onFocus={handleCloseEmojiWindow}
              />
            </View>
            <View>
              {valueComment || mediaFileSend ? (
                <IconButton
                  className='ml-[32px]'
                  onPress={
                    activeEditComment
                      ? handleEditComment
                      : activeReplyUser
                      ? handleCreateReplyComment
                      : handleCreateComment
                  }>
                  <TelegramIcon />
                </IconButton>
              ) : (
                <View className='flex-row items-center'>
                  <IconButton onPress={handlePickImages}>
                    <ClipIcon />
                  </IconButton>
                  <IconButton className='ml-4'>
                    <MicrophoneIcon />
                  </IconButton>
                </View>
              )}
            </View>
          </View>
          <NoticeModal
            isOpen={isVisibleNotice}
            setIsOpen={setIsVisibleNotice}
            title='Are you sure you want to delete your comment?'
            btnText='Delete comment'
            handleBtnClick={handleDeleteComment}
            type='bad'
          />
          <EmojiOverlay
            state={valueComment}
            setState={setValueComment}
            visible={isEmojiPickerShowing}
            onClose={handleCloseEmojiWindow}
            onSelect={handleEmojiSelect}
            isComments
          />
          <ReportActionSheet
            sheetRef={reportRef}
            handleSendReport={handleSendReport}
          />
        </TouchableOpacity>
      </Animated.View>
    </ActionSheet>
  );
}

export default CommentsStory;
