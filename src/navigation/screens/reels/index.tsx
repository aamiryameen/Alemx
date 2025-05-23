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
  ActivityIndicator
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Video from 'react-native-video';
import Slider from '@react-native-community/slider';
import { TouchableOpacity } from 'react-native-gesture-handler';
import { useNavigation } from '@react-navigation/native';
import { BottomSheetModal } from '@gorhom/bottom-sheet';

import useUser from 'store/user';
import { formatSortReelsType } from 'lib/utils/format-types-reels';
import { IS_IOS } from 'lib/constants/platform';

import BlurButton from 'components/blur-button';
import IconButton from 'components/icon-button';
import ReelsDropDown from 'components/reels-dropdown';
import ReelsTagText from 'components/reels-tag-text';
import UserAvatar from 'components/avatar/user';
import ShareReels from 'components/share-reels';
import CommentsReels from 'components/comments-reels';

import { ReelsData } from 'types/services/reels';

import useFeedReels from 'services/reels/get-feed-reels';

import ArrowDownIcon from 'assets/svgs/arrow-down.svg';
import BtcReelsIcon from 'assets/svgs/btc-reels.svg';
import ChatReelsIcon from 'assets/svgs/chat-reels.svg';
import DislikeReelsIcon from 'assets/svgs/dislike-reels.svg';
import DollarReelsIcon from 'assets/svgs/dollar-reels.svg';
import FriendsReelsIcon from 'assets/svgs/friends-reels.svg';
import HeartFullReelsIcon from 'assets/svgs/heart-full-reels.svg';
import HeartReelsIcon from 'assets/svgs/heart-reels.svg';
import LikeReelsIcon from 'assets/svgs/like-reels.svg';
import LineReelsIcon from 'assets/svgs/line-reels.svg';
import MapReelsIcon from 'assets/svgs/map-reels.svg';
import PauseReelsIcon from 'assets/svgs/pause-reels.svg';
import PlusIcon from 'assets/svgs/plus.svg';
import PointsIcon from 'assets/svgs/points.svg';
import RepostReelsIcon from 'assets/svgs/report-reels.svg';
import SaveReelsIcon from 'assets/svgs/save-reels.svg';
import ShareReelsIcon from 'assets/svgs/share-reels.svg';
import PersonReelsIcon from 'assets/svgs/person-reels.svg';
import MarkerReelsIcon from 'assets/svgs/marker-reels.svg';
import TaggedPeople from 'components/tagged-people';
import { Camera } from 'react-native-vision-camera';
import { showErrorToast } from 'lib/utils/toast';
import FastImage from 'react-native-fast-image';

const { height: SCREEN_HEIGHT, width: SCREEN_WIDTH } = Dimensions.get('window');
const videoHeight = 693.4545288085938;
const viewabilityConfig = {
  itemVisiblePercentThreshold: 50
};

export interface DropDownReelsType {
  title: string;
  svg?: React.JSX.Element;
  onPress: () => void;
}

