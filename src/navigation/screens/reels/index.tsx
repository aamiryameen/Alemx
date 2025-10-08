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
  AppState,
  Keyboard,
  BackHandler
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Video from 'react-native-video';
import Slider from '@react-native-community/slider';
import { TouchableOpacity } from 'react-native-gesture-handler';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { BottomSheetModal } from '@gorhom/bottom-sheet';
import { Camera } from 'react-native-vision-camera';
import FastImage from 'react-native-fast-image';
import TrackPlayer, {
  Event,
  State,
  useTrackPlayerEvents
} from 'react-native-track-player';

import useUser from 'store/user';
import useDeeplinkStore from 'store/deeplink';
import { formatSortReelsType } from 'lib/utils/format-types-reels';
import { IS_IOS } from 'lib/constants/platform';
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
import FilteredImageWrapper from 'components/filtered-image-wrapper';

import {
  ReelsData,
  ReelStickersData,
  ReelTextsData
} from 'types/services/reels';
import type { ReelsStackScreenProps } from 'types/navigation';

import { useFeedReels } from 'services/reels/get-feed-reels';
import { likeReel } from 'services/reels/like-reel';
import { unlikeReel } from 'services/reels/unlike-reel';
import { reportReel } from 'services/reels/report-reel';
import {
  addToBookmarksReel,
  notInterestedReel,
  removeFromBookmarksReel
} from 'services/reels/add-to-bookmarks';
import { getOneReel } from 'services/reels/get-one-reel';
import useFollow from 'services/user/use-follow';
import useUnfollow from 'services/user/use-unfollow';
import { getProfile } from 'services/user';

import ArrowDownIcon from 'assets/svgs/arrow-down.svg';
import AddCircleIcon from 'assets/svgs/add-circle.svg';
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
import RepostReelsIcon from 'assets/svgs/report-reels.svg';
import SaveReelsIcon from 'assets/svgs/save-reels.svg';
import DislikeReelsIcon from 'assets/svgs/dislike-reels.svg';
import DownloadReelsIcon from 'assets/svgs/download-reels.svg';
import SettingsReelsIcon from 'assets/svgs/settings-reel.svg';
import ShareReelsIcon from 'assets/svgs/share-reels.svg';
import PersonReelsIcon from 'assets/svgs/person-reels.svg';
import MarkerReelsIcon from 'assets/svgs/marker-reels.svg';

import { BlurView } from '@react-native-community/blur';
import PollReels from 'components/poll-reels';
import NoticeTimeHide from 'components/notice-time-hide';
import { notInterestedeReel } from 'services/reels/add-to-archive';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export interface DropDownReelsType {
  title: string;
  svg?: React.JSX.Element;
  onPress: () => void;
  customColor?: string;
}

interface CustomError extends Error {
  response?: {
    data?: {
      error?: string;
    };
  };
}

