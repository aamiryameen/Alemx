import React, { useCallback, useEffect, useRef, useState } from 'react';

import {
  View,
  Text,
  TouchableOpacity,
  Dimensions,
  ScrollView,
  Platform,
  PermissionsAndroid,
  Permission
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';
import Video from 'react-native-video';
import FastImage from 'react-native-fast-image';
import Slider from '@react-native-community/slider';
import { Camera } from 'react-native-vision-camera';
import RNFS from 'react-native-fs';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { BottomSheetModal } from '@gorhom/bottom-sheet';
import { CameraRoll } from '@react-native-camera-roll/camera-roll';
import Sound from 'react-native-sound';

import { getOneReel } from 'services/reels/get-one-reel';
import { likeReel } from 'services/reels/like-reel';
import { unlikeReel } from 'services/reels/unlike-reel';
import { reportReel } from 'services/reels/report-reel';
import { addToBookmarksReel } from 'services/reels/add-to-bookmarks';
import { addToArchiveReel } from 'services/reels/add-to-archive';
import { deleteReel } from 'services/reels/delete-reel';

import useUser from 'store/user';

import { ReelsStackScreenProps, RootStackScreenProps } from 'types/navigation';
import { ReelCreateData } from '../add-reel';
import { ReelsData } from 'types/services/reels';
import { DropDownReelsType } from '../reels';

import ReelsTagText from 'components/reels-tag-text';
import BlurButton from 'components/blur-button';
import UserAvatar from 'components/avatar/user';
import IconButton from 'components/icon-button';
import ReelsDropDown from 'components/reels-dropdown';
import ShareReels from 'components/share-reels';
import TaggedPeople from 'components/tagged-people';
import CommentsReels from 'components/comments-reels';
import ReportActionSheet from 'components/report-action-sheet';
import NoticeTimeHide from 'components/notice-time-hide';
import CancelPollReel from 'components/cancel-poll-reel';
import LoadingModal from 'components/modals/loading';
import FilteredImageWrapper from 'components/filtered-image-wrapper';

import { IS_ANDROID, IS_IOS } from 'lib/constants/platform';
import { formatSortReelsType } from 'lib/utils/format-types-reels';
import { showErrorToast, showSuccessToast } from 'lib/utils/toast';

import PauseReelsIcon from 'assets/svgs/pause-reels.svg';
import PlusIcon from 'assets/svgs/plus.svg';
import PersonReelsIcon from 'assets/svgs/person-reels.svg';
import MarkerReelsIcon from 'assets/svgs/marker-reels.svg';
import HeartFullReelsIcon from 'assets/svgs/heart-full-reels.svg';
import HeartReelsIcon from 'assets/svgs/heart-reels.svg';
import ChatReelsIcon from 'assets/svgs/chat-reels.svg';
import PointsIcon from 'assets/svgs/points.svg';
import RepostReelsIcon from 'assets/svgs/report-reels.svg';
import SaveReelsIcon from 'assets/svgs/save-reels.svg';
import ShareReelsIcon from 'assets/svgs/share-reels.svg';
import ArrowDownIcon from 'assets/svgs/arrow-down.svg';
import DislikeReelsIcon from 'assets/svgs/dislike-reels.svg';
import DownloadReelsIcon from 'assets/svgs/download-reels.svg';
import SettingsReelsIcon from 'assets/svgs/settings-reel.svg';
import ArchiveReelsIcon from 'assets/svgs/archive-reels.svg';
import TrashIcon from 'assets/svgs/trash.svg';
import BrokenImage from 'assets/svgs/broken-image.svg';

const { height: SCREEN_HEIGHT, width: SCREEN_WIDTH } = Dimensions.get('window');

function ReelViewScreen({ route }: ReelsStackScreenProps<'ReelView'>) {
  const { reelId } = route.params;
  const [isLoading, setIsLoading] = useState(true);
  const [reel, setReel] = useState<ReelsData | null>(null);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [duration, setDuration] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [isManuallySeeking, setIsManuallySeeking] = useState(false);
  const videoPlayerRef = useRef<any>(null);
  const [isSliderVisible, setIsSliderVisible] = useState(true);
  const [previewPosition, setPreviewPosition] = useState(0);
  const [isPreviewVisible, setIsPreviewVisible] = useState(false);
  const previewRef = useRef(null);
  const user = useUser(state => state.user);
  const navigation = useNavigation();
  const [isVisibleSort, setIsVisibleSort] = useState(false);
  const [isVisibleMenu, setIsVisibleMenu] = useState(false);
  const shareSheetRef = useRef<BottomSheetModal>(null);
  const taggedSheetRef = useRef<BottomSheetModal>(null);
  const commentsSheetRef = useRef<BottomSheetModal>(null);
  const reportSheetRef = useRef<BottomSheetModal>(null);
  const [isOpenShare, setIsOpenShare] = useState(false);
  const [isOpenComments, setIsOpenComments] = useState(false);
  const [height, setHeight] = useState(0);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const isVideo =
    reel?.reel_images[0]?.images.image_url.endsWith('.mp4') ||
    reel?.reel_images[0]?.images.image_url.endsWith('.mov') ||
    reel?.reel_images[0]?.images.image_url.endsWith('.avi');
  const [isPause, setIsPause] = useState(false);
  const [isVisibleTimeHide, setIsVisibleTimeHide] = useState(false);
  const [isVisibleDelete, setIsVisibleDelete] = useState(false);
  const [musicPlayer, setMusicPlayer] = useState<Sound | null>(null);
  const [wasPlaying, setWasPlaying] = useState(false);
  const [isScreenFocused, setIsScreenFocused] = useState(true);
  const lastActiveItemRef = useRef<ReelsData | null>(null);

  const menuTypes: DropDownReelsType[] =
    user?.user_id === reel?.profile?.user_id
      ? [
          {
            title: 'Add to bookmarks',
            svg: <SaveReelsIcon />,
            onPress: () => {
              handleAddToBookmarksReel(reel?.reel_id as string);
            }
          },
          {
            title: 'Save to device',
            svg: <DownloadReelsIcon />,
            onPress: () => {
              handlePressOutside();
              saveMediaToGallery(
                reel?.reel_images[0]?.images.image_url as string
              );
            }
          },
          {
            title: 'Settings',
            svg: <SettingsReelsIcon />,
            onPress: () => {
              handlePressOutside();
              navigation.navigate('EditReel', {
                reelId: reel?.reel_id as string,
                refetch: () => {}
              });
            }
          },
          {
            title: 'Add to archive',
            svg: <ArchiveReelsIcon />,
            onPress: () => handleAddToArchiveReel(reel?.reel_id as string)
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
              handleOpenSheetReport();
            }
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

      const videoExtensions = ['mov', 'mp4', 'avi', 'mkv', 'flv'];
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

      const savedUri = await CameraRoll.save(localPath, {
        type: mediaType,
        album: 'Reels'
      });

      console.log('✅ Saved to gallery:', savedUri);
      showSuccessToast('Reel saved to gallery');
    } catch (error) {
      console.error('Error saving to gallery:', error);
    }
  }

  async function handleAddToArchiveReel(reel_id: string) {
    if (reel_id) {
      try {
        await addToArchiveReel(reel_id);
        handlePressOutside();
        setIsVisibleTimeHide(true);
      } catch (e) {
        console.error('Error adding to archive: ' + e);
      }
    }
  }

  async function handleAddToBookmarksReel(reel_id: string) {
    if (reel_id) {
      try {
        await addToBookmarksReel(reel_id);
        handlePressOutside();
      } catch (e) {
        console.error('Error adding to archive: ' + e);
      }
    }
  }

  const handleOpenSheetReport = useCallback(() => {
    reportSheetRef.current?.present();
  }, []);

  function handlePressOutside() {
    if (isVisibleSort) {
      setIsVisibleSort(false);
    }

    if (isVisibleMenu) {
      setIsVisibleMenu(false);
    }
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

  const handleOpenTaggedSheet = useCallback(() => {
    taggedSheetRef.current?.present();
  }, []);

  function handleRedirectToLocation() {
    if (reel?.location) {
      navigation.navigate('LocationReels', { location: reel?.location });
    }
  }

  async function handleLikeReelToggle() {
    if (!reel) return;

    try {
      const isLiked = !reel.is_liked;
      const likesCount = isLiked ? reel.total_likes + 1 : reel.total_likes - 1;

      setReel(prev =>
        prev
          ? {
              ...prev,
              is_liked: isLiked,
              total_likes: likesCount
            }
          : null
      );

      if (isLiked) {
        await likeReel(reel.reel_id);
      } else {
        await unlikeReel(reel.reel_id);
      }
    } catch (e) {
      console.error('Error toggling like: ' + e);
    }
  }

  const handleOpenSheetComments = useCallback(() => {
    commentsSheetRef.current?.present();
    setIsOpenComments(true);
  }, []);

  const handleOpenSheet = useCallback(() => {
    shareSheetRef.current?.present();
    setIsOpenShare(true);
  }, []);

  function handleSeek(value: number) {
    if (reel) {
      const currentId = reel?.id;
      const currentVideoRef = videoPlayerRef.current;

      if (currentVideoRef) {
        setIsManuallySeeking(true);
        currentVideoRef.seek(value);
        setCurrentTime(value);

        handleClickPause();

        setTimeout(() => {
          handleClickPause();
          setIsManuallySeeking(false);
        }, 100);
      }
    }
  }

  async function handleDeleteReel(reel_id: string) {
    if (reel_id) {
      try {
        await deleteReel(reel_id);
        navigation.goBack();
        setIsVisibleDelete(false);
        showSuccessToast('Reel deleted successfully');
      } catch (e) {
        console.error('Error deleting reel: ' + e);
      }
    }
  }

  async function handleNavigateToAddReel() {
    const cameraPermission = await Camera.requestCameraPermission();
    const microphonePermission = await Camera.requestMicrophonePermission();

    if (cameraPermission === 'denied' || microphonePermission === 'denied') {
      showErrorToast('Camera or Microphone permission not granted.');
    } else {
      navigation.navigate('AddReel');
    }
  }

  function handleShareReelToggle() {
    if (!reel) return;

    const shareCount = reel.total_shares + 1;

    setReel(prev =>
      prev
        ? {
            ...prev,
            total_shares: shareCount
          }
        : null
    );
  }

  function handleCommentsReelToggle() {
    if (!reel) return;

    const commentsCount = reel.total_comments + 1;

    setReel(prev =>
      prev
        ? {
            ...prev,
            total_comments: commentsCount
          }
        : null
    );
  }

  const handleCloseReportSheet = useCallback(() => {
    if (reportSheetRef?.current) {
      reportSheetRef.current.dismiss();
    }
  }, []);

  async function handleSendReport(reason: string) {
    if (reason && reel?.id) {
      try {
        const data = {
          content_type: 'POST',
          content_id: reel?.id,
          report: reason
        };

        await reportReel(data);
        showSuccessToast('Report successfully sent');
        handleCloseReportSheet();
      } catch (e) {
        console.log('Error send report: ' + e);
      }
    }
  }

  function handleClickPause() {
    setIsPause(prev => {
      const newPauseState = !prev;

      if (musicPlayer) {
        if (newPauseState) {
          musicPlayer.pause();
        } else {
          musicPlayer.play(success => {
            if (!success) {
              console.error('Error resuming music');
            }
          });
        }
      }

      return newPauseState;
    });
  }

  function renderItem() {
    const uri = reel?.reel_images[0]?.images.image_url.startsWith('/')
      ? `file://${reel?.reel_images[0]?.images.image_url}`
      : reel?.reel_images[0]?.images.image_url;
    const rawFilters = reel?.reel_images[0]?.images.filters;
    const parsedFilters = (() => {
      if (!rawFilters) return null;
      if (typeof rawFilters === 'object') return rawFilters;
      if (typeof rawFilters === 'string') {
        try {
          return JSON.parse(rawFilters.replace(/'/g, '"'));
        } catch (e) {
          console.warn('Failed to parse filters:', e);
          return null;
        }
      }
      return null;
    })();

    return (
      <View style={{ height: height, width: '100%' }}>
        <TouchableOpacity
          onPress={() => {
            handleClickPause();
            handlePressOutside();
          }}
          activeOpacity={1}>
          {isVideo ? (
            <Video
              ref={videoPlayerRef}
              source={{ uri }}
              resizeMode='cover'
              repeat
              paused={isPause}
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
            <FilteredImageWrapper
              uri={uri as string}
              filter={parsedFilters?.filter}
              intensity={parsedFilters?.intensity}
              style={{ width: '100%', height: '100%' }}
            />
          )}
        </TouchableOpacity>
        {isPause && (
          <View 
            style={{
              position: 'absolute',
              top: '50%',
              left: '50%',
              transform: [{ translateX: -40 }, { translateY: -40 }],
              zIndex: 50
            }}
          >
            <BlurButton
              icon={<PauseReelsIcon />}
              handleClick={() => {
                handleClickPause();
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
                      handleRedirectToProfileUser(reel?.profile?.user_id || '');
                      handlePressOutside();
                    }}>
                    <UserAvatar
                      category={'GRAY'}
                      className='w-10 h-10'
                      source={{ uri: reel?.profile?.profile_photo }}
                    />
                    <Text className='font-normal text-[14px] text-center text-lm-primary ml-[10px]'>
                      {reel?.profile?.nickname}
                    </Text>
                  </TouchableOpacity>
                  {user?.user_id !== reel?.profile?.user_id && (
                    <TouchableOpacity
                      className='px-2 py-[5px] border border-gray-10 rounded-lg'
                      onPress={() => {
                        handlePressOutside();
                      }}>
                      <Text className='font-normal text-[14px] text-center text-lm-primary'>
                        Follow
                      </Text>
                    </TouchableOpacity>
                  )}
                </View>
                {reel?.caption && (
                  <ReelsTagText
                    caption={reel?.caption}
                    mentioned_users={{}}
                    customHandle={handlePressOutside}
                  />
                )}
                {(reel?.people || reel?.location) && (
                  <ScrollView
                    horizontal
                    className='mt-[10px] mr-[75px]'
                    showsHorizontalScrollIndicator={false}>
                    {reel?.people && Object.keys(reel?.people).length > 0 && (
                      <TouchableOpacity
                        className='flex-row items-center py-2 px-3 rounded-3xl border border-gray-2 bg-[#3d3b3a]'
                        onPress={handleOpenTaggedSheet}>
                        <PersonReelsIcon />
                        <Text className='font-inter font-normal text-[12px] text-lm-primary ml-[6px]'>
                          {Object.keys(reel.people).length} people
                        </Text>
                      </TouchableOpacity>
                    )}
                    {reel.location && (
                      <TouchableOpacity
                        className={`${
                          reel.people && Object.keys(reel.people).length > 0
                            ? 'ml-[10px]'
                            : ''
                        } flex-row items-center py-2 px-3 rounded-3xl border border-gray-2 bg-[#3d3b3a]`}
                        onPress={handleRedirectToLocation}>
                        <MarkerReelsIcon />
                        <Text className='font-inter font-normal text-[12px] text-lm-primary ml-[6px]'>
                          {reel.location.name}, {reel.location.city}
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
                  handleLikeReelToggle();
                }}>
                {reel?.is_liked ? <HeartFullReelsIcon /> : <HeartReelsIcon />}
                <Text className='font-medium text-[13px] font-inter text-lm-primary mt-[5px]'>
                  {reel?.total_likes}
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
                  {reel?.total_comments}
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
                  {reel?.total_shares}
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

  async function fetchReelData() {
    try {
      setIsLoading(true);
      const res: any = await getOneReel(reelId);

      if (res.success && res.data) {
        setReel(res.data);
      }
    } catch (e) {
      console.log('Error fetch reel: ' + e);
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    if (reelId) {
      fetchReelData();
    }
  }, [reelId]);

  // useEffect(() => {
  //   if (musicPlayer) {
  //     musicPlayer.stop();
  //     musicPlayer.release();
  //     setMusicPlayer(null);
  //   }

  //   if (!reel || !reel.reel_music || reel.reel_music.length === 0) {
  //     return;
  //   }

  //   const music = reel.reel_music[0];
  //   if (!music?.music?.music_url) {
  //     return;
  //   }

  //   const newMusic = new Sound(music.music.music_url, '', error => {
  //     if (error) {
  //       console.error('Error loading music:', error);
  //       return;
  //     }

  //     if (music.volume) {
  //       newMusic.setVolume(music.volume);
  //     }

  //     if (music.start_time) {
  //       const startTime =
  //         typeof music.start_time === 'string'
  //           ? parseFloat(music.start_time)
  //           : music.start_time;
  //       newMusic.setCurrentTime(startTime);
  //     }

  //     newMusic.setNumberOfLoops(-1);

  //     newMusic.play(success => {
  //       if (!success) {
  //         console.error('Error playing music');
  //       }
  //     });

  //     const checkPlayback = () => {
  //       newMusic.getCurrentTime(currentTime => {
  //         const duration = newMusic.getDuration();

  //         if (music.end_time && currentTime >= music.end_time) {
  //           if (music.start_time) {
  //             const startTime =
  //               typeof music.start_time === 'string'
  //                 ? parseFloat(music.start_time)
  //                 : music.start_time;
  //             newMusic.setCurrentTime(startTime);
  //           } else {
  //             newMusic.setCurrentTime(0);
  //           }
  //         } else if (currentTime >= duration - 0.1) {
  //           if (music.start_time) {
  //             const startTime =
  //               typeof music.start_time === 'string'
  //                 ? parseFloat(music.start_time)
  //                 : music.start_time;
  //             newMusic.setCurrentTime(startTime);
  //           } else {
  //             newMusic.setCurrentTime(0);
  //           }
  //         }
  //       });
  //     };

  //     const interval = setInterval(checkPlayback, 100);

  //     return () => {
  //       clearInterval(interval);
  //     };
  //   });

  //   setMusicPlayer(newMusic);

  //   return () => {
  //     if (newMusic) {
  //       newMusic.stop();
  //       newMusic.release();
  //     }
  //   };
  // }, [reel]);

  useEffect(() => {
    if (reel) {
      lastActiveItemRef.current = reel;
    }
  }, [reel]);

  useFocusEffect(
    useCallback(() => {
      const onFocus = () => {
        setIsScreenFocused(true);
        if (
          wasPlaying &&
          lastActiveItemRef.current?.reel_music?.[0]?.music?.music_url
        ) {
          const music = lastActiveItemRef.current.reel_music[0];
          const newMusic = new Sound(music.music.music_url, '', error => {
            if (error) {
              console.error('Error loading music:', error);
              return;
            }

            if (music.volume) {
              newMusic.setVolume(music.volume);
            }

            if (music.start_time) {
              const startTime =
                typeof music.start_time === 'string'
                  ? parseFloat(music.start_time)
                  : music.start_time;
              newMusic.setCurrentTime(startTime);
            }

            newMusic.setNumberOfLoops(-1);
            newMusic.play(success => {
              if (!success) {
                console.error('Error playing music');
              }
            });

            const checkPlayback = () => {
              newMusic.getCurrentTime(currentTime => {
                const duration = newMusic.getDuration();

                if (
                  music.end_time &&
                  currentTime >= parseFloat(music.end_time.toString())
                ) {
                  if (music.start_time) {
                    const startTime =
                      typeof music.start_time === 'string'
                        ? parseFloat(music.start_time)
                        : music.start_time;
                    newMusic.setCurrentTime(startTime);
                  } else {
                    newMusic.setCurrentTime(0);
                  }
                } else if (currentTime >= duration - 0.1) {
                  if (music.start_time) {
                    const startTime =
                      typeof music.start_time === 'string'
                        ? parseFloat(music.start_time)
                        : music.start_time;
                    newMusic.setCurrentTime(startTime);
                  } else {
                    newMusic.setCurrentTime(0);
                  }
                }
              });
            };

            const interval = setInterval(checkPlayback, 100);
            setMusicPlayer(newMusic);

            return () => {
              clearInterval(interval);
            };
          });
        }
      };

      const onBlur = () => {
        setIsScreenFocused(false);
        if (musicPlayer) {
          setWasPlaying(!musicPlayer.isPlaying());
          musicPlayer.stop();
          musicPlayer.release();
          setMusicPlayer(null);
        }
      };

      const unsubscribe = navigation.addListener('focus', onFocus);
      const unsubscribeBlur = navigation.addListener('blur', onBlur);

      onFocus();

      return () => {
        unsubscribe();
        unsubscribeBlur();
        if (musicPlayer) {
          musicPlayer.stop();
          musicPlayer.release();
          setMusicPlayer(null);
        }
      };
    }, [wasPlaying, navigation])
  );

  useEffect(() => {
    if (!isScreenFocused) return;

    if (musicPlayer) {
      musicPlayer.stop();
      musicPlayer.release();
      setMusicPlayer(null);
    }

    if (!reel || !reel.reel_music || reel.reel_music.length === 0) {
      return;
    }

    const music = reel.reel_music[0];
    if (!music?.music?.music_url) {
      return;
    }

    const newMusic = new Sound(music.music.music_url, '', error => {
      if (error) {
        console.error('Error loading music:', error);
        return;
      }

      if (music.volume) {
        newMusic.setVolume(music.volume);
      }

      if (music.start_time) {
        const startTime =
          typeof music.start_time === 'string'
            ? parseFloat(music.start_time)
            : music.start_time;
        newMusic.setCurrentTime(startTime);
      }

      newMusic.setNumberOfLoops(-1);

      newMusic.play(success => {
        if (!success) {
          console.error('Error playing music');
        } else {
          setWasPlaying(true);
        }
      });

      const checkPlayback = () => {
        newMusic.getCurrentTime(currentTime => {
          const duration = newMusic.getDuration();

          if (
            music.end_time &&
            currentTime >= parseFloat(music.end_time.toString())
          ) {
            if (music.start_time) {
              const startTime =
                typeof music.start_time === 'string'
                  ? parseFloat(music.start_time)
                  : music.start_time;
              newMusic.setCurrentTime(startTime);
            } else {
              newMusic.setCurrentTime(0);
            }
          } else if (currentTime >= duration - 0.1) {
            if (music.start_time) {
              const startTime =
                typeof music.start_time === 'string'
                  ? parseFloat(music.start_time)
                  : music.start_time;
              newMusic.setCurrentTime(startTime);
            } else {
              newMusic.setCurrentTime(0);
            }
          }
        });
      };

      const interval = setInterval(checkPlayback, 100);

      return () => {
        clearInterval(interval);
      };
    });

    setMusicPlayer(newMusic);

    return () => {
      if (newMusic) {
        newMusic.stop();
        newMusic.release();
      }
    };
  }, [reel, isScreenFocused]);

  return (
    <SafeAreaView className='flex-1' edges={[]}>
      {isLoading && <LoadingModal />}
      {renderItem()}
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
              uri: reel?.reel_images[0]?.images.image_url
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
              <View />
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
      <ShareReels
        sheetRef={shareSheetRef}
        isOpen={isOpenShare}
        photoLink={reel?.reel_images[0]?.images.image_url || ''}
        reelId={reel?.reel_id as string}
        toggleShareReel={handleShareReelToggle}
      />
      <TaggedPeople
        sheetRef={taggedSheetRef}
        data={(reel && reel.people) || {}}
      />
      <CommentsReels
        sheetRef={commentsSheetRef}
        isSheetOpen={isOpenComments}
        reelsId={reel?.reel_id as string}
        allowComments
        photoReel={reel?.reel_images[0]?.images.image_url || ''}
        toggleShareReel={handleShareReelToggle}
        toggleCommentsReel={handleCommentsReelToggle}
      />
      <ReportActionSheet
        sheetRef={reportSheetRef}
        handleSendReport={handleSendReport}
      />
      {isVisibleTimeHide && (
        <NoticeTimeHide
          isOpen={isVisibleTimeHide}
          setIsOpen={() => setIsVisibleTimeHide(false)}
          text='Saved to archive'
        />
      )}
      {isVisibleDelete && (
        <CancelPollReel
          isOpen={isVisibleDelete}
          setIsOpen={() => setIsVisibleDelete(false)}
          handleDelete={() => handleDeleteReel(reel?.reel_id as string)}
          title='Do you want to delete this reel?'
          btnText='Delete'
        />
      )}
    </SafeAreaView>
  );
}

export default ReelViewScreen;
