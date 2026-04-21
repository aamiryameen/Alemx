import React, { useEffect, useState, useRef, useCallback } from 'react';
import {
  Animated,
  Dimensions,
  Easing,
  Image,
  Keyboard,
  PanResponder,
  Text,
  TextInput,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View,
  AppState,
  BackHandler
} from 'react-native';
import Video from 'react-native-video';
import { IS_IOS } from 'lib/constants/platform';
import {
  showErrorToast,
  showSuccessToast,
  showUndoToast
} from 'lib/utils/toast';

import RNFS from 'react-native-fs';
import Sound from 'react-native-sound';
import TrackPlayer, {
  Event,
  State,
  useTrackPlayerEvents
} from 'react-native-track-player';

import { StoriesData, StoryMusic } from 'navigation/screens/add-story';

import UserAvatar from 'components/avatar/user';
import IconButton from 'components/icon-button';
import MenuSheet from 'components/bottom-sheets/menu-sheet';
import useUser from 'store/user';
import MenuSheetButton from 'components/menu-sheet-button';
import { smileData } from 'components/post-controllers/smile-data';
import type { MenuSheetButtonProps } from 'components/menu-sheet-button';
import CommentsStory from 'components/comments/comments-story';
import ReportActionSheet from 'components/report-action-sheet';
import NoticeModal from 'components/NoticeModal';

import { createStoryComment } from 'services/stories/create-story-comment';
import { reactionStory } from 'services/stories/reaction-story';
import { unlikeStory } from 'services/stories/unlike-story';
import { reportPost } from 'services/posts/report-post';
import { deleteStory } from 'services/stories/delete-story';
import useFeedStories from 'services/stories/get-feed-stories';
import { hideStory } from 'services/stories/hide-story';

import { likeStory } from 'services/stories/like-story';

import type { User } from 'types/base/User';
import type { BottomSheetModal } from '@gorhom/bottom-sheet';
import { useRoute, RouteProp, useNavigation } from '@react-navigation/native';

import CloseIcon from 'assets/svgs/closeTiny.svg';
import PlayIcon from 'assets/svgs/play.svg';
import PauseIcon from 'assets/svgs/pause.svg';
import NoValumeIcon from 'assets/svgs/noValume.svg';
import ValumeIcon from 'assets/svgs/valume.svg';
import TelegramIcon from 'assets/svgs/telegram.svg';
import PenIcon from 'assets/svgs/pen.svg';
import ChatIcon from 'assets/svgs/chat-story.svg';
import HeartIcon from 'assets/svgs/heart.svg';
import HeartFullIcon from 'assets/svgs/heartFull.svg';
// import ShareIcon from 'assets/svgs/share-story.svg';
// import DollarBtnIcon from 'assets/svgs/dollarBtn.svg';
// import BtcBtnIcon from 'assets/svgs/btcBtn.svg';
// import ScheduleBtnIcon from 'assets/svgs/scheduleBtn.svg';
import PointsIcon from 'assets/svgs/points.svg';
// import SaveIcon from 'assets/svgs/saved.svg';
import FlagIcon from 'assets/svgs/flag.svg';
import TrashIcon from 'assets/svgs/trash.svg';
import OffEyeIcon from 'assets/svgs/off-eye.svg';
import { unhideStory } from 'services/stories/unhide-story';
import LoadingModal from 'components/modals/loading';
import { LocationDataResponse } from 'types/form/adv-form';
import { fetchShareReelLinkToStory } from 'services/reels/fetch-share-link';
import { ReelTextsData } from 'types/services/reels';
import useCurrentStories from 'services/stories/get-current-stories';
import StoryIcon from 'assets/svgs/search-feed/video.svg';
import { COLORS } from 'lib/colors';
import { trackStoryView } from 'services/stories/analytics';

interface PreviewStoryProps {
  stories: StoriesData;
  setStories: React.Dispatch<React.SetStateAction<StoriesData>>;
  handleClose: () => void;
  release?: boolean;
  preview?: boolean;
  handleBack?: () => void;
  createStory?: () => void;
  user: User | null;
  music: StoryMusic | null;
  customTapLeft?: (value: string) => void;
  customTapRight?: (value: string) => void;
  previewLocation?: LocationDataResponse | null;
  archive?: boolean;
}

interface ActiveStoryData {
  content: {
    path: string;
    isRawPhoto: boolean;
    height: number;
    orientation: string;
    width: number;
    uri: string;
    id: number;
    story_id?: string;
    fileName: string;
    fileSize: number;
    type: string;
    videoUrl?: string;
  };
  text:
    | {
        text: string;
        x: number;
        y: number;
      }[]
    | null;
  type: string;
  totalLikes: number;
  totalComments: number;
  isLiked: boolean;
  location?: null | {
    name: string;
    city: string;
    state: string;
    country: string;
    latitude: number;
    longitude: number;
  };
  allow_comments?: boolean;
}

const MAX_PREVIEW_TIME = 10000;

interface PreviewStoryRouteParams {
  reel?: any;
}

