import React, {
  useCallback,
  useMemo,
  useRef,
  useState,
  useEffect
} from 'react';
import {
  Dimensions,
  FlatList,
  NativeScrollEvent,
  NativeSyntheticEvent,
  ScrollView,
  Text,
  View,
  ActivityIndicator,
  PanResponder,
  Permission,
  AppState,
  Keyboard
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Video from 'react-native-video';
import Slider from '@react-native-community/slider';
import { TouchableOpacity } from 'react-native-gesture-handler';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { BottomSheetModal } from '@gorhom/bottom-sheet';
import FastImage from 'react-native-fast-image';
import { Camera } from 'react-native-vision-camera';
import RNFS from 'react-native-fs';
import { CameraRoll } from '@react-native-camera-roll/camera-roll';
import TrackPlayer, { State } from 'react-native-track-player';

import { PermissionsAndroid, Platform } from 'react-native';

import useUser from 'store/user';
import {
  formatSortReelsType,
  formatWhoCanSeeReel
} from 'lib/utils/format-types-reels';
import { IS_ANDROID, IS_IOS } from 'lib/constants/platform';
import { showErrorToast, showSuccessToast } from 'lib/utils/toast';

import BlurButton from 'components/blur-button';
import IconButton from 'components/icon-button';
import ReelsDropDown from 'components/reels-dropdown';
import ReelsTagText from 'components/reels-tag-text';
import UserAvatar from 'components/avatar/user';
import ShareReels from 'components/share-reels';
import CommentsReels from 'components/comments-reels';
import ReportActionSheet from 'components/report-action-sheet';
import TaggedPeople from 'components/tagged-people';
import NoticeTimeHide from 'components/notice-time-hide';
import CancelPollReel from 'components/cancel-poll-reel';
import ChangeWhoCanSeeReel from 'components/change-who-can-see';
import FilteredImageWrapper from 'components/filtered-image-wrapper';

import {
  ReelsData,
  ReelTextsData,
  ReelStickersData
} from 'types/services/reels';
import useRefetchMyReels from 'services/reels/get-my-reels';
import { likeReel } from 'services/reels/like-reel';
import { unlikeReel } from 'services/reels/unlike-reel';
import { reportReel } from 'services/reels/report-reel';
import { deleteReel } from 'services/reels/delete-reel';
import { addToArchiveReel } from 'services/reels/add-to-archive';
import {
  addToBookmarksReel,
  removeFromBookmarksReel
} from 'services/reels/add-to-bookmarks';

import type { DropDownReelsType } from '../reels';

import ArrowDownIcon from 'assets/svgs/arrow-down.svg';
import BtcReelsIcon from 'assets/svgs/btc-reels.svg';
import ChatReelsIcon from 'assets/svgs/chat-reels.svg';
import FriendsReelsIcon from 'assets/svgs/friends-reels.svg';
import HeartFullReelsIcon from 'assets/svgs/heart-full-reels.svg';
import HeartReelsIcon from 'assets/svgs/heart-reels.svg';
import LikeReelsIcon from 'assets/svgs/like-reels.svg';
import MyReelsIcon from 'assets/svgs/my-reels.svg';
import PauseReelsIcon from 'assets/svgs/pause-reels.svg';
import PlusIcon from 'assets/svgs/plus.svg';
import PointsIcon from 'assets/svgs/points.svg';
import TrashIcon from 'assets/svgs/trash.svg';
import SaveReelsIcon from 'assets/svgs/save-reels.svg';
import ShareReelsIcon from 'assets/svgs/share-reels.svg';
import PersonReelsIcon from 'assets/svgs/person-reels.svg';
import EyeReelsIcon from 'assets/svgs/eye-reels.svg';
import MarkerReelsIcon from 'assets/svgs/marker-reels.svg';
import DownloadReelsIcon from 'assets/svgs/download-reels.svg';
import SettingsReelsIcon from 'assets/svgs/settings-reel.svg';
import ArchiveReelsIcon from 'assets/svgs/archive-reels.svg';
import ReelsIcon from 'assets/svgs/reels.svg';
import { RootStackScreenProps } from 'types/navigation';
import LoadingModal from 'components/modals/loading';
import { COLORS } from 'lib/colors';
import { BlurView } from '@react-native-community/blur';
import PollReels from 'components/poll-reels';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

const viewabilityConfig = {
  itemVisiblePercentThreshold: 50
};

function MyReelsScreen({ route }: RootStackScreenProps<'MyReels'>) {
  const isRefetch = route.params?.isRefetch;
  // const returnFromMyReels = route.params?.returnFromMyReels;
  const [currentIndex, setCurrentIndex] = useState(0);
  const [duration, setDuration] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [isManuallySeeking, setIsManuallySeeking] = useState(false);
  const [storedReels, setStoredReels] = useState<ReelsData[]>([]);
  const videoRefs = useRef(new Map());
  const [isSliderVisible, setIsSliderVisible] = useState(true);
  const [isPause, setIsPause] = useState<{ [key: number]: boolean }>({});
  const [previewPosition, setPreviewPosition] = useState(0);
  const [isPreviewVisible, setIsPreviewVisible] = useState(false);
  const previewRef = useRef<any>(null);
  const user = useUser(state => state.user);
  const navigation = useNavigation();
  const [isVisibleSort, setIsVisibleSort] = useState(false);
  const [isVisibleMenu, setIsVisibleMenu] = useState(false);
  const [activeSort, _setActiveSort] = useState({
    title: 'MY_REELS',
    svg: <MyReelsIcon />
  });
  const shareSheetRef = useRef<BottomSheetModal>(null);
  const taggedSheetRef = useRef<BottomSheetModal>(null);
  const commentsSheetRef = useRef<BottomSheetModal>(null);
  const reportSheetRef = useRef<BottomSheetModal>(null);
  const [isOpenShare, setIsOpenShare] = useState(false);
  const [isOpenComments, setIsOpenComments] = useState(false);
  const {
    data,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    refetch,
    isLoading
  } = useRefetchMyReels();
  const [activeItem, setActiveItem] = useState<ReelsData | null>(null);
  const [height, setHeight] = useState(0);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isVisibleDelete, setIsVisibleDelete] = useState(false);
  const [isVisibleTimeHide, setIsVisibleTimeHide] = useState(false);
  const whoCanSeeRef = useRef<BottomSheetModal>(null);
  const [_wasPlaying, setWasPlaying] = useState(false);
  const [isScreenFocused, setIsScreenFocused] = useState(true);
  const lastActiveItemRef = useRef<ReelsData | null>(null);
  const [isAppActive, setIsAppActive] = useState(true);
  const appState = useRef(AppState.currentState);
  const [_musicPosition, setMusicPosition] = useState(0);
  const musicPositionRef = useRef(0);
  const shouldResumeMusicRef = useRef(false);
  const trackPlayerReadyRef = useRef(false);
  const [isKeyboardVisible, setIsKeyboardVisible] = useState(false);
  const [showInitialLoader, setShowInitialLoader] = useState(true);

  const pollSheetRef = useRef<BottomSheetModal>(null);
  const [isOpenPoll, setIsOpenPoll] = useState(false);
  const [dataPoll, setDataPoll] = useState<any>(null);

  const reelsData = useMemo(() => {
    return storedReels;
  }, [storedReels]);

  const onViewableItemsChanged = useRef(({ viewableItems }: any) => {
    if (viewableItems.length > 0 && viewableItems[0].item) {
      setActiveItem(viewableItems[0].item);
    } else {
      console.warn('No viewable items or item is null');
      setActiveItem(null);
    }
  }).current;

  const loadMoreReels = useCallback(() => {
    if (hasNextPage && !isFetchingNextPage) {
      fetchNextPage();
    }
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  const sortTypes: DropDownReelsType[] = [
    {
      title: 'RECOMMENDED',
      svg: <LikeReelsIcon />,
      onPress: () => {
        navigation.navigate('BottomTabs', {
          screen: 'ReelsStack',
          params: {
            screen: 'Reels',
            params: {
              type: 'recommendation',
              initial: {
                title: 'RECOMMENDED',
                svg: <LikeReelsIcon />
              }
            }
          }
        });
        handlePressOutside();
      }
    },
    {
      title: 'FRIENDS',
      svg: <FriendsReelsIcon />,
      onPress: () => {
        navigation.navigate('BottomTabs', {
          screen: 'ReelsStack',
          params: {
            screen: 'Reels',
            params: {
              type: 'friends',
              initial: {
                title: 'FRIENDS',
                svg: <FriendsReelsIcon />
              }
            }
          }
        });
        handlePressOutside();
      }
    }
  ];

  const menuTypes: DropDownReelsType[] = activeItem?.allow_download
    ? [
        // {
        //   title: 'Remove from bookmarks',
        //   svg: <SaveReelsIcon color={'red'} />,
        //   onPress: () => {
        //     handleRemoveFromBookmarksReel(activeItem?.reel_id as string);
        //   }
        // },
        {
          title: activeItem?.is_saved
            ? 'Remove from bookmarks'
            : 'Add to bookmarks',
          svg: <SaveReelsIcon />,
          onPress: () => {
            handleAddToBookmarksReel(activeItem?.reel_id as string);
          }
        },
        {
          title: 'Save to device',
          svg: <DownloadReelsIcon />,
          onPress: () => {
            handlePressOutside();
            saveMediaToGallery(
              activeItem?.reel_images[0]?.images.image_url as string
            );
          }
        },
        {
          title: 'Settings',
          svg: <SettingsReelsIcon />,
          onPress: () => {
            handlePressOutside();
            navigation.navigate('EditReel', {
              reelId: activeItem?.reel_id as string,
              refetch: refetch
            });
          }
        },
        {
          title: 'Add to archive',
          svg: <ArchiveReelsIcon />,
          onPress: () => handleAddToArchiveReel(activeItem?.reel_id as string)
        },
        {
          title: 'Delete reel',
          svg: <TrashIcon color='#ff8000' />,
          onPress: () => {
            handlePressOutside();
            setIsVisibleDelete(true);
          },
          customColor: 'text-[#ff8000]'
        }
      ]
    : [
        {
          title: 'Add to bookmarks',
          svg: <SaveReelsIcon />,
          onPress: () => {
            handleAddToBookmarksReel(activeItem?.reel_id as string, true);
          }
        },
        {
          title: 'Settings',
          svg: <SettingsReelsIcon />,
          onPress: () => {
            handlePressOutside();
            navigation.navigate('EditReel', {
              reelId: activeItem?.reel_id as string,
              refetch: refetch
            });
          }
        },
        {
          title: 'Add to archive',
          svg: <ArchiveReelsIcon />,
          onPress: () => handleAddToArchiveReel(activeItem?.reel_id as string)
        },
        {
          title: 'Delete reel',
          svg: <TrashIcon color='#ff8000' />,
          onPress: () => {
            handlePressOutside();
            setIsVisibleDelete(true);
          },
          customColor: 'text-[#ff8000]'
        }
      ];

  async function hasAndroidPermission() {
    const checkPermissions = async () => {
      if ((Platform.Version as number) >= 33) {
        const [hasImages, hasVideo] = await Promise.all([
          PermissionsAndroid.check(
            PermissionsAndroid.PERMISSIONS.READ_MEDIA_IMAGES as Permission
          ),
          PermissionsAndroid.check(
            PermissionsAndroid.PERMISSIONS.READ_MEDIA_VIDEO as Permission
          )
        ]);
        return hasImages && hasVideo;
      } else {
        return await PermissionsAndroid.check(
          PermissionsAndroid.PERMISSIONS.READ_EXTERNAL_STORAGE as Permission
        );
      }
    };

    const hasPermission = await checkPermissions();
    if (hasPermission) return true;

    if ((Platform.Version as number) >= 33) {
      const statuses = await PermissionsAndroid.requestMultiple([
        PermissionsAndroid.PERMISSIONS.READ_MEDIA_IMAGES as Permission,
        PermissionsAndroid.PERMISSIONS.READ_MEDIA_VIDEO as Permission
      ]);
      return (
        statuses[
          PermissionsAndroid.PERMISSIONS.READ_MEDIA_IMAGES as Permission
        ] === PermissionsAndroid.RESULTS.GRANTED &&
        statuses[
          PermissionsAndroid.PERMISSIONS.READ_MEDIA_VIDEO as Permission
        ] === PermissionsAndroid.RESULTS.GRANTED
      );
    } else {
      const status = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.READ_EXTERNAL_STORAGE as Permission
      );
      return status === PermissionsAndroid.RESULTS.GRANTED;
    }
  }

  async function saveMediaToGallery(url: string) {
    try {
      if (IS_ANDROID && !(await hasAndroidPermission())) {
        return;
      }

      const fileName = url.split('/').pop() || 'tempfile';
      const extension = fileName.split('.').pop()?.toLowerCase();

      const videoExtensions = ['mov', 'mp4', 'avi', 'mkv', 'flv', 'MP4'];
      const photoExtensions = ['jpg', 'jpeg', 'png', 'webp', 'gif'];

      let mediaType: 'photo' | 'video' = 'photo';

      if (extension && videoExtensions.includes(extension)) {
        mediaType = 'video';
      } else if (extension && photoExtensions.includes(extension)) {
        mediaType = 'photo';
      }

      const localPath = `${RNFS.TemporaryDirectoryPath}/${fileName}`;

      const downloadResult = await RNFS.downloadFile({
        fromUrl: url,
        toFile: localPath
      }).promise;

      if (downloadResult.statusCode !== 200) {
        return;
      }

      await CameraRoll.save(localPath, {
        type: mediaType,
        album: 'Reels'
      });

      showSuccessToast('Reel saved to gallery');
    } catch (error) {
      console.error('Error saving to gallery:', error);
    }
  }

  const handleOpenWhoCanSeeSheet = useCallback(() => {
    whoCanSeeRef.current?.present();
  }, []);

  function handlePressOutside() {
    if (isVisibleSort) {
      setIsVisibleSort(false);
    }

    if (isVisibleMenu) {
      setIsVisibleMenu(false);
    }

    if (isOpenPoll) {
      setIsOpenPoll(false);
      pollSheetRef.current?.dismiss();
    }
  }

  function handleScroll(event: NativeSyntheticEvent<NativeScrollEvent>) {
    const index = Math.round(event.nativeEvent.contentOffset.y / height);
    setCurrentIndex(index);
    setCurrentTime(0);
    handlePressOutside();
    setIsPause({});
  }

  function handleClickPause(id: number) {
    setIsPause(prev => {
      const newPauseState = {
        ...prev,
        [id]: !prev[id]
      };
      try {
        if (newPauseState[id]) {
          TrackPlayer.pause();
        } else {
          TrackPlayer.play();
        }
      } catch (error) {
        console.error('Error handling music pause/play:', error);
      }

      return newPauseState;
    });
  }

  function handleRedirectToProfileUser(user_id: string) {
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

  function handleRedirectToLocation() {
    if (activeItem?.location) {
      navigation.navigate('LocationReels', { location: activeItem?.location });
    }
  }

  function handleSeek(value: number) {
    if (reelsData[currentIndex]) {
      const currentId = reelsData[currentIndex].id;
      const currentVideoRef = videoRefs.current.get(currentId);

      if (currentVideoRef) {
        setIsManuallySeeking(true);
        currentVideoRef.seek(value);
        setCurrentTime(value);

        setIsPause(prev => ({
          ...prev,
          [currentId]: true
        }));

        setTimeout(() => {
          setIsPause(prev => ({
            ...prev,
            [currentId]: false
          }));
          setIsManuallySeeking(false);
        }, 100);
      }
    }
  }

  const handleOpenSheet = useCallback(() => {
    shareSheetRef.current?.present();
    setIsOpenShare(true);
  }, []);

  const handleOpenTaggedSheet = useCallback(() => {
    taggedSheetRef.current?.present();
  }, []);

  const handleOpenSheetComments = useCallback(() => {
    commentsSheetRef.current?.present();
    setIsOpenComments(true);
  }, []);

  const handleCloseReportSheet = useCallback(() => {
    if (reportSheetRef?.current) {
      reportSheetRef.current.dismiss();
    }
  }, []);

  async function handleNavigateToAddReel() {
    const cameraPermission = await Camera.requestCameraPermission();
    const microphonePermission = await Camera.requestMicrophonePermission();

    if (cameraPermission === 'denied' || microphonePermission === 'denied') {
      showErrorToast('Camera or Microphone permission not granted.');
    } else {
      navigation.navigate('AddReel');
    }
  }

  async function handleSendReport(reason: string) {
    console.log('click')
    if (reason && activeItem?.id) {
      try {
        const data = {
          content_type: 'POST',
          content_id: activeItem?.id,
          report: reason
        };

        await reportReel(data);
        showSuccessToast('Report successfully sent');
        handleCloseReportSheet();
      } catch (e) {
        showErrorToast('Report Failed');
        console.log('Error send report: ' + e);
      }
    }
  }

  const handleRefresh = useCallback(async () => {
    try {
      setIsRefreshing(true);
      setStoredReels([]);
      const result = await refetch();

      if (result.data?.pages?.[0]?.data) {
        setStoredReels(result.data.pages[0].data);
      } else {
        console.log('[ReelsScreen] No data in refresh result');
      }
    } catch (error) {
      console.error('[ReelsScreen] Error refreshing:', error);
    } finally {
      setIsRefreshing(false);
    }
  }, [refetch]);

  async function handleLikeReelToggle(id: string) {
    try {
      setStoredReels(prevReels =>
        prevReels.map(reel => {
          if (reel.reel_id === id) {
            const isLiked = !reel.is_liked;
            const likesCount = isLiked
              ? reel.total_likes + 1
              : reel.total_likes - 1;

            return {
              ...reel,
              is_liked: isLiked,
              total_likes: likesCount
            };
          }
          return reel;
        })
      );

      const reel = storedReels.find(reel => reel.reel_id === id);

      if (reel) {
        if (reel.is_liked) {
          await unlikeReel(reel.reel_id);
        } else {
          await likeReel(reel.reel_id);
        }
      }
    } catch (e) {
      console.error('Error toggling like: ' + e);
    }
  }

  async function handleCommentsReelToggle(id: string) {
    setStoredReels(prevReels =>
      prevReels.map(reel => {
        if (reel.reel_id === id) {
          const commentsCount = reel.total_comments + 1;

          return {
            ...reel,
            total_comments: commentsCount
          };
        }
        return reel;
      })
    );
  }

  async function handleShareReelToggle(id: string) {
    setStoredReels(prevReels =>
      prevReels.map(reel => {
        if (reel.reel_id === id) {
          const shareCount = reel.total_shares + 1;

          return {
            ...reel,
            total_shares: shareCount
          };
        }
        return reel;
      })
    );
  }

  async function handleDeleteReel(reel_id: string) {
    if (reel_id) {
      try {
        await deleteReel(reel_id);
        setStoredReels(prevReels =>
          prevReels.filter(reel => reel.reel_id !== reel_id)
        );
        setIsVisibleDelete(false);
        showSuccessToast('Reel deleted successfully');
      } catch (e) {
        console.error('Error deleting reel: ' + e);
      }
    }
  }

  async function handleAddToArchiveReel(reel_id: string) {
    if (reel_id) {
      try {
        const response = await addToArchiveReel(reel_id);

        if (response?.success === false && response?.error === 'ReelArchived') {
          showErrorToast('This reel is already in your archive');
        } else {
          setStoredReels(prevReels =>
            prevReels.filter(reel => reel.reel_id !== reel_id)
          );
          showSuccessToast('Reel added to archive');
          // setIsVisibleTimeHide(true);
        }

        handlePressOutside();
        // setIsVisibleTimeHide(true);
      } catch (e) {
        console.error('Error adding to archive: ' + e);
        showErrorToast('Failed to archive the reel');
      }
    }
  }
  // async function handleRemoveFromBookmarksReel(reel_id: string) {
  //     try {
  //       const response = await removeFromBookmarksReel(reel_id);
  //       console.log('response remove', response);
  //       if (response?.success) {
  //         setStoredReels(prevReels =>
  //           prevReels.map(reel => {
  //             if (reel.reel_id === reel_id) {
  //               return { ...reel, is_saved: false };
  //             }
  //             return reel;
  //           })
  //         );
  //         showSuccessToast('Reel removed from bookmarks');
  //       } else {
  //         showErrorToast('Failed to remove the reel from bookmarks');
  //       }
  //       showSuccessToast('Reel removed from bookmarks');
  //     } catch (e) {
  //       console.error('Error removing from bookmarks: ' + e);
  //       showErrorToast('Failed to remove the reel from bookmarks');
  //     }
  //   }
  // }

  async function handleAddToBookmarksReel(reel_id: string) {
    console.log('activeItem', JSON.stringify(activeItem?.is_saved, null, 2));
    try {
      if (activeItem?.is_saved) {
        const response = await removeFromBookmarksReel(reel_id);
        console.log('response remove', response);
        if (response?.success) {
          showSuccessToast('Reel removed from bookmarks');
          setActiveItem(prev => ({
            ...prev,
            is_saved: false
          }));
        }
      } else {
        const response = await addToBookmarksReel(reel_id);
        console.log('response', response);
        if (response?.success) {
          showSuccessToast(response.message);
          setActiveItem(prev => ({
            ...prev,
            is_saved: true
          }));
        }
        if (response?.is_saved) {
          showSuccessToast(response.message);
          setActiveItem(prev => ({
            ...prev,
            is_saved: true
          }));
        }
      }

      // handleRefresh();
      handlePressOutside();
    } catch (e) {
      console.log('Error save reel: ' + e);
      showErrorToast('Failed to save the reel');
    }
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
            left: `${text.x_align}%`,
            top: `${text.y_align}%`,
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

  function renderStickers(stickers: ReelStickersData[]) {
    if (!stickers) return null;

    return stickers.map((sticker, index) => {
      const panResponder = PanResponder.create({
        onStartShouldSetPanResponder: () => true
      });

      return (
        <View
          key={index}
          {...panResponder.panHandlers}
          style={{
            position: 'absolute',
            left: `${sticker.x_align}%`,
            top: `${sticker.y_align}%`,
            width: sticker.width,
            height: sticker.height,
            zIndex: 1
          }}>
          <FastImage
            style={{ width: '100%', height: '100%' }}
            source={{ uri: sticker.sticker_url }}
            resizeMode={FastImage.resizeMode.cover}
          />
        </View>
      );
    });
  }

  function renderItem({ item }: { item: ReelsData }) {
    const isActive = reelsData[currentIndex]?.id === item.id;

    if (!item.reel_images || item.reel_images.length === 0) {
      console.warn('Reel has no images:', item.id);
      return null;
    }

    const isVideo =
      item.reel_images[0]?.images.image_url.endsWith('.mp4') ||
      item.reel_images[0]?.images.image_url.endsWith('.mov') ||
      item.reel_images[0]?.images.image_url.endsWith('.avi');

    const uri = item.reel_images[0]?.images.image_url.startsWith('/')
      ? `file://${item.reel_images[0]?.images.image_url}`
      : item.reel_images[0]?.images.image_url;
    const rawFilters = item.reel_images[0]?.images.filters;
    const parsedFilters = (() => {
      if (!rawFilters) return null;
      if (typeof rawFilters === 'object') return rawFilters;
      if (typeof rawFilters === 'string') {
        try {
          if (
            rawFilters.toLowerCase() === 'null' ||
            rawFilters.toLowerCase() === 'undefined' ||
            rawFilters.toLowerCase() === 'none'
          ) {
            return null;
          }

          const cleanedFilters = rawFilters.replace(/'/g, '"');
          return JSON.parse(cleanedFilters);
        } catch (e) {
          console.warn(
            `Failed to parse filters for item ${item.id}:`,
            rawFilters
          );
          return null;
        }
      }
      return null;
    })();

    async function handlePollToggle(poll: any) {
      await TrackPlayer.pause();
      if (poll.poll) {
        if (isOpenPoll) {
          pollSheetRef.current?.dismiss();
          setIsOpenPoll(false);
        } else {
          setActiveItem(prev => {
            if (!prev) return prev;
            return {
              ...prev,
              poll: poll.poll
            };
          });
          setDataPoll(poll.poll);

          setTimeout(() => {
            pollSheetRef.current?.present();
            setIsOpenPoll(true);
          }, 100);
        }
      }
    }

    return (
      <View
        style={{ height: height, backgroundColor: COLORS.primaryBg }}
        className='relative w-full'>
        <TouchableOpacity
          onPress={() => {
            handleClickPause(item.id);
            handlePressOutside();
          }}
          activeOpacity={1}>
          {isVideo ? (
            <Video
              ref={ref => {
                if (ref) videoRefs.current.set(item.id, ref);
              }}
              source={{ uri }}
              resizeMode='cover'
              repeat
              paused={isPause[item.id] || !isActive}
              style={{ height: '100%', width: '100%' }}
              volume={0}
              onLoad={meta => setDuration(meta.duration)}
              onProgress={progress => {
                if (!isManuallySeeking) {
                  setCurrentTime(progress.currentTime);
                }
              }}
              onError={error => console.error('Video error in MyReels:', error)}
            />
          ) : (
            <FilteredImageWrapper
              uri={uri as string}
              filter={parsedFilters?.filter}
              intensity={parsedFilters?.intensity}
              style={{ width: '100%', height: '100%' }}
            />
          )}
        </TouchableOpacity>
        {renderTexts(item?.reel_images[0]?.texts as ReelTextsData[])}
        {renderStickers(item?.reel_images[0]?.stickers as ReelStickersData[])}
        {isSliderVisible && isVideo && (
          <View className='absolute bottom-[-18px] left-5 right-5 z-50 h-[35px] justify-end mx-[-24px]'>
            <Slider
              minimumValue={0}
              maximumValue={duration}
              value={currentTime}
              onValueChange={value => {
                handlePressOutside();
                setIsPreviewVisible(true);
                setPreviewPosition(
                  Math.min((value / duration) * SCREEN_WIDTH, SCREEN_WIDTH - 25)
                );
                if (previewRef.current) {
                  previewRef.current.seek(value);
                }
              }}
              onSlidingComplete={value => {
                handleSeek(value);
                setTimeout(() => setIsPreviewVisible(false), 300);
              }}
              minimumTrackTintColor='white'
              maximumTrackTintColor='#21222e'
              thumbTintColor='transparent'
            />
          </View>
        )}
        {isPreviewVisible && isVideo && (
          <View
            style={{
              left: previewPosition - 42.5
            }}
            className='absolute bottom-3 w-[78px] h-[150px] z-50 rounded-lg overflow-hidden border border-blue-2'>
            <Video
              ref={previewRef}
              source={{
                uri:
                  reelsData[currentIndex] &&
                  reelsData[currentIndex].reel_images[0]?.images.image_url
              }}
              resizeMode='cover'
              volume={1}
              paused={!isPreviewVisible}
              className='w-full h-full'
            />
          </View>
        )}
        {isPause[item.id] && (
          <View
            style={{
              position: 'absolute',
              top: '50%',
              left: '50%',
              transform: [{ translateX: -40 }, { translateY: -40 }],
              zIndex: 50
            }}>
            <BlurButton
              icon={<PauseReelsIcon />}
              handleClick={() => {
                handleClickPause(item.id);
                handlePressOutside();
              }}
              width={80}
              height={80}
              borderRadius={40}
            />
          </View>
        )}
        {!isPreviewVisible && (
          <View>
            <View className='absolute bottom-[33px] left-[0px] bg-transparent w-full px-6 flex-col'>
              <View>
                <View className='flex-col gap-1'>
                  <TouchableOpacity
                    className='flex-row items-center mr-[10px]'
                    onPress={() => {
                      handleRedirectToProfileUser(item.profile.user_id);
                      handlePressOutside();
                    }}>
                    <UserAvatar
                      category={'GRAY'}
                      className='w-10 h-10'
                      source={{ uri: item.profile.profile_photo }}
                    />
                    <Text className='font-normal text-[14px] text-center text-lm-primary ml-[10px]'>
                      Your Reel
                    </Text>
                  </TouchableOpacity>
                  {item.poll !== null &&
                    (IS_IOS ? (
                      <BlurView
                        blurType={'dark'}
                        blurAmount={20}
                        style={{
                          marginTop: 10,
                          width: 60,
                          height: 28,
                          borderRadius: 14,
                          overflow: 'hidden',
                          backgroundColor: 'rgba(0, 0, 0, 0.025)',
                          justifyContent: 'center',
                          alignItems: 'center'
                        }}>
                        <TouchableOpacity
                          className='w-full h-full rounded-full justify-center items-center w-[60px] h-[28px]'
                          onPress={() => handlePollToggle(item)}>
                          <Text className='font-inter font-medium text-[12px] text-lm-primary'>
                            Vote
                          </Text>
                        </TouchableOpacity>
                      </BlurView>
                    ) : (
                      <TouchableOpacity
                        className='mt-2 w-[60px] h-[28px] rounded-full bg-[#6a6f7d] justify-center items-center'
                        onPress={() => handlePollToggle(item)}>
                        <Text className='font-inter font-medium text-[12px] text-lm-primary'>
                          Vote
                        </Text>
                      </TouchableOpacity>
                    ))}
                </View>
                {item.caption && (
                  <ReelsTagText
                    caption={item.caption}
                    mentioned_users={item.mentioned_users as any}
                    customHandle={handlePressOutside}
                  />
                )}
                {(item.people || item.location) && (
                  <ScrollView
                    horizontal
                    className='mt-[10px] mr-[75px]'
                    showsHorizontalScrollIndicator={false}>
                    {item.people && Object.keys(item.people).length > 0 && (
                      <TouchableOpacity
                        className='flex-row items-center py-2 px-3 rounded-3xl border border-gray-2 bg-[#3d3b3a]'
                        onPress={handleOpenTaggedSheet}>
                        <PersonReelsIcon />
                        <Text className='font-inter font-normal text-[12px] text-lm-primary ml-[6px]'>
                          {Object.keys(item.people).length} people
                        </Text>
                      </TouchableOpacity>
                    )}
                    {item.location && (
                      <TouchableOpacity
                        className={`${
                          item.people && Object.keys(item.people).length > 0
                            ? 'ml-[10px]'
                            : ''
                        } flex-row items-center py-2 px-3 rounded-3xl border border-gray-2 bg-[#3d3b3a]`}
                        onPress={handleRedirectToLocation}>
                        <MarkerReelsIcon />
                        <Text className='font-inter font-normal text-[12px] text-lm-primary ml-[6px]'>
                          {item.location.country}, {item.location.city}
                        </Text>
                      </TouchableOpacity>
                    )}
                  </ScrollView>
                )}
              </View>
            </View>
            <View className='absolute bottom-[33px] right-6'>
              <TouchableOpacity
                className='flex-col items-center'
                onPress={() => {
                  handlePressOutside();
                  handleLikeReelToggle(item.reel_id);
                }}>
                {item.is_liked ? <HeartFullReelsIcon /> : <HeartReelsIcon />}
                {item.show_likes && (
                  <Text className='font-medium text-[13px] font-inter text-lm-primary mt-[5px]'>
                    {item.total_likes}
                  </Text>
                )}
              </TouchableOpacity>
              <TouchableOpacity
                className='flex-col items-center my-[20px]'
                onPress={() => {
                  handlePressOutside();
                  handleOpenSheetComments();
                }}>
                <ChatReelsIcon />
                {item.allow_comments && (
                  <Text className='font-medium text-[13px] font-inter text-lm-primary mt-[5px]'>
                    {item.total_comments}
                  </Text>
                )}
              </TouchableOpacity>
              <TouchableOpacity
                className='flex-col items-center'
                onPress={() => {
                  handlePressOutside();
                  handleOpenSheet();
                }}>
                <ShareReelsIcon />
                {item.show_shares && (
                  <Text className='font-medium text-[13px] font-inter text-lm-primary mt-[5px]'>
                    {item.total_shares}
                  </Text>
                )}
              </TouchableOpacity>
              <IconButton
                className='mt-[40px]'
                onPress={() => {
                  setIsVisibleMenu(!isVisibleMenu);
                  isVisibleSort && setIsVisibleSort(false);
                }}>
                <PointsIcon color='white' />
              </IconButton>
            </View>
          </View>
        )}
      </View>
    );
  }

  useEffect(() => {
    if (data?.pages) {
      const newReels = data.pages.flatMap(page => page.data || []);

      if (newReels.length > 0) {
        if (data.pages.length === 1 || isRefreshing) {
          setStoredReels(newReels);
        } else {
          setStoredReels(prevReels => {
            const uniqueNewReels = newReels.filter(
              newReel => !prevReels.some(prevReel => prevReel.id === newReel.id)
            );
            const updatedReels = [...prevReels, ...uniqueNewReels];
            return updatedReels;
          });
        }
      }
      
      // Hide initial loader after API response
      if (showInitialLoader) {
        setShowInitialLoader(false);
      }
    }
  }, [data, isRefreshing, showInitialLoader]);

  useEffect(() => {
    if (
      reelsData.length === 0 &&
      !isLoading &&
      !isFetchingNextPage &&
      !isRefreshing
    ) {
      refetch();
    }
  }, [reelsData.length, isLoading, isFetchingNextPage, isRefreshing, refetch]);

  useEffect(() => {
    if (activeItem) {
      lastActiveItemRef.current = activeItem;
    }
  }, [activeItem]);

  useEffect(() => {
    if (isOpenPoll) {
      setIsOpenPoll(false);
      pollSheetRef.current?.dismiss();
      setDataPoll(null);
    }
  }, [activeItem?.id, isOpenPoll]);

  useEffect(() => {
    if (isRefetch) {
      refetch();
    }
  }, [isRefetch, refetch]);

  useEffect(() => {
    const subscription = AppState.addEventListener(
      'change',
      async nextAppState => {
        if (
          appState.current.match(/active/) &&
          nextAppState.match(/inactive|background/)
        ) {
          setIsAppActive(false);
          try {
            const pos = await TrackPlayer.getPosition();
            musicPositionRef.current = pos;
            shouldResumeMusicRef.current = true;
            await TrackPlayer.pause();
          } catch (error) {
            console.error('Error handling app state change:', error);
          }
        } else if (
          appState.current.match(/inactive|background/) &&
          nextAppState === 'active'
        ) {
          setIsAppActive(true);
        }
        appState.current = nextAppState as any;
      }
    );

    return () => {
      subscription.remove();
    };
  }, []);

  useEffect(() => {
    if (
      !isScreenFocused ||
      !isAppActive ||
      !activeItem?.reel_music?.[0]?.music?.music_url
    ) {
      return;
    }

    let interval: ReturnType<typeof setInterval> | undefined;

    (async () => {
      try {
        if (!trackPlayerReadyRef.current) {
          try {
            await TrackPlayer.setupPlayer({});
            trackPlayerReadyRef.current = true;
          } catch (e) {
            console.error('TrackPlayer setup failed:', e);
            return;
          }
        }
        const music = activeItem?.reel_music?.[0];
        if (!music || !music.music?.music_url) return;
        await TrackPlayer.reset();
        await TrackPlayer.add({
          id: String(activeItem.id),
          url: music.music.music_url,
          title: 'Reel Music',
          artist: ''
        });

        let startPosition = 0;
        if (shouldResumeMusicRef.current && musicPositionRef.current > 0) {
          startPosition = musicPositionRef.current;
          shouldResumeMusicRef.current = false;
        } else if (music.start_time) {
          startPosition =
            typeof music.start_time === 'string'
              ? parseFloat(music.start_time)
              : music.start_time;
        }

        if (startPosition > 0) {
          await TrackPlayer.seekTo(startPosition);
        }

        await TrackPlayer.play();
        setWasPlaying(true);

        interval = setInterval(async () => {
          try {
            const current = await TrackPlayer.getPosition();
            const duration = await TrackPlayer.getDuration();

            if (Math.abs(current - musicPositionRef.current) > 0.1) {
              musicPositionRef.current = current;
              setMusicPosition(current);
            }

            if (
              (music.end_time &&
                current >= parseFloat(music.end_time.toString())) ||
              (duration && current >= duration - 0.1)
            ) {
              const resetPosition = music.start_time
                ? typeof music.start_time === 'string'
                  ? parseFloat(music.start_time)
                  : music.start_time
                : 0;
              await TrackPlayer.seekTo(resetPosition);
              musicPositionRef.current = resetPosition;
              setMusicPosition(resetPosition);
            }
          } catch (e) {
            // ignore periodic errors
          }
        }, 200);
      } catch (error) {
        console.error('Error setting up TrackPlayer:', error);
      }
    })();

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [activeItem?.id, activeItem?.reel_music, isScreenFocused, isAppActive]);

  useFocusEffect(
    useCallback(() => {
      const onFocus = () => {
        setIsScreenFocused(true);
      };

      const onBlur = () => {
        setIsScreenFocused(false);
        (async () => {
          try {
            const pos = await TrackPlayer.getPosition();
            musicPositionRef.current = pos;
            shouldResumeMusicRef.current = true;
            const state = await TrackPlayer.getState();
            if (state === State.Playing) {
              await TrackPlayer.pause();
            }
          } catch (error) {
            console.error('Error during blur cleanup:', error);
          }
        })();
      };

      const unsubscribe = navigation.addListener('focus', onFocus);
      const unsubscribeBlur = navigation.addListener('blur', onBlur);

      onFocus();

      return () => {
        unsubscribe();
        unsubscribeBlur();
      };
    }, [navigation])
  );

  useEffect(() => {
    const keyboardDidShowListener = Keyboard.addListener(
      'keyboardDidShow',
      () => {
        setIsKeyboardVisible(true);
      }
    );

    const keyboardDidHideListener = Keyboard.addListener(
      'keyboardDidHide',
      () => {
        setIsKeyboardVisible(false);
      }
    );

    return () => {
      keyboardDidShowListener.remove();
      keyboardDidHideListener.remove();
    };
  }, []);

  // // Show loading modal initially or when loading and no data
  // if (showInitialLoader || (isLoading && reelsData.length === 0)) {
  //   return <LoadingModal />;
  // }

  return (
    <>
      <SafeAreaView className='flex-1 relative' edges={[]}>
        <View className='flex-1'>
          {reelsData.length > 0 ? (
            <FlatList
              data={reelsData}
              renderItem={renderItem}
              keyExtractor={item => item.id.toString()}
              pagingEnabled
              showsVerticalScrollIndicator={false}
              onScroll={handleScroll}
              onScrollBeginDrag={() => setIsSliderVisible(false)}
              onMomentumScrollEnd={() => setIsSliderVisible(true)}
              scrollEventThrottle={16}
              onViewableItemsChanged={onViewableItemsChanged}
              viewabilityConfig={viewabilityConfig}
              onEndReached={loadMoreReels}
              onEndReachedThreshold={0.5}
              refreshing={isRefreshing}
              onRefresh={handleRefresh}
            />
          ) : (
            <View className='w-full h-full items-center justify-center'>
              <ReelsIcon
                color='rgba(255, 255, 255, 0.2)'
                width={60}
                height={60}
              />
              <Text className='font-inter font-normal text-[18px] text-gray-20 mt-4'>
                No reels yet
              </Text>
              <Text className='font-inter font-normal text-[15px] text-gray-20 mt-4 text-center mx-[45px]'>
                Looks like you haven't posted any reels. Ready to share
                something fun?
              </Text>
              <TouchableOpacity
                className='bg-gray-2 mt-4 py-[10px] px-[51px] rounded-xl'
                onPress={() => {
                  handlePressOutside();
                  handleNavigateToAddReel();
                }}>
                <Text className='font-inter font-normal text-[13px] text-lm-primary'>
                  Add reel
                </Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
        {reelsData.length > 0 && (
          <View
            className={` flex-row items-start pt-3 px-5 z-50 ${
              IS_IOS ? 'min-h-[94px]' : 'min-h-[74px]'
            }`}>
            <View className='w-1/2 pr-1.5'>
              <TouchableOpacity
                className='flex-row items-center justify-center py-3 bg-transparent'
                onPress={handleOpenWhoCanSeeSheet}
                disabled={!activeItem}>
                <EyeReelsIcon className='mr-2' />
                <Text className='font-inter font-normal text-[15px] text-center text-lm-primary'>
                  {formatWhoCanSeeReel(activeItem?.privacy_status as string) ||
                    'Everyone'}
                </Text>
              </TouchableOpacity>
            </View>
            <View className='w-1/2 pl-1.5'>
              <TouchableOpacity
                className='flex-row items-center justify-center py-3 bg-gray-2 rounded-2xl'
                onPress={() => {
                  if (!activeItem) {
                    console.warn(
                      'activeItem is null, cannot navigate to StatsReel'
                    );
                    return;
                  }

                  const url = activeItem?.reel_images[0]?.images.image_url;
                  const reelId = activeItem?.reel_id;
                  const created = activeItem?.created;

                  if (!url || !reelId || !created) {
                    console.warn('Missing required params for StatsReel:', {
                      url,
                      reelId,
                      created
                    });
                    return;
                  }

                  navigation.navigate('StatsReel', {
                    url,
                    reelId,
                    created
                  });
                }}
                disabled={!activeItem}>
                <Text className='font-inter font-normal text-[15px] text-center text-lm-primary'>
                  Statistic
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {(isFetchingNextPage || isRefreshing) && (
          <View className='absolute top-5 left-0 right-0 items-center justify-center z-50'>
            <ActivityIndicator size='small' color='white' />
          </View>
        )}
        {!isPreviewVisible && (
          <View
            className={`z-50 absolute ${
              IS_IOS ? 'top-0' : 'top-1'
            } left-0 w-full bg-transparent`}>
            <SafeAreaView
              edges={['left', 'right', 'top']}
              className='flex-1 z-50 mx-[26px] mt-2'>
              <View className='flex-row items-center justify-between'>
                <TouchableOpacity
                  className='flex-row items-center'
                  onPress={() => {
                    setIsVisibleSort(!isVisibleSort);
                    isVisibleMenu && setIsVisibleMenu(false);
                  }}>
                  <Text className='font-semibold text-[20px] font-inter text-lm-primary mr-[10px]'>
                    {formatSortReelsType(activeSort.title)}
                  </Text>
                  <ArrowDownIcon color='rgba(255, 255, 255, 0.6)' />
                </TouchableOpacity>
                <IconButton
                  onPress={() => {
                    handlePressOutside();
                    handleNavigateToAddReel();
                  }}>
                  <PlusIcon width={16} height={16} />
                </IconButton>
              </View>
            </SafeAreaView>
          </View>
        )}
        {isVisibleSort && (
          <View className='absolute w-[264px] left-[26px] top-[44px]'>
            <SafeAreaView
              edges={['left', 'right', 'top']}
              className='flex-1 z-50'>
              <ReelsDropDown data={sortTypes} activeTab={activeSort.title} />
            </SafeAreaView>
          </View>
        )}
        {isVisibleMenu && (
          <View className='absolute w-[264px] right-[69px] bottom-[133px]'>
            <SafeAreaView
              edges={['left', 'right', 'top']}
              className='flex-1 z-50'>
              <ReelsDropDown data={menuTypes} />
            </SafeAreaView>
          </View>
        )}
        <View
          className='absolute top-0 left-0 w-full h-full justify-end -z-50'
          onLayout={event => {
            const { height } = event.nativeEvent.layout;
            if (!IS_IOS && isKeyboardVisible) {
              return;
            }
            setHeight(IS_IOS ? height - 94 : height - 74);
          }}
        />
        <ShareReels
          sheetRef={shareSheetRef}
          isOpen={isOpenShare}
          photoLink={activeItem?.reel_images[0]?.images.image_url || ''}
          reelId={activeItem?.reel_id as string}
          toggleShareReel={handleShareReelToggle}
          reel={activeItem as any}
          handleFetchShareLinkToStory={() => {}}
        />
        <TaggedPeople
          sheetRef={taggedSheetRef}
          data={(activeItem && activeItem.people) || {}}
        />
        <CommentsReels
          sheetRef={commentsSheetRef}
          isSheetOpen={isOpenComments}
          reelsId={activeItem?.reel_id as string}
          allowComments={!!activeItem?.allow_comments}
          photoReel={activeItem?.reel_images[0]?.images.image_url || ''}
          toggleShareReel={handleShareReelToggle}
          toggleCommentsReel={handleCommentsReelToggle}
        />
        <ReportActionSheet
          sheetRef={reportSheetRef}
          handleSendReport={handleSendReport}
        />
        <CancelPollReel
          isOpen={isVisibleDelete}
          setIsOpen={() => setIsVisibleDelete(false)}
          handleDelete={() => handleDeleteReel(activeItem?.reel_id as string)}
          title='Do you want to delete this reel?'
          btnText='Delete'
        />
        <NoticeTimeHide
          isOpen={isVisibleTimeHide}
          setIsOpen={() => setIsVisibleTimeHide(false)}
          text='Saved to archive'
        />
        <ChangeWhoCanSeeReel
          sheetRef={whoCanSeeRef}
          reelId={activeItem?.reel_id as string}
          whoCanSee={
            activeItem?.privacy_status as
              | 'CLOSE_FRIENDS'
              | 'EVERYONE'
              | 'FOLLOWERS'
          }
          blocked_people={activeItem?.blocked_people}
          onChangeWhoCanSee={(newStatus) => {
            // Update the activeItem's privacy_status
            if (activeItem) {
              activeItem.privacy_status = newStatus;
            }
          }}
        />
        <PollReels
          sheetRef={pollSheetRef}
          activeItem={activeItem || undefined}
          dataPoll={dataPoll}
          isMyReels={true}
        />
      </SafeAreaView>
    </>
  );
}

export default MyReelsScreen;