function ReelsScreen() {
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
  const previewRef = useRef(null);
  const user = useUser(state => state.user);
  const navigation = useNavigation();
  const [isVisibleSort, setIsVisibleSort] = useState(false);
  const [isVisibleMenu, setIsVisibleMenu] = useState(false);
  const [activeSort, setActiveSort] = useState({
    title: 'RECOMMENDED',
    svg: <LikeReelsIcon />
  });
  const shareSheetRef = useRef<BottomSheetModal>(null);
  const taggedSheetRef = useRef<BottomSheetModal>(null);
  const commentsSheetRef = useRef<BottomSheetModal>(null);
  const [isOpenShare, setIsOpenShare] = useState(false);
  const [isOpenComments, setIsOpenComments] = useState(false);
  const {
    data,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    refetch,
    isLoading
  } = useFeedReels();
  const [activeItem, setActiveItem] = useState<ReelsData | null>(null);
  const [height, setHeight] = useState(0);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const onViewableItemsChanged = useRef(({ viewableItems }: any) => {
    if (viewableItems.length > 0) {
      setActiveItem(viewableItems[0].item);
    }
  }).current;

  useEffect(() => {
    if (data) {
      const newReels = data.pages.flatMap(page => page.data);
      setStoredReels(prevReels => {
        const uniqueNewReels = newReels.filter(
          newReel => !prevReels.some(prevReel => prevReel.id === newReel.id)
        );
        return [...prevReels, ...uniqueNewReels];
      });
    }
  }, [data]);

  const reelsData = useMemo(() => {
    return storedReels;
  }, [storedReels]);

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
        setActiveSort({
          title: 'RECOMMENDED',
          svg: <LikeReelsIcon />
        }),
          handlePressOutside();
      }
    },
    {
      title: 'FRIENDS',
      svg: <FriendsReelsIcon />,
      onPress: () => {
        setActiveSort({
          title: 'FRIENDS',
          svg: <FriendsReelsIcon />
        }),
          handlePressOutside();
      }
    },
    {
      title: 'NEAR_YOU',
      svg: <MapReelsIcon />,
      onPress: () => {
        setActiveSort({
          title: 'NEAR_YOU',
          svg: <MapReelsIcon />
        }),
          handlePressOutside();
      }
    }
  ];

  const menuTypes: DropDownReelsType[] = [
    {
      title: 'SAVE',
      svg: <SaveReelsIcon />,
      onPress: () => {
        handlePressOutside();
      }
    },
    {
      title: 'NOT_INTERESTED',
      svg: <DislikeReelsIcon />,
      onPress: () => {
        handlePressOutside();
      }
    },
    {
      title: 'REPORT',
      svg: <RepostReelsIcon color='white' />,
      onPress: () => {
        handlePressOutside();
      }
    }
  ];

  function handlePressOutside() {
    if (isVisibleSort) {
      setIsVisibleSort(false);
    }

    if (isVisibleMenu) {
      setIsVisibleMenu(false);
    }
  }

  function handleScroll(event: NativeSyntheticEvent<NativeScrollEvent>) {
    const index = Math.round(event.nativeEvent.contentOffset.y / height);
    setCurrentIndex(index);
    setCurrentTime(0);
    handlePressOutside();
  }

  function handleClickPause(id: number) {
    setIsPause(prev => ({
      ...prev,
      [id]: !prev[id]
    }));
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

  function renderItem({ item }: { item: ReelsData }) {
    const isActive = reelsData[currentIndex]?.id === item.id;
    const isVideo =
      item.reel_images[0]?.images.image_url.endsWith('.mp4') ||
      item.reel_images[0]?.images.image_url.endsWith('.mov') ||
      item.reel_images[0]?.images.image_url.endsWith('.avi');

    const uri = item.reel_images[0]?.images.image_url.startsWith('/')
      ? `file://${item.reel_images[0]?.images.image_url}`
      : item.reel_images[0]?.images.image_url;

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
              paused={isPause[item.id] || !isActive}
              style={{ height: '100%', width: '100%' }}
              volume={0}
              onLoad={meta => setDuration(meta.duration)}
              onProgress={progress => {
                if (!isManuallySeeking) {
                  setCurrentTime(progress.currentTime);
                }
              }}
            />
          ) : (
            <FastImage
              className='w-full h-full'
              source={{ uri, priority: FastImage.priority.normal }}
              resizeMode={FastImage.resizeMode.cover}
            />
          )}
        </TouchableOpacity>
        {isPause[item.id] && (
          <View className='absolute w-full h-full justify-center items-center'>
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
          <>
            <View className='absolute bottom-[33px] left-[0px] bg-transparent w-full px-6 flex-col'>
              <View className='flex-row justify-between mb-[25px]'>
                <View>
                  <BlurButton
                    icon={<DollarReelsIcon />}
                    handleClick={() => {
                      handlePressOutside();
                    }}
                    width={40}
                    height={40}
                    borderRadius={20}
                  />
                  <View className='my-[20px]'>
                    <BlurButton
                      icon={<LineReelsIcon />}
                      handleClick={() => {
                        handlePressOutside();
                      }}
                      width={40}
                      height={40}
                      borderRadius={20}
                    />
                  </View>
                  <BlurButton
                    icon={<BtcReelsIcon />}
                    handleClick={() => {
                      handlePressOutside();
                    }}
                    width={40}
                    height={40}
                    borderRadius={20}
                  />
                </View>
              </View>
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
                  <TouchableOpacity
                    className='px-2 py-[5px] border border-gray-10 rounded-lg'
                    onPress={() => {
                      handlePressOutside();
                    }}>
                    <Text className='font-normal text-[14px] text-center text-lm-primary'>
                      Follow
                    </Text>
                  </TouchableOpacity>
                </View>
                <ReelsTagText
                  caption={item.caption}
                  mentioned_users={item.mentioned_users as any}
                  customHandle={handlePressOutside}
                />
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
                          {item.location.name}, {item.location.city}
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
                }}>
                {item.is_liked ? <HeartFullReelsIcon /> : <HeartReelsIcon />}
                <Text className='font-medium text-[13px] font-inter text-lm-primary mt-[5px]'>
                  {item.total_likes}
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                className='flex-col items-center my-[20px]'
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
          </>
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

  async function handleNavigateToAddReel() {
    const cameraPermission = await Camera.requestCameraPermission();
    const microphonePermission = await Camera.requestMicrophonePermission();

    if (cameraPermission === 'denied' || microphonePermission === 'denied') {
      showErrorToast('Camera or Microphone permission not granted.');
    } else {
      navigation.navigate('AddReel');
    }
  }

  const handleRefresh = useCallback(async () => {
    try {
      setIsRefreshing(true);
      setStoredReels([]);
      await refetch();
    } catch (error) {
      console.error('[ReelsScreen] Error refreshing:', error);
    } finally {
      setIsRefreshing(false);
    }
  }, [refetch]);

  useEffect(() => {
    if (reelsData.length === 0 && !isLoading && !isFetchingNextPage) {
      console.log('[ReelsScreen] No reels available, attempting to refetch');
      handleRefresh();
    }
  }, [reelsData.length, isLoading, isFetchingNextPage, handleRefresh]);

  return (
    <SafeAreaView className='flex-1' edges={[]}>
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
      {(isFetchingNextPage || isRefreshing) && (
        <View className='absolute bottom-8 left-0 right-0 items-center justify-center z-50'>
          <View className='bg-black/50 px-4 py-2 rounded-full'>
            <ActivityIndicator size='small' color='white' />
          </View>
        </View>
      )}
      {isSliderVisible && (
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
      {isPreviewVisible && (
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
            muted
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
          setHeight(height);
        }}
      />
      <ShareReels sheetRef={shareSheetRef} isOpen={isOpenShare} />
      <TaggedPeople
        sheetRef={taggedSheetRef}
        data={(activeItem && activeItem.people) || {}}
      />
      <CommentsReels
        sheetRef={commentsSheetRef}
        isSheetOpen={isOpenComments}
        reelsId={activeItem?.reel_id as string}
        allowComments
      />
    </SafeAreaView>
  );
}

export default ReelsScreen;