function PreviewStory({
  stories,
  setStories,
  handleClose,
  release = false,
  preview = false,
  handleBack,
  createStory,
  user,
  music,
  customTapLeft,
  customTapRight,
  previewLocation,
  archive = false
}: PreviewStoryProps) {
  const [currentStoryIndex, setCurrentStoryIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [videoDuration, setVideoDuration] = useState<number | null>(null);
  const [isLongPress, setIsLongPress] = useState(false);
  const progressAnim = useRef(new Animated.Value(0)).current;
  const remainingTime = useRef(MAX_PREVIEW_TIME);
  const videoPlayerRef = useRef<any>(null);
  let longPressTimer = useRef<NodeJS.Timeout | null>(null);
  const { user: currentUser } = useUser();
  const [isMuted, setIsMuted] = useState(false);
  const [isLike, setIsLike] = useState(false);
  const [musicPlayer, setMusicPlayer] = useState<Sound | null>(null);
  const activeStory: ActiveStoryData =
    (stories?.content[currentStoryIndex] as unknown as ActiveStoryData) || null;

  const menuSheetRef = useRef<BottomSheetModal>(null);
  const ownerUser = useUser(state => state.user);
  const [isKeyboardVisible, setIsKeyboardVisible] = useState(false);
  const [textComment, setTextComment] = useState('');
  const sheetRef = useRef<BottomSheetModal>(null);
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const reportRef = useRef<BottomSheetModal>(null);
  const [isVisibleNotice, setIsVisibleNotice] = useState(false);
  const [typeNotice, setTypeNotice] = useState<'delete' | 'hide' | null>(null);
  const [windowWidth, setWindowWidth] = useState(
    Dimensions.get('window').width
  );
  const [windowHeight, setWindowHeight] = useState(
    Dimensions.get('window').height
  );
  const [showComments, setShowComments] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const lastMusicUrlRef = useRef<string | null>(null);
  const likeInFlightRef = useRef(false);

  const navigation = useNavigation();
  const route =
    useRoute<RouteProp<{ params: PreviewStoryRouteParams }, 'params'>>();
  const reel = route.params?.reel;

  const reelPreviewImage = reel?.reel_images?.[0]?.images?.image_url;
  const currentStoryUserId = stories?.content?.[currentStoryIndex]?.user?.id as
    | string
    | undefined;
  const { refetch } = useCurrentStories(currentStoryUserId ?? '');

  const isVideo =
    typeof reelPreviewImage === 'string' &&
    (reelPreviewImage.endsWith('.mp4') ||
      reelPreviewImage.endsWith('.mov') ||
      reelPreviewImage.endsWith('.avi') ||
      reelPreviewImage.endsWith('.MP4'));
  const reelPreviewMusic = reel?.reel_music?.[0]?.music?.music_url;

  const handleOpenSheet = useCallback(() => {
    sheetRef.current?.present();
    setIsSheetOpen(true);
  }, []);

  const handleOpenReportSheet = useCallback(() => {
    reportRef.current?.present();
  }, []);

  const handleCloseReportSheet = useCallback(() => {
    if (reportRef?.current) {
      reportRef.current.dismiss();
    }
  }, []);

  function startAnimation(duration: number) {
    remainingTime.current = duration;
    Animated.timing(progressAnim, {
      toValue: 1,
      duration,
      easing: Easing.linear,
      useNativeDriver: false
    }).start(({ finished }) => {
      if (finished) {
        if (currentStoryIndex < stories?.content?.length - 1) {
          stopMusic();
          setCurrentStoryIndex(currentStoryIndex + 1);
          progressAnim.setValue(0);
          setVideoDuration(null);
        } else {
          stopMusic();
          progressAnim.setValue(1);
          customTapRight && customTapRight(user?.id as string);
        }
      }
    });
  }

  async function getPathFromUri(uri: string) {
    if (uri.startsWith('content://')) {
      const destPath = `${
        RNFS.TemporaryDirectoryPath
      }/${new Date().getTime()}.mp3`;
      await RNFS.copyFile(uri, destPath);
      return destPath;
    }
    return uri;
  }

  useTrackPlayerEvents([Event.PlaybackQueueEnded], async event => {
    if (
      event.type === Event.PlaybackQueueEnded &&
      (reelPreviewMusic || music?.uri)
    ) {
      await TrackPlayer.seekTo(0);
      await TrackPlayer.play();
    }
  });

  const playMusic = useCallback(
    async (story: any, customMusicUrl?: string) => {
      const url = customMusicUrl || music?.uri;
      if (!url) return;
      if (lastMusicUrlRef.current === url) return; // не дублюємо
      lastMusicUrlRef.current = url;
      await TrackPlayer.reset();
      await TrackPlayer.add({
        id: url,
        url,
        title: 'Story Music',
        artist: ''
      });
      await TrackPlayer.play();
    },
    [music]
  );

  async function stopMusic() {
    await TrackPlayer.stop();
    lastMusicUrlRef.current = null;
  }

  async function stopAllMusic() {
    await stopMusic();
  }

  function syncMusicWithVideo(isPlaying: boolean) {
    if (isPlaying) {
      TrackPlayer.play();
    } else {
      TrackPlayer.pause();
    }
  }

  function handlePressIn() {
    longPressTimer.current = setTimeout(() => {
      setIsPaused(true);
      setIsLongPress(true);
      progressAnim.stopAnimation();
      syncMusicWithVideo(false);
    }, 200);
  }

  function handlePressOut() {
    if (longPressTimer.current) clearTimeout(longPressTimer.current);

    if (isLongPress) {
      setIsPaused(false);
      setIsLongPress(false);
      startAnimation(remainingTime.current);
      syncMusicWithVideo(true);
    }
  }

  function playVideoAndMusic() {
    setIsPaused(false);
    TrackPlayer.play();
  }

  async function handleTapLeft() {
    if (!isLongPress) {
      await stopMusic();
      if (currentStoryIndex > 0) {
        setCurrentStoryIndex(prevIndex => prevIndex - 1);
        progressAnim.setValue(0);
        setVideoDuration(null);
        await playMusic(stories.content[currentStoryIndex - 1]);
        playVideoAndMusic();
      } else {
        progressAnim.setValue(0);
        startAnimation(videoDuration ? videoDuration * 1000 : MAX_PREVIEW_TIME);
        await playMusic(activeStory);
        playVideoAndMusic();
        customTapLeft && customTapLeft(user?.id as string);
      }
      videoPlayerRef.current?.seek(0);
    }
  }

  async function handleTapRight() {
    if (!isLongPress) {
      await stopMusic();

      if (currentStoryIndex < stories.content.length - 1) {
        setCurrentStoryIndex(prevIndex => prevIndex + 1);
        progressAnim.setValue(0);
        setVideoDuration(null);
        await playMusic(stories.content[currentStoryIndex + 1]);
        playVideoAndMusic();
      } else {
        progressAnim.setValue(1);
        customTapRight && customTapRight(user?.id as string);
      }
    }
  }

  function renderStoryContent() {
    if (!activeStory || !activeStory.content) return null;

    const isStoryVideo =
      (typeof activeStory.content.uri === 'string' ||
        typeof activeStory.content.videoUrl === 'string') &&
      (activeStory.content.uri.endsWith('.mp4') ||
        activeStory.content.uri.endsWith('.mov') ||
        activeStory.content.uri.endsWith('.avi') ||
        activeStory.content.videoUrl?.endsWith('.mp4') ||
        activeStory.content.videoUrl?.endsWith('.mov') ||
        activeStory.content.videoUrl?.endsWith('.avi'));

    const uri =
      activeStory.content.uri && activeStory.content.uri !== ''
        ? activeStory.content.uri.startsWith('/')
          ? activeStory.content.uri.startsWith('file://')
            ? activeStory.content.uri
            : `file://${activeStory.content.uri}`
          : activeStory.content.uri
        : activeStory.content.videoUrl || '';

    if (isStoryVideo && !uri) {
      return <Text className='text-white text-center'>No video</Text>;
    }

    return isStoryVideo ? (
      <Video
        ref={videoPlayerRef}
        source={{ uri: uri }}
        style={{ width: windowWidth, height: windowHeight }}
        resizeMode='cover'
        repeat={false}
        paused={isPaused}
        onLoad={data => {
          setVideoDuration(data.duration);
          videoPlayerRef.current?.seek(0);
        }}
        onProgress={() => syncMusicWithVideo(!isPaused)}
        volume={music ? 0 : isMuted ? 0 : 1}
        onError={error => console.error('Video error:', error)}
      />
    ) : (
      <Image
        source={{ uri: uri }}
        style={{
          width: windowWidth,
          height: windowHeight,
          resizeMode: 'cover'
        }}
      />
    );
  }

  function togglePause() {
    if (!isPaused) {
      longPressTimer.current = setTimeout(() => {
        setIsPaused(true);
        setIsLongPress(true);
        progressAnim.stopAnimation();
        syncMusicWithVideo(false);
      }, 200);
    } else {
      if (longPressTimer.current) clearTimeout(longPressTimer.current);

      if (isLongPress) {
        setIsPaused(false);
        setIsLongPress(false);
        startAnimation(remainingTime.current);
        syncMusicWithVideo(true);
      }
    }
  }

  function handleLike() {
    setIsLike(!isLike);
  }

  // function renderComments() {
  //   if (!activeStory || !activeStory.text) return null;

  //   return activeStory.text.map((comment, index) => {
  //     const panResponder = PanResponder.create({
  //       onStartShouldSetPanResponder: () => true,
  //       onPanResponderMove: (_, gestureState) => {
  //         if (release) {
  //           return;
  //         }
  //         updateCommentPosition(index, gestureState.dx, gestureState.dy);
  //       },
  //       onPanResponderRelease: () => {
  //         saveCommentPosition(index);
  //       }
  //     });

  //     return (
  //       <Text
  //         key={index}
  //         {...panResponder.panHandlers}
  //         style={{
  //           position: 'absolute',
  //           left: `${comment.x}%`,
  //           top: `${comment.y}%`,
  //           zIndex: 1
  //         }}
  //         className='font-inter text-[24px] font-medium text-lm-primary'>
  //         {comment.text}
  //       </Text>
  //     );
  //   });
  // }

  function renderComments() {
    if (!activeStory || !activeStory.text || !showComments) return null;

    // Track used positions to detect overlaps
    //@ts-ignore
    const usedPositions = [];

    return (
      <View
        style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }}>
        {activeStory.text.map((comment, index) => {
          const panResponder = PanResponder.create({
            onStartShouldSetPanResponder: () => true,
            onPanResponderMove: (_, gestureState) => {
              if (release) return;
              updateCommentPosition(index, gestureState.dx, gestureState.dy);
            },
            onPanResponderRelease: () => {
              saveCommentPosition(index);
            }
          });

          // --- prevent overlapping ---
          let top = comment.y;
          let left = comment.x;
          const threshold = 3; // percentage difference threshold
          const overlap = usedPositions.find(
            p =>
              Math.abs(p.x - left) < threshold &&
              Math.abs(p.y - top) < threshold
          );

          if (overlap) {
            top += threshold; // shift down a bit
          }
          usedPositions.push({ x: left, y: top });
          // --------------------------------

          return (
            <Text
              key={index}
              {...panResponder.panHandlers}
              style={{
                position: 'absolute',
                left: `${left}%`,
                top: `${top}%`,
                zIndex: 2,
                transform: [{ translateX: -10 }, { translateY: -10 }]
              }}
              className='font-inter text-[24px] font-medium text-lm-primary'>
              {comment.text}
            </Text>
          );
        })}
      </View>
    );
  }

  function updateCommentPosition(index: number, dx: number, dy: number) {
    if (!stories) {
      console.error('Stories is undefined or null');
      return;
    }

    const updatedStories = { ...stories };

    if (
      !updatedStories.content[0]?.text ||
      !updatedStories.content[0].text[index]
    ) {
      console.error('Invalid comment index');
      return;
    }

    const comment = updatedStories.content[0].text[index];
    const MIN_Y = 8;
    const MAX_Y = 97;
    const MAX_X = 90;

    const newX = Math.min(
      MAX_X,
      Math.max(0, comment.x + (dx / windowWidth) * 100)
    );
    const newY = Math.min(
      MAX_Y,
      Math.max(MIN_Y, comment.y + (dy / windowHeight) * 100)
    );

    const updatedComment = { ...comment, x: newX, y: newY };
    updatedStories.content[0].text[index] = updatedComment;

    setStories(updatedStories);
  }

  function saveCommentPosition(index: number) {
    if (!stories) {
      console.error('Stories is undefined or null');
      return;
    }

    if (!stories.content[0]?.text || !stories.content[0].text[index]) {
      console.error('Invalid comment index');
      return;
    }

    const comment = stories.content[0].text[index];
  }

  const storyBtns: MenuSheetButtonProps[] =
    user?.user_id == ownerUser?.id
      ? [
          {
            icon: <TrashIcon color='#717171' />,
            text: 'Delete',
            onPress: () => {
              setIsVisibleNotice(true);
              setTypeNotice('delete');
            }
          }
        ]
      : [
          {
            icon: <FlagIcon />,
            text: 'Report',
            onPress: () => handleOpenReportSheet()
          },
          {
            icon: <OffEyeIcon color='#717171' />,
            text: 'Hide',
            onPress: () => {
              setIsVisibleNotice(true);
              setTypeNotice('hide');
            }
          }
        ];

  async function handlePressPublish() {
    await stopMusic();

    if (createStory && !stories?.is_reel && !reel) {
      createStory();
    } else if (stories?.is_reel) {
      setIsLoading(true);
      try {
        const res = await fetchShareReelLinkToStory({
          reel_id: stories.id,
          x_coordinate:
            Number(stories?.content[0]?.text?.[0]?.x) ||
            Number(reel?.reel_images?.[0]?.texts?.[0]?.x_align) ||
            0,
          y_coordinate:
            Number(stories?.content[0]?.text?.[0]?.y) ||
            Number(reel?.reel_images?.[0]?.texts?.[0]?.y_align) ||
            0,
          additional_text:
            stories?.content[0]?.text?.[0]?.text ||
            reel?.reel_images?.[0]?.texts?.[0]?.text ||
            ''
        });

        if (res && res.data) {
          showSuccessToast('Your reel has been added to stories.');
        }
      } catch (error) {
        console.log('error', error.response.data);
        const serverError = error?.response?.data?.error;
        const userFriendlyMessage =
          serverError === 'CouldNotShareReelToStory'
            ? 'Unable to share reel to story. Please try again later.'
            : 'Failed to share reel to story. Please try again.';

        console.log('Server error:', serverError);
        showErrorToast(userFriendlyMessage);
        setIsLoading(false);
      } finally {
        setIsLoading(false);
        navigation.navigate('BottomTabs', {
          screen: 'HomeStack',
          params: {
            screen: 'Home'
          }
        });
      }
      return;
    } else if (!stories) {
      setIsLoading(true);
      try {
        const res = await fetchShareReelLinkToStory({
          reel_id: reel.reel_id,
          x_coordinate:
            Number(reel?.reel_images?.[0]?.texts?.[0]?.x_align) || 0,
          y_coordinate:
            Number(reel?.reel_images?.[0]?.texts?.[0]?.y_align) || 0,
          additional_text: reel?.reel_images?.[0]?.texts?.[0]?.text || ''
        });
        if (res && res.data) {
          showSuccessToast('Your reel has been added to stories.');
          setIsLoading(false);
          navigation.navigate('BottomTabs', {
            screen: 'HomeStack',
            params: {
              screen: 'Home'
            }
          });
        }
      } catch (error) {
        console.log('error', error.response.data);
        const serverError = error?.response?.data?.error;
        const userFriendlyMessage =
          serverError === 'CouldNotShareReelToStory'
            ? 'Unable to share reel to story. Please try again later.'
            : 'Failed to share reel to story. Please try again.';

        showErrorToast(userFriendlyMessage);
      } finally {
        setIsLoading(false);
      }
    }
  }

  async function handleDeleteStory() {
    try {
      if (activeStory?.content) {
        await deleteStory(activeStory?.content?.story_id as string);

        setIsVisibleNotice(false);
        setTypeNotice(null);
        showSuccessToast('Story successfully deleted');
        handleClose();
      }
    } catch (e) {
      console.error('Error delete story: ' + JSON.stringify(e, null, 2));
    }
  }

  async function handleHideStory() {
    try {
      if (activeStory?.content?.id) {
        await hideStory(activeStory?.content?.id);
        setIsVisibleNotice(false);
        showUndoToast({
          text2: 'Cancel hide story',
          onPress: () => handleUnHideStory(activeStory?.content?.id),
          visibilityTime: 5000
        });
        handleCloseMenuSheet();

        await stopMusic();
        if (currentStoryIndex < stories.content.length - 1) {
          setCurrentStoryIndex(prevIndex => prevIndex + 1);
          progressAnim.setValue(0);
          setVideoDuration(null);
          await playMusic(stories.content[currentStoryIndex + 1]);
        } else {
          progressAnim.setValue(1);
          customTapRight && customTapRight(user?.id as string);
        }
      }
    } catch (e) {
      console.error('Error delete story: ' + JSON.stringify(e, null, 2));
    }
  }

  async function handleUnHideStory(id: number) {
    try {
      if (activeStory?.content?.id) {
        await unhideStory(activeStory?.content?.id);
        setIsVisibleNotice(false);
        showSuccessToast(`Story successfully opened`);
      }
    } catch (e) {
      console.error('Error delete story: ' + JSON.stringify(e, null, 2));
    }
  }

  const handleMenuPress = useCallback(() => {
    menuSheetRef.current?.present();
    setIsSheetOpen(true);
    if (Keyboard.isVisible()) {
      Keyboard.dismiss();
    }
  }, []);

  const handleCloseMenuSheet = useCallback(() => {
    if (menuSheetRef?.current) {
      menuSheetRef.current.dismiss();
    }
  }, []);

  function handleKeyboardClose() {
    if (Keyboard.isVisible()) {
      Keyboard.dismiss();
    }
    setIsKeyboardVisible(false);
    handlePressOut();
  }

  function handleChangeText(value: string) {
    setTextComment(value);
  }

  async function handleCreateComment() {
    try {
      if (textComment) {
        const data: {
          story_id: number;
          content: string;
          image_id?: number;
        } = {
          story_id: parseFloat(activeStory?.content?.id as unknown as string),
          content: textComment
        };

        await createStoryComment(data);
        showSuccessToast(`You've successfully left a comment on the story`);
        setTextComment('');
        handleKeyboardClose();
      }
    } catch (e) {
      console.error('Error create comment: ' + e);
    }
  }

  async function handleClickReaction(smile: string) {
    if (activeStory) {
      try {
        const data: {
          story_id: number;
          reaction: string;
        } = {
          story_id: activeStory?.content?.id,
          reaction: smile
        };

        await reactionStory(data);
        handleKeyboardClose();
      } catch (e) {
        console.log('Error reaction story: ' + e);
      }
    }
  }

  function toggleCommentStory() {
    const currentStory = stories.content.find(
      story => Number(story.content.id) === activeStory.content.id
    );

    if (currentStory) {
      currentStory.totalComments += 1;

      setStories((prevStories: StoriesData) => {
        const updatedContent = prevStories.content.map(story =>
          story.content.id === currentStory.content.id ? currentStory : story
        );

        return {
          ...prevStories,
          content: updatedContent,
          id: prevStories.id,
          file: prevStories.file,
          date: prevStories.date,
          totalLikes: prevStories.totalLikes,
          totalComments: prevStories.totalComments,
          isLiked: prevStories.isLiked
        } as StoriesData;
      });
    }
  }

  async function handleLikeStory() {
    if (!activeStory) return;

    const key = activeStory.content.id;
    const apiId = String(activeStory.content.id);
    const wasLiked = !!activeStory.isLiked;

    setStories(prev => {
      const content = prev.content.map(s =>
        s.content.id === key
          ? {
              ...s,
              isLiked: !s.isLiked,
              totalLikes: s.isLiked
                ? (s.totalLikes || 0) - 1
                : (s.totalLikes || 0) + 1
            }
          : s
      );
      return { ...prev, content } as StoriesData;
    });

    try {
      if (wasLiked) {
        await unlikeStory(apiId);
      } else {
        await likeStory(apiId);
      }
      // Optional: background refresh without UI flicker
      // setTimeout(() => refetch?.(), 250);
    } catch (e) {
      setStories(prev => {
        const content = prev.content.map(s =>
          s.content.id === key
            ? {
                ...s,
                isLiked: !s.isLiked,
                totalLikes: s.isLiked
                  ? (s.totalLikes || 0) - 1
                  : (s.totalLikes || 0) + 1
              }
            : s
        );
        return { ...prev, content } as StoriesData;
      });

      console.log('Error reaction story:', e);
    }
  }

  // useEffect(() => {
  //   syncMusicVolume();
  // }, [isMuted]);

  useEffect(() => {
    return () => {
      stopMusic();
    };
  }, []);

  useEffect(() => {
    const keyboardDidShowListener = Keyboard.addListener(
      'keyboardDidShow',
      () => {
        setIsKeyboardVisible(true);
        handlePressIn();
      }
    );

    return () => {
      keyboardDidShowListener.remove();
    };
  }, []);

  useEffect(() => {
    const subscription = AppState.addEventListener('change', nextAppState => {
      if (nextAppState === 'background' || nextAppState === 'inactive') {
        TrackPlayer.pause();
        setIsPaused(true);
        progressAnim.stopAnimation();
      }
    });
    const backSub = BackHandler.addEventListener('hardwareBackPress', () => {
      TrackPlayer.pause();
      setIsPaused(true);
      progressAnim.stopAnimation();

      return false;
    });
    return () => {
      subscription.remove();
      backSub.remove();
    };
  }, []);

  async function handleSendReport(reason: string) {
    if (reason && activeStory?.content?.id) {
      try {
        const data = {
          content_type: 'STORY',
          content_id: activeStory?.content?.id,
          report: reason
        };
        await reportPost(data);
        showSuccessToast('Report successfully sent');
        handleCloseMenuSheet();
        handleCloseReportSheet();
      } catch (e) {
        console.log('Error send report: ' + e);
      }
    }
  }

  useEffect(() => {
    if (isSheetOpen) {
      handlePressIn();
    } else {
      handlePressOut();
    }
  }, [isSheetOpen]);

  useEffect(() => {
    const onChange = ({ window }) => {
      setWindowWidth(window.width);
      setWindowHeight(window.height);
    };

    const subscription = Dimensions.addEventListener('change', onChange);

    return () => subscription.remove();
  }, []);

  useEffect(() => {
    setShowComments(false);
    const timer = setTimeout(() => {
      setShowComments(true);
    }, 25);

    return () => clearTimeout(timer);
  }, [currentStoryIndex]);
  useEffect(() => {
    const playReelMusic = async () => {
      if (reelPreviewMusic) {
        await playMusic(null, reelPreviewMusic);
      }
    };
    playReelMusic();
  }, [reelPreviewMusic, playMusic]);

  const handleViewStory = async (storyId: string) => {
    try {
      const res = await trackStoryView(String(storyId));
    } catch (e) {
      console.log('Error track story view: ' + e);
    }
  };

  useEffect(() => {
    if (
      activeStory?.content?.story_id &&
      user?.user_id !== ownerUser?.user_id
    ) {
      handleViewStory(activeStory?.content?.story_id as unknown as string);
    }
  }, [activeStory?.content?.story_id, user?.user_id, ownerUser?.user_id]);

  useEffect(() => {
    const manageMusic = async () => {
      if (!activeStory) return;
      const url = reelPreviewMusic || music?.uri;
      if (url) {
        await playMusic(activeStory, url);
        playVideoAndMusic();
      }
      const isStoryVideo =
        typeof activeStory.content.uri === 'string' &&
        (activeStory.content.uri.endsWith('.mp4') ||
          activeStory.content.uri.endsWith('.mov') ||
          activeStory.content.uri.endsWith('.avi'));
      const duration =
        isStoryVideo && videoDuration ? videoDuration * 1000 : MAX_PREVIEW_TIME;
      startAnimation(duration);
    };
    manageMusic();
    return () => {
      stopMusic();
      progressAnim.stopAnimation();
    };
  }, [currentStoryIndex, videoDuration, playMusic, reelPreviewMusic, music]);

  useEffect(() => {
    const len = stories?.content?.length ?? 0;
    if (len === 0) return;
    if (currentStoryIndex > len - 1) {
      setCurrentStoryIndex(len - 1);
    }
  }, [stories?.content?.length]);

  function createStoryFromReel(reel: any) {
    const storiesObj = {
      id: reel.reel_id || reel.id || Date.now().toString(),
      is_reel: true,
      content: (reel.reel_images || []).map((img: any) => ({
        content: {
          id: img.image_id?.toString() || Date.now().toString(),
          uri: img.images?.image_url || '',
          isRawPhoto: false,
          height: img.images?.height || 0,
          orientation: 'portrait',
          width: img.images?.width || 0,
          fileName: img.images?.fileName || '',
          fileSize: img.images?.fileSize || 0,
          type: img.images?.type || '',
          videoUrl: img.video_url || ''
        },
        text: img.texts || null,
        type: 'upload'
      })),
      date: reel.created || new Date().toISOString(),
      file: null
    };
    setStories(storiesObj);
  }

  function renderTexts(texts: ReelTextsData[]) {
    if (!texts) return null;

    return texts.map((text, index) => {
      const panResponder = PanResponder.create({
        onStartShouldSetPanResponder: () => true
      });

      return (
        <Text
          key={index}
          {...panResponder.panHandlers}
          style={{
            left: text.x_align ? `${text.x_align}%` : `${text.x}%`,
            top: text.y_align ? `${text.y_align}%` : `${text.y}%`,
            color: text.color_hex,
            backgroundColor: text.background_hex,
            borderRadius: 8,
            overflow: 'hidden',
            fontSize: text.size,
            fontFamily: text.font_family
          }}
          className='font-inter font-medium text-lm-primary absolute z-10  p-2'>
          {text.text}
        </Text>
      );
    });
  }

  return isLoading ? (
    <LoadingModal />
  ) : (
    <View className='relative flex-1'>
      <>
        {reelPreviewImage &&
          (isVideo ? (
            <Video
              source={{ uri: reelPreviewImage }}
              className='w-full h-full'
              resizeMode='cover'
              paused={isPaused}
            />
          ) : (
            <Image
              source={{ uri: reelPreviewImage }}
              className='w-full h-full'
            />
          ))}
        {renderTexts(reel?.reel_images?.[0]?.texts as ReelTextsData[])}
      </>
      {isKeyboardVisible && (
        <TouchableOpacity
          activeOpacity={1}
          onPress={handleKeyboardClose}
          className='w-full h-full absolute bg-[#00000059] z-40 justify-center items-center'>
          <View className='flex-row flex-wrap mx-[65px]'>
            {smileData.map((item, index) => (
              <TouchableOpacity
                key={index}
                onPress={() => handleClickReaction(item)}>
                <Text className='text-[24px] m-2'>{item}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </TouchableOpacity>
      )}
      {renderStoryContent()}

      <View
        className={`absolute ${
          IS_IOS
            ? 'top-[50px]'
            : preview
            ? 'top-[0px]'
            : release
            ? 'top-[40px]'
            : 'top-[0px]'
        } left-0 right-0 mx-4 flex-row justify-between mt-2`}
        style={{
          columnGap: 16
        }}>
        <View className='flex-row w-full justify-between gap-1'>
          {stories?.content?.map((_, index) => (
            <View
              key={index}
              className='bg-gray-8 h-1 rounded-[20px] overflow-hidden'
              style={{
                flex: 1
              }}>
              <Animated.View
                style={{
                  height: '100%',
                  width:
                    index === currentStoryIndex
                      ? progressAnim.interpolate({
                          inputRange: [0, 1],
                          outputRange: ['0%', '100%']
                        })
                      : '100%',
                  backgroundColor:
                    index === currentStoryIndex
                      ? 'rgba(193, 27, 23, 1)'
                      : index < currentStoryIndex
                      ? 'rgba(193, 27, 23, 1)'
                      : 'rgba(135, 136, 137, 1)'
                }}
              />
            </View>
          ))}
        </View>
      </View>
      <TouchableWithoutFeedback
        onPress={handleTapLeft}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}>
        <View
          style={{
            position: 'absolute',
            top: 0,
            bottom: 0,
            left: 0,
            width: '50%'
          }}
        />
      </TouchableWithoutFeedback>
      <TouchableWithoutFeedback
        onPress={handleTapRight}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}>
        <View
          style={{
            position: 'absolute',
            top: 0,
            bottom: 0,
            right: 0,
            width: '50%'
          }}
        />
      </TouchableWithoutFeedback>

      <View
        className={`absolute ${
          IS_IOS
            ? 'top-[81px]'
            : preview
            ? 'top-[31px]'
            : release
            ? 'top-[71px]'
            : 'top-[31px]'
        } right-4 flex-row items-center`}
        style={{ columnGap: 16 }}>
        <IconButton
          onPress={() => {
            setIsMuted(!isMuted);
            TrackPlayer.setVolume(isMuted ? 1 : 0);
          }}>
          {isMuted ? <NoValumeIcon /> : <ValumeIcon />}
        </IconButton>
        <IconButton onPress={togglePause}>
          {!isPaused ? <PauseIcon /> : <PlayIcon />}
        </IconButton>
        <IconButton
          onPress={() => {
            stopMusic();
            if (reel) {
              navigation.navigate('BottomTabs', {
                screen: 'ReelsStack'
              });
            } else {
              handleBack ? handleBack() : handleClose();
            }
          }}>
          <CloseIcon />
        </IconButton>
      </View>
      <View
        className={`absolute ${
          IS_IOS
            ? 'top-[81px]'
            : preview
            ? 'top-[31px]'
            : release
            ? 'top-[71px]'
            : 'top-[31px]'
        } left-4 flex-row items-center`}>
        <UserAvatar
          category={'GRAY'}
          className='w-10 h-10'
          source={{ uri: user?.profile_photo }}
        />
        <View className='ml-2'>
          <Text className='font-inter text-base font-medium text-lm-primary'>
            {user?.nickname || ''}
          </Text>
          {previewLocation ? (
            <Text className='font-inter text-xs font-normal text-gray-5'>
              {previewLocation?.address.city} {previewLocation?.address.country}
            </Text>
          ) : (
            <>
              {activeStory?.location && (
                <Text className='font-inter text-xs font-normal text-gray-5'>
                  {activeStory?.location?.city} {activeStory?.location?.country}
                </Text>
              )}
            </>
          )}
        </View>
      </View>
      {release && (
        <>
          <View
            className={`absolute flex-row justify-between items-end w-full px-4 ${
              IS_IOS
                ? ownerUser?.id != user?.user_id || archive
                  ? 'bottom-[110px]'
                  : 'bottom-[50px]'
                : ownerUser?.id != user?.user_id
                ? 'bottom-[180px]'
                : 'bottom-[30px]'
            }`}>
            <View>
              {user?.id == ownerUser?.id ? (
                <IconButton className={` rotate-90`} onPress={handleMenuPress}>
                  <PointsIcon color='white' />
                </IconButton>
              ) : (
                <IconButton className={` rotate-90`} onPress={handleMenuPress}>
                  <PointsIcon color='white' />
                </IconButton>
              )}
            </View>
            <View>
              <View>
                {user?.user_id !== currentUser?.user_id && (
                  <TouchableOpacity
                    className='flex-col items-center relative mt-5'
                    onPress={handleLikeStory}>
                    {activeStory?.isLiked ? (
                      <HeartFullIcon width={37} height={34} />
                    ) : (
                      <HeartIcon width={37} height={34} />
                    )}
                    <Text className='font-inter text-[13px] font-medium text-lm-primary mt-1'>
                      {activeStory?.totalLikes || 0}
                    </Text>
                  </TouchableOpacity>
                )}
                <TouchableOpacity
                  className='flex-col items-center mt-4'
                  onPress={handleOpenSheet}>
                  <ChatIcon />
                  <Text className='font-inter text-[13px] font-medium text-lm-primary mt-1'>
                    {activeStory?.totalComments || 0}
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
          {archive && (
            <View
              style={{ backgroundColor: COLORS.primaryBg }}
              className='w-full h-[95px] absolute bottom-0 left-0 z-1000 px-5 pt-3'>
              <TouchableOpacity
                style={{ backgroundColor: 'rgba(255, 255, 255, 0.1)' }}
                className='flex-col items-center rounded-xl p-[11px]'
                onPress={async () => {
                  await TrackPlayer.pause();
                  setIsPaused(true);

                  progressAnim.stopAnimation();
                  navigation.navigate('StoryStats', {
                    storyId: stories.story_id
                  });
                }}>
                <Text className='text-[15px] h-[21px] font-regular text-lm-primary'>
                  Statistics
                </Text>
              </TouchableOpacity>
            </View>
          )}
        </>
      )}
      {!release && (
        <TouchableOpacity
          className={`${
            IS_IOS ? 'bottom-[176px]' : 'bottom-[146px]'
          } absolute left-4 flex-row items-center`}
          onPress={() => {
            if (reel) {
              createStoryFromReel(reel);
            }
            handleClose();
          }}>
          <PenIcon color='white' />
          <Text className='font-inter text-xs font-normal text-lm-primary'>
            Edit Story
          </Text>
        </TouchableOpacity>
      )}
      <View
        className={`absolute ${
          IS_IOS ? 'bottom-[42px]' : 'bottom-3'
        } left-0 w-full`}>
        {release && ownerUser?.id != user?.user_id && (
          <View className='flex-row items-center justify-between bg-primary-bg h-[51px] border border-gray-2 mx-4 px-5 rounded-lg z-50'>
            <TextInput
              placeholder='Type comment ...'
              className='font-inter text-sm font-normal w-[200px] text-lm-primary flex-1 mr-2'
              placeholderTextColor='background: rgba(255, 255, 255, 0.3)'
              value={textComment}
              onChangeText={handleChangeText}
              secureTextEntry={false}
            />
            <IconButton onPress={handleCreateComment}>
              <TelegramIcon />
            </IconButton>
          </View>
        )}
        {!release && (
          <TouchableOpacity
            className='bg-red-1 rounded-lg justify-center items-center h-[49px] mx-4 mt-4'
            onPress={handlePressPublish}>
            <Text className='font-inter text-sm font-semibold text-lm-primary'>
              PUBLISH
            </Text>
          </TouchableOpacity>
        )}
        {!release && (
          <TouchableOpacity
            className=' border border-lm-primary rounded-lg justify-center items-center h-[49px] mx-4  mt-2'
            onPress={() => {
              stopMusic();
              if (reel) {
                navigation.navigate('BottomTabs', {
                  screen: 'ReelsStack'
                });
              } else {
                handleBack ? handleBack() : handleClose();
              }
            }}>
            <Text className='font-inter text-sm font-semibold text-lm-primary'>
              BACK
            </Text>
          </TouchableOpacity>
        )}
      </View>
      {/* {release && ownerUser?.id != user?.id && (
        <View
          className={`absolute right-4 ${
            IS_IOS ? 'bottom-[110px]' : 'bottom-[90px]'
          }`}>
          {user?.id === ownerUser?.id ? (
            <View className='flex flex-row items-center h-[41px] px-3 bg-gray-7 rounded-xl'>
              <TouchableOpacity>
                <DollarBtnIcon color='rgba(255, 199, 0, 1)' />
              </TouchableOpacity>
              <View className='w-[1px] h-6 bg-blue-2 mx-3' />
              <TouchableOpacity>
                <BtcBtnIcon />
              </TouchableOpacity>
              <View className='w-[1px] h-6 bg-blue-2 mx-3' />
              <TouchableOpacity>
                <ScheduleBtnIcon />
              </TouchableOpacity>
            </View>
          ) : (
            <View className='flex flex-row items-center h-[41px] px-3 bg-gray-7 rounded-xl'>
              <TouchableOpacity>
                <DollarBtnIcon color='rgba(255, 199, 0, 1)' />
              </TouchableOpacity>
              <View className='w-[1px] h-6 bg-blue-2 mx-3' />
              <TouchableOpacity>
                <BtcBtnIcon />
              </TouchableOpacity>
              <View className='w-[1px] h-6 bg-blue-2 mx-3' />
              <TouchableOpacity>
                <ScheduleBtnIcon />
              </TouchableOpacity>
            </View>
          )}
        </View>
      )} */}

      {release && (
        <MenuSheet
          ref={menuSheetRef}
          height={storyBtns.length * 50}
          onSheetClose={() => setIsSheetOpen(false)}>
          {storyBtns.map(btn => (
            <MenuSheetButton
              key={btn.text}
              icon={btn.icon}
              text={btn.text}
              onPress={btn.onPress}
            />
          ))}
        </MenuSheet>
      )}
      {renderComments()}
      <CommentsStory
        sheetRef={sheetRef}
        storyId={parseFloat(activeStory?.content?.id as unknown as string)}
        isSheetOpen={isSheetOpen}
        setIsSheetOpen={setIsSheetOpen}
        customHandleClose={handleKeyboardClose}
        isAllowComments={activeStory?.allow_comments as boolean}
        toggleCommentStory={toggleCommentStory}
      />
      <ReportActionSheet
        sheetRef={reportRef}
        handleSendReport={handleSendReport}
      />
      <NoticeModal
        isOpen={isVisibleNotice}
        setIsOpen={setIsVisibleNotice}
        title={
          typeNotice === 'delete'
            ? 'You are going to delete your story. Are you sure?'
            : 'You are going to hide this story. Are you sure?'
        }
        btnText={typeNotice === 'delete' ? 'DELETE' : 'HIDE'}
        handleBtnClick={
          typeNotice === 'delete' ? handleDeleteStory : handleHideStory
        }
        type='bad'
      />
      <View className='w-full h-[50px] bg-red-500 absolute top-0 left-0 z-50'></View>
    </View>
  );
}

export default PreviewStory;