function ReelsScreen({ route }: ReelsStackScreenProps<'Reels'>) {
  const viewabilityConfig = useRef({
    itemVisiblePercentThreshold: 50,
    minimumViewTime: 100
  }).current;

  const { setIsLoadingDeeplinkReel } = useDeeplinkStore();
  const [isVisibleNotice, setIsVisibleNotice] = useState(false);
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
  const [autoplay, setAutoplay] = useState(false);
  const previewRef = useRef<any>(null);
  const user = useUser(state => state.user);
  const setUser = useUser(state => state.setUser);
  const navigation = useNavigation();
  const [isVisibleSort, setIsVisibleSort] = useState(false);
  const [isVisibleMenu, setIsVisibleMenu] = useState(false);
  const [activeSort, setActiveSort] = useState(() => {
    if (route.params?.initial) {
      return {
        title: route.params.initial.title,
        svg: route.params.initial.svg
      };
    }
    return {
      title: 'RECOMMENDED',
      svg: <LikeReelsIcon />
    };
  });
  const [isKeyboardVisible, setIsKeyboardVisible] = useState(false);

  const shareSheetRef = useRef<BottomSheetModal>(null);
  const taggedSheetRef = useRef<BottomSheetModal>(null);
  const commentsSheetRef = useRef<BottomSheetModal>(null);
  const reportSheetRef = useRef<BottomSheetModal>(null);
  const pollSheetRef = useRef<BottomSheetModal>(null);
  const [isOpenShare, setIsOpenShare] = useState(false);
  const [isOpenComments, setIsOpenComments] = useState(false);
  const [isOpenPoll, setIsOpenPoll] = useState(false);
  const [feedType, setFeedType] = useState<'recommended' | 'friends'>(
    'recommended'
  );
  const [isLoadingFollow, setIsLoadingFollow] = useState(false);
  const {
    data,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    refetch,
    isLoading
  } = useFeedReels(feedType);

  const { mutate: follow } = useFollow();
  const { mutate: unfollow } = useUnfollow();
  const [activeItem, setActiveItem] = useState<ReelsData | null>(null);
  const [height, setHeight] = useState(0);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const isVideo =
    activeItem?.reel_images[0]?.images.image_url.endsWith('.mp4') ||
    activeItem?.reel_images[0]?.images.image_url.endsWith('.mov') ||
    activeItem?.reel_images[0]?.images.image_url.endsWith('.avi') ||
    activeItem?.reel_images[0]?.images.image_url.endsWith('.MP4');
  const [isScreenFocused, setIsScreenFocused] = useState(true);
  const lastActiveItemRef = useRef<ReelsData | null>(null);
  const [isAppActive] = useState(true);
  const [dataPoll] = useState(null);
  const [hasInitialized, setHasInitialized] = useState(false);

  useEffect(() => {
    if (route.params?.initial) {
      setActiveSort({
        title: route.params.initial.title,
        svg: route.params.initial.svg
      });
    }
    if (route.params?.type) {
      setFeedType(route.params.type);

      setStoredReels([]);
      setActiveItem(null);
      setCurrentVisibleIndex(0);
      refetch();
    }
  }, [route.params, refetch]);

  useEffect(() => {
    TrackPlayer.setupPlayer();
    return () => {
      TrackPlayer.reset();
    };
  }, []);

  useEffect(() => {
    async function playMusic() {
      await TrackPlayer.reset();
      if (
        activeItem?.reel_music?.[0]?.music?.music_url &&
        isScreenFocused &&
        autoplay &&
        hasInitialized
      ) {
        await TrackPlayer.add({
          id: activeItem.id.toString(),
          url: activeItem.reel_music[0].music.music_url,
          title: 'Reel Music',
          artist: ''
        });
        setTimeout(async () => {
          await TrackPlayer.play();
        }, 1000);
      }
    }
    playMusic();
    return () => {
      TrackPlayer.stop();
    };
  }, [activeItem, isScreenFocused, autoplay, hasInitialized]);

  useTrackPlayerEvents([Event.PlaybackQueueEnded], async event => {
    if (
      event.type === Event.PlaybackQueueEnded &&
      activeItem?.reel_music?.[0]?.music?.music_url
    ) {
      await TrackPlayer.seekTo(0);
      await TrackPlayer.play();
    }
  });

  const onViewableItemsChanged = useRef(({ viewableItems }: any) => {
    if (viewableItems && viewableItems.length > 0) {
      const firstViewableItem = viewableItems[0];
      if (firstViewableItem.item) {
        setActiveItem(firstViewableItem.item);
      }
    }
  }).current;

  const flatListRef = useRef<FlatList>(null);
  const [currentVisibleIndex, setCurrentVisibleIndex] = useState(0);

  useEffect(() => {
    if (data) {
      const newReels = data.pages.flatMap(page => page.data);
      setStoredReels(prevReels => {
        try {
          const deeplinkReel =
            route.params?.addReelAtTop && route.params?.fromDeeplink
              ? prevReels.find(
                  reel => reel.reel_id === route.params.addReelAtTop
                )
              : null;

          const uniqueNewReels = newReels.filter(
            newReel => !prevReels.some(prevReel => prevReel.id === newReel.id)
          );

          if (deeplinkReel) {
            const existingReelsWithoutDeeplink = prevReels.filter(
              reel => reel.reel_id !== route.params.addReelAtTop
            );
            return [
              deeplinkReel,
              ...uniqueNewReels,
              ...existingReelsWithoutDeeplink
            ];
          } else {
            return [...prevReels, ...uniqueNewReels];
          }
        } catch (error) {
          console.error('Error updating storedReels:', error);
          return prevReels;
        }
      });
    }
  }, [data, route.params?.addReelAtTop, route.params?.fromDeeplink]);

  const reelsData = useMemo(() => {
    return storedReels;
  }, [storedReels]);

  useEffect(() => {
    if (route.params?.addReelAtTop && route.params?.fromDeeplink) {
      const targetReelId = route.params.addReelAtTop;

      if (!targetReelId || typeof targetReelId !== 'string') {
        console.error('Invalid addReelAtTop parameter:', targetReelId);
        setIsLoadingDeeplinkReel(false);
        navigation.setParams({
          addReelAtTop: undefined,
          fromDeeplink: undefined
        } as any);
        return;
      }

      console.log('Loading specific reel for deeplink:', targetReelId);

      const existingReelIndex = storedReels.findIndex(
        reel => reel.reel_id === targetReelId
      );

      if (existingReelIndex === -1) {
        const loadSpecificReel = async () => {
          try {
            const response = await getOneReel(targetReelId);
            if (response && response.success && response.data) {
              setStoredReels(prevReels => {
                try {
                  const filteredReels = prevReels.filter(
                    reel => reel.reel_id !== targetReelId
                  );
                  return [response.data, ...filteredReels];
                } catch (error) {
                  console.error('Error updating storedReels:', error);
                  return prevReels;
                }
              });

              setActiveItem(response.data || null);
              setCurrentVisibleIndex(0);

              setIsLoadingDeeplinkReel(false);

              try {
                navigation.setParams({
                  addReelAtTop: undefined,
                  fromDeeplink: undefined
                } as any);
              } catch (error) {
                console.error('Error clearing navigation params:', error);
              }
            } else {
              console.error('Invalid response from getOneReel:', response);
              setIsLoadingDeeplinkReel(false);
              try {
                navigation.setParams({
                  addReelAtTop: undefined,
                  fromDeeplink: undefined
                } as any);
              } catch (error) {
                console.error('Error clearing navigation params:', error);
              }
            }
          } catch (error) {
            console.error('Error loading specific reel:', error);

            setIsLoadingDeeplinkReel(false);

            try {
              navigation.setParams({
                addReelAtTop: undefined,
                fromDeeplink: undefined
              } as any);
            } catch (error) {
              console.error('Error clearing navigation params:', error);
            }
          }
        };

        loadSpecificReel();
      } else {
        console.log('Reel already exists in feed at index:', existingReelIndex);
        try {
          setCurrentVisibleIndex(existingReelIndex);
          setActiveItem(storedReels[existingReelIndex] || null);

          setIsLoadingDeeplinkReel(false);

          navigation.setParams({
            addReelAtTop: undefined,
            fromDeeplink: undefined
          } as any);
        } catch (error) {
          console.error('Error handling existing reel:', error);
          setIsLoadingDeeplinkReel(false);
        }
      }
    }
  }, [
    route.params?.addReelAtTop,
    route.params?.fromDeeplink,
    storedReels,
    navigation,
    setIsLoadingDeeplinkReel
  ]);

  const shouldShowFeedData = useMemo(() => {
    if (route.params?.addReelAtTop && route.params?.fromDeeplink) {
      return false;
    }
    return true;
  }, [route.params?.addReelAtTop, route.params?.fromDeeplink]);

  useEffect(() => {
    if (reelsData.length > 0 && !activeItem && shouldShowFeedData) {
      const firstItem = reelsData[0];
      if (firstItem) {
        setActiveItem(firstItem);
        setCurrentVisibleIndex(0);
      }
    }
  }, [reelsData, activeItem, dataPoll, shouldShowFeedData]);

  useEffect(() => {
    setActiveItem(null);
    setCurrentVisibleIndex(0);
  }, [feedType]);

  const loadMoreReels = useCallback(() => {
    if (!hasNextPage || isFetchingNextPage) return;

    fetchNextPage();
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  const handleFetchShareLinkToStory = async (reel: ReelsData) => {
    try {
      navigation.goBack();
      setTimeout(() => {
        navigation.navigate('AddStory' as any, {
          reel: reel,
          step: 2
        });
      }, 100);
    } catch (error) {
      console.log('Error fetch share link to story: ' + error);
      showErrorToast('Failed to create story link');
    }
  };

  const sortTypes: DropDownReelsType[] = [
    {
      title: 'RECOMMENDED',
      svg: <LikeReelsIcon />,
      onPress: () => {
        setFeedType('recommended');
        setActiveSort({
          title: 'RECOMMENDED',
          svg: <LikeReelsIcon />
        });
        setStoredReels([]);
        handlePressOutside();
      }
    },
    {
      title: 'FRIENDS',
      svg: <FriendsReelsIcon />,
      onPress: () => {
        setFeedType('friends');
        setActiveSort({
          title: 'FRIENDS',
          svg: <FriendsReelsIcon />
        });
        setStoredReels([]);
        handlePressOutside();
      }
    },
    {
      title: 'MY_REELS',
      svg: <MyReelsIcon />,
      onPress: () => {
        // setActiveSort({
        //   title: 'MY_REELS',
        //   svg: <MyReelsIcon />
        // }),
        TrackPlayer.pause();
        navigation.navigate('MyReels', {
          isRefetch: true,
          returnFromMyReels: true
        });
        handlePressOutside();
      }
    }
    // {
    //   title: 'NEAR_YOU',
    //   svg: <MapReelsIcon />,
    //   onPress: () => {
    //     setActiveSort({
    //       title: 'NEAR_YOU',
    //       svg: <MapReelsIcon />
    //     }),
    //       handlePressOutside();
    //   }
    // }
  ];

  // --- FIX: Use up-to-date is_saved from storedReels for menuTypes ---
  // Helper to get the current is_saved state from storedReels for the activeItem
  const getActiveItemIsSaved = () => {
    if (!activeItem) return false;
    // Find the reel in storedReels by reel_id
    const found = storedReels.find(r => r.reel_id === activeItem.reel_id);
    if (typeof found?.is_saved === 'boolean') return found.is_saved;
    // fallback to activeItem's is_saved
    return !!activeItem.is_saved;
  };

  const menuTypes: DropDownReelsType[] = [
    {
      title: 'Add to story',
      svg: <AddCircleIcon />,
      onPress: () => {
        handlePressOutside();
        handleFetchShareLinkToStory(activeItem as ReelsData);
      }
    },
    {
      title: 'Save to device',
      svg: <DownloadReelsIcon />,
      onPress: () => {
        handlePressOutside();
      }
    },
    {
      title: getActiveItemIsSaved()
        ? 'Remove from bookmarks'
        : 'Add to bookmarks',
      svg: <SaveReelsIcon />,
      onPress: () => handleAddToBookmarksReel(activeItem?.reel_id as string)
    },
    {
      title: 'NOT_INTERESTED',
      svg: <DislikeReelsIcon />,
      onPress: () => handleNotInterestedReel(activeItem?.reel_id as string)
    },
    {
      title: 'Settings',
      svg: <SettingsReelsIcon />,
      onPress: () => {
        handlePressOutside();
      }
    },
    {
      title: 'Report',
      svg: <RepostReelsIcon color='#ff8000' />,
      onPress: () => {
        handlePressOutside();
        handleOpenSheetReport();
      },
      customColor: 'text-[#ff8000]'
    }
  ];

  async function handleNotInterestedReel(reel_id: string) {
    if (reel_id) {
      try {
        const response = await notInterestedeReel(reel_id);
        if (response?.success === false) {
          showErrorToast('Error while adding to not interested');
        } else {
          // Remove the reel from the list when successfully archived
          setStoredReels(prevReels =>
            prevReels.filter(reel => reel.reel_id !== reel_id)
          );
          showSuccessToast(`You'll se fewer posts like this`);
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

  // --- FIX: Update is_saved in both activeItem and storedReels ---
  async function handleAddToBookmarksReel(reel_id: string) {
    // Use up-to-date is_saved from storedReels
    const found = storedReels.find(r => r.reel_id === reel_id);
    const isSaved = typeof found?.is_saved === 'boolean' ? found.is_saved : !!activeItem?.is_saved;
    try {
      if (isSaved) {
        const response = await removeFromBookmarksReel(reel_id);
        if (response?.success) {
          setIsVisibleNotice(true);
          // Update both storedReels and activeItem
          setStoredReels(prevReels =>
            prevReels.map(reel =>
              reel.reel_id === reel_id
                ? { ...reel, is_saved: false }
                : reel
            )
          );
          setActiveItem(prev => {
            if (!prev) return prev;
            return {
              ...prev,
              is_saved: false
            };
          });
        }
      } else {
        const response = await addToBookmarksReel(reel_id);
        if (response?.success || response?.is_saved) {
          setIsVisibleNotice(true);
          setStoredReels(prevReels =>
            prevReels.map(reel =>
              reel.reel_id === reel_id
                ? { ...reel, is_saved: true }
                : reel
            )
          );
          setActiveItem(prev => {
            if (!prev) return prev;
            return {
              ...prev,
              is_saved: true
            };
          });
        }
      }
      handlePressOutside();
    } catch (e) {
      console.log('Error save reel: ' + e);
      showErrorToast('Failed to save the reel');
    } finally {
      setTimeout(() => {
        setIsVisibleNotice(false);
      }, 2000);
    }
  }

  function handleFollow() {
    setIsLoadingFollow(true);
    handlePressOutside();

    const isFollowed = activeItem?.profile?.followed;
    const changeFollowFunc = isFollowed ? unfollow : follow;

    changeFollowFunc(activeItem?.profile?.user_id as string, {
      onSuccess: async () => {
        showSuccessToast(
          isFollowed
            ? `${activeItem?.profile?.username} unfollowed`
            : `Now you are following ${activeItem?.profile?.username}`
        );

        setStoredReels(prevReels => {
          const updatedReels = prevReels.map(reel => {
            // Update all reels from the same user
            if (reel.profile.user_id === activeItem?.profile?.user_id) {
              return {
                ...reel,
                profile: {
                  ...reel.profile,
                  followed: !activeItem.profile.followed
                }
              };
            }
            return reel;
          });

          return updatedReels;
        });
        if (activeItem) {
          setActiveItem(prev => {
            if (!prev) return prev;
            return {
              ...prev,
              profile: {
                ...prev.profile,
                followed: !prev.profile.followed
              }
            };
          });
        }
        try {
          const res = await getProfile();
          if (res?.success && res?.data) {
            setUser(res.data);
          }
        } catch (error) {
          console.error('Error updating profile:', error);
        }

        try {
          refetch();
        } catch (error) {
          console.error('Error refetching reels:', error);
        }
      },
      onError: (error: CustomError) => {
        const errorMessage = error?.response?.data?.error;
        showErrorToast(errorMessage);
      },
      onSettled: () => {
        setIsLoadingFollow(false);
      }
    });
  }

  function handlePressOutside() {
    if (isVisibleSort) {
      setIsVisibleSort(false);
    }

    if (isVisibleMenu) {
      setIsVisibleMenu(false);
    }
  }

  function handleScroll(event: NativeSyntheticEvent<NativeScrollEvent>) {
    const offsetY = event.nativeEvent.contentOffset.y;
    const layoutHeight = event.nativeEvent.layoutMeasurement.height;
    const index = Math.round(offsetY / layoutHeight);

    setCurrentIndex(index);
    setCurrentTime(0);
    handlePressOutside();

    if (
      index >= 0 &&
      index < reelsData.length &&
      index !== currentVisibleIndex
    ) {
      setCurrentVisibleIndex(index);
      const newActiveItem = reelsData[index];
      if (newActiveItem) {
        setActiveItem(newActiveItem);
      }
    }
  }

  async function handleClickPause(id: number) {
    await TrackPlayer.pause();
    setIsPause(prev => {
      const newPauseState = {
        ...prev,
        [id]: !prev[id]
      };
      if (newPauseState[id]) {
        TrackPlayer.pause();
      } else {
        TrackPlayer.play();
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

  const handlePollUpdate = (updatedPoll: any) => {
    setActiveItem(prev => {
      if (!prev) return prev;
      if (prev.poll?.id !== updatedPoll.id) return prev;

      const newPoll = {
        ...prev.poll,
        ...updatedPoll,
        user_answers: updatedPoll.user_answers || [],
        is_answered: true,
        total_answers:
          updatedPoll.total_answers ?? (prev.poll?.total_answers || 0) + 1,
        answers_percents:
          updatedPoll.answers_percents ?? prev.poll?.answers_percents
      } as any;

      setStoredReels(prevReels => {
        const updatedReels = prevReels.map(reel => {
          if (reel.poll?.id === updatedPoll.id) {
            return {
              ...reel,
              poll: newPoll
            };
          }
          return reel;
        });
        return updatedReels;
      });

      return {
        ...prev,
        poll: newPoll
      };
    });
  };

  function renderItem({ item }: { item: ReelsData }) {  
    console.log('item>>>>>>>>><<<<<<<<<', item);
    const isActive = reelsData[currentIndex]?.id === item.id;
    const isVideo =
      item.reel_images[0]?.images.image_url.endsWith('.mp4') ||
      item.reel_images[0]?.images.image_url.endsWith('.mov') ||
      item.reel_images[0]?.images.image_url.endsWith('.avi') ||
      item.reel_images[0]?.images.image_url.endsWith('.MP4');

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

    return (
      <View style={{ height: height, width: '100%' }}>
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
              paused={!autoplay || isPause[item.id] || !isActive}
              style={{ height: '100%', width: '100%' }}
              volume={1}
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
                <View className='flex-row items-center'>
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
                      {item.profile.nickname}
                    </Text>
                  </TouchableOpacity>
                  {user?.user_id !== item.profile.user_id && (
                    <TouchableOpacity
                      className='px-2 py-[5px] border border-gray-10 rounded-lg'
                      onPress={handleFollow}
                      disabled={isLoadingFollow}>
                      <Text className='font-normal text-[14px] text-center text-lm-primary'>
                        {item.profile.followed ? 'Unfollow' : 'Follow'}
                      </Text>
                    </TouchableOpacity>
                  )}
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
              {item.poll !== null &&
                (IS_IOS ? (
                  <View
                    style={{
                      marginTop: 10,
                      width: 60,
                      height: 28
                    }}>
                    <BlurView
                      blurType={'dark'}
                      blurAmount={20}
                      style={{
                        borderRadius: 14,
                        overflow: 'hidden',
                        backgroundColor: 'rgba(0, 0, 0, 0.025)',
                        flex: 1
                      }}>
                      <TouchableOpacity
                        className='w-full h-full rounded-full justify-center items-center'
                        onPress={() => handlePollToggle(item)}>
                        <Text className='font-inter font-medium text-[12px] text-lm-primary'>
                          Vote
                        </Text>
                      </TouchableOpacity>
                    </BlurView>
                  </View>
                ) : (
                  <View
                    style={{
                      marginTop: 10,
                      width: 60,
                      height: 28
                    }}>
                    <TouchableOpacity
                      className='w-full h-full rounded-full bg-[#6a6f7d] justify-center items-center'
                      onPress={() => handlePollToggle(item)}>
                      <Text className='font-inter font-medium text-[12px] text-lm-primary'>
                        Vote
                      </Text>
                    </TouchableOpacity>
                  </View>
                ))}
            </View>
            <View className='absolute bottom-[33px] right-6'>
              <TouchableOpacity
                className='flex-col items-center'
                onPress={() => {
                  handlePressOutside();
                  handleLikeReelToggle(item.reel_id);
                }}>
                {item.is_liked ? <HeartFullReelsIcon /> : <HeartReelsIcon />}
                <Text className='font-medium text-[13px] font-inter text-lm-primary mt-[5px]'>
                  {item.total_likes}
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                className={`flex-col items-center my-[20px]`}
                onPress={() => {
                  handlePressOutside();
                  handleOpenSheetComments();
                }}>
                <ChatReelsIcon />
                <Text className='font-medium text-[13px] font-inter text-lm-primary mt-[5px]'>
                  {item.total_comments}
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                className='flex-col items-center'
                onPress={() => {
                  handlePressOutside();
                  handleOpenSheet();
                }}>
                <ShareReelsIcon />
                <Text className='font-medium text-[13px] font-inter text-lm-primary mt-[5px]'>
                  {item.total_shares}
                </Text>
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

  const handleOpenSheet = useCallback(async () => {
    await TrackPlayer.pause();
    shareSheetRef.current?.present();
    setIsOpenShare(true);
  }, []);

  const handleOpenTaggedSheet = useCallback(() => {
    taggedSheetRef.current?.present();
  }, []);

  const handleOpenSheetComments = useCallback(async () => {
    if (activeItem && activeItem.allow_comments === false) {
      showErrorToast('Comments are disabled for this reel');
      return;
    }

    await TrackPlayer.pause();
    commentsSheetRef.current?.present();
    setIsOpenComments(true);
  }, [activeItem]);

  const handleOpenSheetReport = useCallback(async () => {
    await TrackPlayer.pause();
    reportSheetRef.current?.present();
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
    if (reason && activeItem?.id) {
      const data = {
        content_type: 'REEL',
        content_id: activeItem?.id,
        report: reason
      };
      try {
        await reportReel(data);
        showSuccessToast('Report successfully sent');
        handleCloseReportSheet();
      } catch (e) {
        showErrorToast('Report Failed');
        handleCloseReportSheet();
        console.log('Error send report: ' + e);
      }
    }
  }

  const handleRefresh = useCallback(async () => {
    try {
      setIsRefreshing(true);

      await refetch();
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

  async function handlePollToggle(poll: any) {
    await TrackPlayer.pause();
    if (pollSheetRef.current && poll.poll) {
      if (isOpenPoll) {
        pollSheetRef.current.dismiss();
        setIsOpenPoll(false);
      } else {
        setActiveItem(prev => {
          if (!prev) return prev;
          return {
            ...prev,
            poll: poll.poll
          };
        });
        pollSheetRef.current.present();
        setIsOpenPoll(true);
      }
    }
  }

  useEffect(() => {
    if (reelsData.length === 0 && !isLoading && !isFetchingNextPage) {
      refetch();
    }
  }, [reelsData.length, isLoading, isFetchingNextPage, refetch]);

  useEffect(() => {
    if (activeItem) {
      lastActiveItemRef.current = activeItem;
    }
  }, [activeItem]);

  useEffect(() => {
    setIsPause({});
  }, [activeItem]);

  useEffect(() => {
    setIsOpenPoll(false);
  }, [activeItem]);

  useEffect(() => {
    const subscription = AppState.addEventListener(
      'change',
      async nextAppState => {
        if (nextAppState === 'background' || nextAppState === 'inactive') {
          await TrackPlayer.pause();
        }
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
      !activeItem?.reel_music?.[0]?.music?.music_url ||
      !hasInitialized
    ) {
      return;
    }

    let cleanup: (() => void) | undefined;

    (async () => {
      try {
        const state = await TrackPlayer.getState();
        if (state === State.Playing) {
          await TrackPlayer.pause();
        }
      } catch {}
    })();

    const music = activeItem.reel_music[0];
    TrackPlayer.add({
      id: activeItem.id.toString(),
      url: music.music.music_url,
      title: 'Reel Music',
      artist: ''
    }).then(() => {
      setTimeout(async () => {
        await TrackPlayer.play();
      }, 500);
    });

    return () => {
      cleanup?.();
      (async () => {
        try {
          const state = await TrackPlayer.getState();
          if (state === State.Playing) {
            await TrackPlayer.pause();
          }
        } catch {}
      })();
    };
  }, [
    activeItem?.id,
    activeItem?.reel_music,
    isScreenFocused,
    isAppActive,
    hasInitialized
  ]);

  useFocusEffect(
    useCallback(() => {
      const onFocus = () => {
        setIsScreenFocused(true);

        setTimeout(() => {
          setAutoplay(true);
          setHasInitialized(true);
        }, 500);

        if (route.params?.returnFromMyReels) {
          console.log('Returning from MyReels, refreshing data');
          setStoredReels([]);
          setActiveItem(null);
          setCurrentVisibleIndex(0);
          refetch();
          navigation.setParams({} as any);
        }
      };

      const onBlur = () => {
        setIsScreenFocused(false);
        setAutoplay(false);
        (async () => {
          try {
            const state = await TrackPlayer.getState();
            if (state === State.Playing) {
              await TrackPlayer.pause();
            }
          } catch {}
        })();
      };

      const onHardwareBack = () => {
        setAutoplay(false);
        (async () => {
          try {
            const state = await TrackPlayer.getState();
            if (state === State.Playing) {
              await TrackPlayer.pause();
            }
          } catch {}
        })();
        // return false to allow default back navigation
        return false;
      };

      const unsubscribe = navigation.addListener('focus', onFocus);
      const unsubscribeBlur = navigation.addListener('blur', onBlur);
      const backSub = BackHandler.addEventListener(
        'hardwareBackPress',
        onHardwareBack
      );

      onFocus();

      return () => {
        unsubscribe();
        unsubscribeBlur();
        backSub.remove();
        (async () => {
          try {
            const state = await TrackPlayer.getState();
            if (state === State.Playing) {
              await TrackPlayer.pause();
            }
          } catch {}
        })();
      };
    }, [navigation, route.params?.returnFromMyReels, refetch])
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
  // console.log('item0', JSON.stringify(reelsData[0], null, 2));
  // console.log('activeItem', JSON.stringify(activeItem, null, 2));
  // console.log('item1', JSON.stringify(reelsData[1], null, 2));
  // console.log('user', reelsData[0]?.poll?.user_answers);
  // console.log('user', reelsData[1]?.poll?.user_answers);

  return (
    <SafeAreaView className='flex-1' edges={[]}>
      <FlatList
        ref={flatListRef}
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
        onEndReachedThreshold={1}
        refreshing={false}
        onRefresh={handleRefresh}
      />
      {(isFetchingNextPage || isRefreshing) && (
        <SafeAreaView
          edges={['left', 'right', 'top']}
          className='absolute left-0 right-0 items-center justify-center z-50 top-10'>
          <ActivityIndicator size='small' color='white' />
        </SafeAreaView>
      )}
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
                  {(() => {
                    const formattedTitle = formatSortReelsType(
                      activeSort.title
                    );
                    return formattedTitle;
                  })()}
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
        <View className='absolute w-[264px] right-[69px] bottom-[24px]'>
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
          setHeight(height);
        }}
      />
      <ShareReels
        sheetRef={shareSheetRef}
        isOpen={isOpenShare}
        photoLink={activeItem?.reel_images[0]?.images.image_url || ''}
        reelId={activeItem?.reel_id as string}
        toggleShareReel={handleShareReelToggle}
        reel={activeItem}
        handleFetchShareLinkToStory={handleFetchShareLinkToStory}
      />
      <TaggedPeople
        sheetRef={taggedSheetRef}
        data={(activeItem && activeItem.people) || {}}
      />
      <CommentsReels
        sheetRef={commentsSheetRef}
        isSheetOpen={isOpenComments}
        reelsId={activeItem?.reel_id as string}
        allowComments
        photoReel={activeItem?.reel_images[0]?.images.image_url || ''}
        toggleShareReel={handleShareReelToggle}
        toggleCommentsReel={handleCommentsReelToggle}
      />
      <ReportActionSheet
        sheetRef={reportSheetRef}
        handleSendReport={handleSendReport}
      />
      <PollReels
        sheetRef={pollSheetRef}
        activeItem={activeItem || undefined}
        dataPoll={dataPoll}
        onPollUpdate={handlePollUpdate}
      />
      {isVisibleNotice && (
        <NoticeTimeHide
          isOpen={isVisibleNotice}
          setIsOpen={() => setIsVisibleNotice(false)}
          text={
            getActiveItemIsSaved()
              ? 'Added to bookmarks'
              : 'Removed from bookmarks'
          }
        />
      )}
    </SafeAreaView>
  );
}

export default ReelsScreen;