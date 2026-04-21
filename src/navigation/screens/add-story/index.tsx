import React, { useCallback, useEffect, useRef, useState } from 'react';

import {
  View,
  TouchableOpacity,
  Text,
  ScrollView,
  PanResponder,
  Animated as AnimatedRN
} from 'react-native';

import { Camera, useCameraDevices } from 'react-native-vision-camera';
import { launchImageLibrary } from 'react-native-image-picker';
import Animated, {
  useSharedValue,
  useAnimatedProps,
  withTiming,
  runOnJS
} from 'react-native-reanimated';
import FastImage from 'react-native-fast-image';

import Svg, { Circle } from 'react-native-svg';

import LoadingModal from 'components/modals/loading';
import IconButton from 'components/icon-button';
import EditStory from '../edit-story';
import PreviewStory from 'navigation/preview-story';

import { useNavigation } from '@react-navigation/native';

import useUser from 'store/user';
import useFeedStories from 'services/stories/get-feed-stories';
import { uploadStoryContent } from 'services/stories/upload-story-content';
import { addStory } from 'services/stories/add-story';

import { showErrorToast, showSuccessToast } from 'lib/utils/toast';
import { getAccessToken } from 'lib/utils/user';
import { generateUniqueId } from 'lib/utils/generateUniqueId';
import { IS_IOS } from 'lib/constants/platform';
import { getFileNameWithType, getImageFormat } from 'lib/utils/split-link';
import useCompression from 'hooks/useCompression';
import { uploadWithCompression } from 'services/compression/compressedUpload';
import { formatFileSize } from 'lib/utils/compression';

import type { LocationDataResponse } from 'types/form/adv-form';
import { fetchStoryById } from 'services/reels/fetch-share-link';

import RecordIcon from 'assets/svgs/record.svg';
import FlashIcon from 'assets/svgs/flash.svg';
import CloseIcon from 'assets/svgs/closeTiny.svg';
import ReverseIcon from 'assets/svgs/reverse.svg';
import GalleryIcon from 'assets/svgs/gallery-story.svg';
import TrackPlayer from 'react-native-track-player';
import useCurrentStories from 'services/stories/get-current-stories';

export interface RecordStoryData {
  uri: string;
  height: number;
  width: number;
  duration: number;

  id: string;
  fileName: string;
  fileSize: number;
  type: string;
}

export interface UploadStoryData {
  uri: string;
  isRawPhoto: boolean;
  height: number;
  orientation: string;
  width: number;

  id: string;
  story_id?: string;
  fileName: string;
  fileSize: number;
  type: string;
}

export interface StoriesContentData {
  content: RecordStoryData | UploadStoryData;
  text:
    | {
        text: string;
        x: number;
        y: number;
      }[]
    | null;
  type: 'upload' | 'record';
  totalLikes?: number;
  totalComments?: number;
  isLiked?: boolean;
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

export interface StoriesData {
  id: string;
  content: StoriesContentData[];
  date: Date;
  file: {
    id: string;
    uri: string;
    height: number;
    width: number;
    fileName: string;
    fileSize: number;
    type: string;
  } | null;
  totalLikes?: number;
  totalComments?: number;
  isLiked?: boolean;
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

export interface StoryMusic {
  id: string;
  fileCopyUri: string;
  fileSize: number;
  fileName: string;
  type: string;
  uri: string;
  height: number;
  width: number;
}

const MAX_RECORDING_TIME = 60000;
const zoomLevels = [1, 2, 3];

function AddStoryScreen({
  route
}: {
  route: { params?: { storyId?: string; reel?: any } };
}) {
  const { storyId } = route.params || { storyId: undefined };
  const currentStep = (route.params as any)?.step || 1;
  const AnimatedCircle = Animated.createAnimatedComponent(Circle);

  const cameraRef = useRef<Camera>(null);
  const devices = useCameraDevices();
  const [cameraPosition, setCameraPosition] = useState<'front' | 'back'>(
    'back'
  );
  const device = devices?.find(d => d.position === cameraPosition);
  const [isRecording, setIsRecording] = useState(false);
  const [stories, setStories] = useState<StoriesData>();
  const progress = useSharedValue(0);
  const navigation = useNavigation();
  const [flashOn, setFlashOn] = useState(false);
  const [zoom, setZoom] = useState(1);
  let pressTimeout: NodeJS.Timeout;
  const [step, setStep] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const uploadedImageIdsRef = useRef<number[]>([]);
  const [location, setLocation] = useState<LocationDataResponse | null>(null);
  const user = useUser(state => state.user);
  const [music, setMusic] = useState<StoryMusic | null>(null);
  const { refetch } = useFeedStories();
  const [allowComments, setAllowComments] = useState(true);
  const [cameraReady, setCameraReady] = useState(false);
  // const [isPlaying, setIsPlaying] = useState(false); // Removed as per edit hint

  // Use compression hook
  const {
    isCompressing,
    compressionProgress,
    compressionStatus,
    compressMedia,
    compressMultipleMedia
  } = useCompression();

  useEffect(() => {
    setStep(currentStep ? currentStep : 1);
  }, [currentStep]);

  useEffect(() => {
    async function fetchStory() {}
    if (storyId) {
      fetchStory();
    }
  }, [storyId]);

  useEffect(() => {
    TrackPlayer.setupPlayer();
    return () => {
      TrackPlayer.reset();
    };
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      setCameraReady(true);
    }, 500);

    return () => clearTimeout(timer);
  }, []);

  // useEffect(() => {

  //   async function playMusic() {
  //     await TrackPlayer.reset();
  //     if (music?.uri) {
  //       await TrackPlayer.add({
  //         id: music.id,
  //         url: music.uri,
  //         title: 'Story Music',
  //         artist: ''
  //       });
  //       await TrackPlayer.play();
  //       setIsPlaying(true);
  //     } else {
  //       setIsPlaying(false);
  //     }
  //   }
  //   playMusic();
  //   return () => {
  //     TrackPlayer.stop();
  //     setIsPlaying(false);
  //   };
  // }, [music]); // Removed as per edit hint

  // useTrackPlayerEvents([Event.PlaybackQueueEnded], async event => {
  //   if (event.type === Event.PlaybackQueueEnded && music?.uri) {
  //     await TrackPlayer.seekTo(0);
  //     await TrackPlayer.play();
  //   }
  // }); // Removed as per edit hint

  // function handlePauseMusic() { // Removed as per edit hint
  //   setIsPlaying(false);
  //   TrackPlayer.getState().then(state => {
  //     if (state === State.Playing) {
  //       TrackPlayer.pause();
  //     }
  //   });
  // }

  // function handlePlayMusic() { // Removed as per edit hint
  //   setIsPlaying(true);
  //   TrackPlayer.getState().then(state => {
  //     if (state !== State.Playing) {
  //       TrackPlayer.play();
  //     }
  //   });
  // }

  const animatedProps = useAnimatedProps(() => {
    const strokeDashoffset = 2 * Math.PI * 75 * (1 - progress.value);
    return {
      strokeDashoffset
    };
  });


  const requestPermissions = async () => {
    const cameraPermission = await Camera.requestCameraPermission();
    const microphonePermission = await Camera.requestMicrophonePermission();

    if (cameraPermission === 'denied' || microphonePermission === 'denied') {
      showErrorToast('Camera or Microphone permission not granted.');
    }
  };

  async function openGallery() {
    try {
      const result = await launchImageLibrary({
        mediaType: 'mixed',
        selectionLimit: 10
      });

      if (result.assets && result.assets.length > 0) {
        const allowedImageTypes = [
          'image/jpeg',
          'image/jpg',
          'image/png',
          'image/gif',
          'image/webp'
        ];

        const validAssets = result.assets.filter(asset => {
          const isImage = asset.type?.startsWith('image');
          const isVideo = asset.type?.startsWith('video');
          const fileSizeMB = (asset.fileSize ?? 0) / (1024 * 1024);
          const duration = asset.duration ?? 0;

          if (isImage) {
            if (!allowedImageTypes.includes(asset.type ?? '')) {
              showErrorToast(`Unsupported image type: ${asset.type}`);
              return false;
            }
            if (fileSizeMB > 30) {
              showErrorToast('Maximum photo size — 30MB');
              return false;
            }
          }

          if (isVideo) {
            const fileExtension =
              asset.fileName?.split('.').pop()?.toLowerCase() ?? '';
            const allowedVideoExtensions = ['mp4', 'mov', 'mkv', 'avi'];

            if (!allowedVideoExtensions.includes(fileExtension)) {
              showErrorToast(
                `Unsupported video format: .${fileExtension.toUpperCase()}`
              );
              return false;
            }
            if (fileSizeMB > 4096) {
              showErrorToast('Maximum video size — 4GB');
              return false;
            }
            if (duration > 60) {
              showErrorToast('Maximum video duration — 60 seconds');
              return false;
            }
          }

          return true;
        });

        if (validAssets.length === 0) return;

        // Process each selected media with compression using hook
        const mediaFiles = result.assets.map(asset => ({
          uri: asset.uri ?? '',
          fileName: asset.fileName ?? '',
          fileSize: asset.fileSize ?? 0,
          type: asset.type ?? '',
          width: asset.width,
          height: asset.height,
          duration: asset.duration
        }));

        const compressedMediaFiles = await compressMultipleMedia(mediaFiles, {
          thresholdMB: 3,
          mediaType: 'story'
        });

        const newContents = compressedMediaFiles.map((compressedMedia, index) => ({
          content: {
            id: generateUniqueId(),
            uri: compressedMedia.uri,
            isRawPhoto: compressedMedia.type.startsWith('image'),
            height: compressedMedia.height || 0,
            orientation: 'portrait',
            width: compressedMedia.width || 0,
            fileName: compressedMedia.fileName,
            fileSize: compressedMedia.compressedSize,
            type: compressedMedia.type
          },
          text: null,
          type: 'upload'
        }));

        const newStories = newContents.map(content => ({
          id: generateUniqueId(),
          content: [content],
          date: new Date(),
          file: null
        }));

        setStories((prevStories: StoriesData | undefined) => {
          if (prevStories) {
            return {
              ...prevStories,
              content: [
                ...prevStories.content,
                ...newContents
              ] as StoriesContentData[]
            };
          } else {
            return {
              id: generateUniqueId(),
              content: newContents as StoriesContentData[],
              date: new Date(),
              file: null
            };
          }
        });

        setStep(2);
      }
    } catch (error) {
      console.error('Error opening gallery:', error);
      showErrorToast('Failed to open gallery.');
    }
  }

  async function takePhoto() {
    if (!cameraRef.current) return;

    try {
      const photo = await cameraRef.current.takePhoto({
        flash: flashOn ? 'on' : 'off'
      });

      console.log('📸 Photo captured, starting compression...');
      
      // Compress the photo using hook
      const compressedPhoto = await compressMedia({
        uri: photo.path,
        fileName: getFileNameWithType(photo.path),
        fileSize: 0, // Will be calculated by compression service
        type: `image/${getImageFormat(photo.path)}`,
        width: photo.width,
        height: photo.height
      }, {
        thresholdMB: 3,
        mediaType: 'story'
      });

      const newContent: StoriesContentData = {
        content: {
          id: generateUniqueId(),
          uri: compressedPhoto.uri,
          isRawPhoto: true,
          height: compressedPhoto.height || photo.height,
          orientation: 'portrait',
          width: compressedPhoto.width || photo.width,
          fileSize: compressedPhoto.compressedSize,
          fileName: compressedPhoto.fileName,
          type: compressedPhoto.type
        },
        text: null,
        type: 'record',
        allow_comments: true
      };

      const newStory: StoriesData = {
        id: Date.now().toString(),
        content: [newContent],
        date: new Date(),
        file: null
      };

      setStories(prevStories => {
        if (prevStories) {
          return {
            ...prevStories,
            content: [...prevStories.content, newContent]
          };
        } else {
          return newStory;
        }
      });

      setStep(2);
    } catch (error) {
      console.error('Photo capture error:', error);
      showErrorToast('Failed to capture photo');
    }
  }

  async function startRecording() {
    if (!cameraRef.current) return;

    try {
      setIsRecording(true);

      await cameraRef.current.startRecording({
        onRecordingFinished: async (video: { path: string }) => {
          try {
            console.log('🎥 Video recorded, starting compression...');
            
            // Compress the video using hook
            const compressedVideo = await compressMedia({
              uri: video.path,
              fileName: getFileNameWithType(video.path),
              fileSize: 0, // Will be calculated by compression service
              type: `video/${getImageFormat(video.path)}`,
              width: 1920,
              height: 1080,
              duration: MAX_RECORDING_TIME / 1000
            }, {
              thresholdMB: 3,
              mediaType: 'story'
            });

            const newContent: StoriesContentData = {
              content: {
                id: generateUniqueId(),
                uri: compressedVideo.uri,
                height: compressedVideo.height || 1080,
                width: compressedVideo.width || 1920,
                duration: MAX_RECORDING_TIME / 1000,
                fileSize: compressedVideo.compressedSize,
                fileName: compressedVideo.fileName,
                type: compressedVideo.type
              },
              text: null,
              type: 'record'
            };

            const newStory: StoriesData = {
              id: Date.now().toString(),
              content: [newContent],
              date: new Date(),
              file: null
            };

            setStories(prevStories => {
              if (prevStories) {
                return {
                  ...prevStories,
                  content: [...prevStories.content, newContent]
                };
              } else {
                return newStory;
              }
            });

            setIsRecording(false);
            progress.value = withTiming(0, { duration: 300 });
            setStep(2);
          } catch (error) {
            console.error('Video compression error:', error);
            showErrorToast('Failed to process video');
            setIsRecording(false);
            progress.value = withTiming(0, { duration: 300 });
          }
        },
        onRecordingError: (error: Error) => {
          console.error('Recording error:', error);
          setIsRecording(false);
          progress.value = withTiming(0, { duration: 300 });
        }
      });
    } catch (error) {
      console.error('Start recording error:', error);
      setIsRecording(false);
    }
  }

  async function stopRecording() {
    if (!isRecording || !cameraRef.current) return;
    try {
      await cameraRef.current.stopRecording();
    } catch (error) {
      console.error('Stop recording error:', error);
    }
    setIsRecording(false);
    progress.value = withTiming(0, { duration: 300 });
  }

  function handlePressIn() {
    pressTimeout = setTimeout(() => {
      startRecording();
      progress.value = withTiming(1, { duration: MAX_RECORDING_TIME }, () => {
        runOnJS(stopRecording)();
      });
    }, 200);
  }

  function handlePressOut() {
    clearTimeout(pressTimeout);
    if (isRecording) {
      stopRecording();
    } else {
      takePhoto();
    }
  }
  // const { data, isLoading, refetch } = useCurrentStories(userId || '');
  async function createStory() {
    try {
      setIsLoading(true);
      const uploadImage = async (
        image: {
          uri: string;
          fileName: string;
          fileSize: number;
          type: string;
          height: number;
          width: number;
        },
        texts: { text: string; x: number; y: number }[] | null
      ) => {
        const isVideo = image.type?.toLowerCase().startsWith('video/');

        const contentFile = {
          uri: image.uri.startsWith('/') ? `file://${image.uri}` : image.uri,
          fileName: image.fileName,
          fileSize: image.fileSize,
          type: isVideo ? 'video/mp4' : image.type,
          height: image.height,
          width: image.width
        };

        // Log compression info for server
        console.log(`📤 Uploading ${image.fileName}:`);
        console.log(`📊 Final size: ${formatFileSize(image.fileSize)}`);
        console.log(`📊 Dimensions: ${image.width}x${image.height}`);
        console.log(`📊 Type: ${image.type}`);

        const formData = new FormData();
        const fileWithName = {
          ...contentFile,
          name: contentFile.fileName
        };

        formData.append('content', fileWithName);
        formData.append('filters', JSON.stringify({}));
        
        // Add compression metadata
        const compressionMetadata = {
          originalSize: image.fileSize, // This will be the compressed size in our case
          compressedSize: image.fileSize,
          compressionRatio: 0, // We don't have the original size here
          dimensions: {
            width: image.width,
            height: image.height
          },
          compressionApplied: true,
          timestamp: new Date().toISOString()
        };
        formData.append('compression_metadata', JSON.stringify(compressionMetadata));

        if (texts) {
          console.log('texts', JSON.stringify(texts, null, 2));

          const formattedTexts = texts.map(textItem => ({
            text: textItem.text,
            x_align:
              typeof textItem.x === 'number'
                ? parseFloat(textItem.x.toFixed(1))
                : (textItem as any).x_align,
            y_align:
              typeof textItem.y === 'number'
                ? parseFloat(textItem.y.toFixed(1))
                : (textItem as any).y_align
          }));
          formData.append('data', JSON.stringify({ texts: formattedTexts }));
        } else {
          formData.append('data', JSON.stringify({ texts: [] }));
        }

        const response = await uploadStoryContent(formData);

        if (response.data.success) {
          uploadedImageIdsRef.current.push(response.data.data.id);
        }
      };

      if (stories && stories?.content.length > 0) {
        for (const story of stories.content) {
          if (story.content) {
            await uploadImage(story.content, story.text);
          }
        }
      }

      if (uploadedImageIdsRef.current.length > 0) {
        const formData = new FormData();
        const dataToSend = {
          contents: uploadedImageIdsRef.current.map(id => id.toString()),
          location: location
            ? {
                name: location.name,
                city: location.address.city,
                state: location.address.state,
                country: location.address.country,
                latitude: parseFloat(location.lat as string),
                longitude: parseFloat(location.lon as string)
              }
            : null,
          allow_comments: allowComments
        };
        formData.append('data', JSON.stringify(dataToSend));

        if (music) {
          const musicFile = {
            uri: music.uri,
            fileName: music.fileName,
            fileSize: music.fileSize,
            type: music.type,
            height: music.height,
            width: music.width
          };
          const musicWithName = {
            ...musicFile,
            name: musicFile.fileName
          };
          formData.append('music_file', musicWithName);
        }

        const response = await addStory(formData);

        if (response.data.success) {
          navigation.goBack();
          await refetch();
        }
      } else {
        showErrorToast(`The story should include a content`);
        return;
      }

      showSuccessToast('The story is successfully created');
    } catch (error) {
      console.log('error: ', error);
      showErrorToast('Failed to create the story');
    } finally {
      setIsLoading(false);
    }
  }

  const renderItem = useCallback((item: StoriesContentData, index: number) => {
    if (!item || !item.content || !item.content.uri) return null;

    const pan = new AnimatedRN.ValueXY();

    const panResponder = PanResponder.create({
      onMoveShouldSetPanResponder: (_, gestureState) =>
        Math.abs(gestureState.dy) > 5,
      onPanResponderMove: (_, gesture) => {
        if (gesture.dy < 0) {
          AnimatedRN.event([null, { dy: pan.y }], { useNativeDriver: false })(
            _,
            gesture
          );
        }
      },
      onPanResponderRelease: (_, gesture) => {
        if (gesture.dy < -50) {
          handleRemoveStory(item.content.uri);
        } else {
          AnimatedRN.spring(pan, {
            toValue: { x: 0, y: 0 },
            useNativeDriver: false
          }).start();
        }
      }
    });

    const uri = item.content.uri.startsWith('/')
      ? `file://${item.content.uri}`
      : item.content.uri;

    return (
      <AnimatedRN.View
        key={item.content.uri}
        style={{ transform: [{ translateY: pan.y }] }}
        {...panResponder.panHandlers}
        className='w-[60px] h-[100px] mr-4 rounded-xl '>
        <TouchableOpacity onPress={() => setStep(3)}>
          <FastImage
            className='w-full h-full rounded-xl'
            source={{
              uri,
              priority: FastImage.priority.normal
            }}
            resizeMode={FastImage.resizeMode.cover}
          />
        </TouchableOpacity>
      </AnimatedRN.View>
    );
  }, []);

  function handleRemoveStory(uri: string) {
    setStories((prev: StoriesData | undefined) => {
      if (prev) {
        const updatedStories = prev.content.filter(
          (story: StoriesContentData) => story.content.uri !== uri
        );
        return {
          ...prev,
          content: updatedStories,
          id: prev.id || generateUniqueId()
        } as StoriesData;
      } else {
        return {
          content: [],
          id: generateUniqueId(),
          date: new Date(),
          file: null
        } as StoriesData;
      }
    });
  }

  function toggleAllowComments() {
    setAllowComments(!allowComments);
  }

  useEffect(() => {
    requestPermissions();
  }, []);

  useEffect(() => {
    if (isRecording) {
      const timeout = setTimeout(() => {
        stopRecording();
        setStep(2);
      }, MAX_RECORDING_TIME);

      return () => clearTimeout(timeout);
    }
  }, [isRecording]);

  function handleBack() {
    // handlePauseMusic(); // Removed as per edit hint
    setStep(1);
  }
  function handleClose() {
    // handlePauseMusic(); // Removed as per edit hint
    setStep(3);
  }

  return !device || isLoading || !cameraReady ? (
    <LoadingModal />
  ) : isCompressing ? (
    <View className='flex-1 bg-black justify-center items-center'>
      <View className='bg-gray-2 rounded-xl p-6 mx-8 items-center'>
        <Text className='font-inter font-medium text-white text-lg mb-4'>
          Optimizing Media...
        </Text>
        <View className='w-48 h-2 bg-gray-3 rounded-full mb-4'>
          <View 
            className='h-full bg-lm-primary rounded-full'
            style={{ width: `${compressionProgress}%` }}
          />
        </View>
        <Text className='font-inter font-normal text-gray-20 text-sm'>
          Reducing file size while maintaining quality
        </Text>
      </View>
    </View>
  ) : (
    <>
      {step === 1 && (
        <View className='relatie flex-1 justify-center'>
          <Camera
            ref={cameraRef}
            device={device}
            isActive={true}
            video={true}
            photo={true}
            audio={true}
            zoom={zoom}
            torch={flashOn ? 'on' : 'off'}
            className='flex-1 w-full'
          />
          <View className='absolute flex-1 h-auto bottom-[250px] z-50'>
            <ScrollView
              horizontal
              className='flex-row px-[25px]'
              showsHorizontalScrollIndicator={false}>
              {stories?.content.map((item, index) => renderItem(item, index))}
            </ScrollView>
          </View>
          <View className='absolute bottom-[200px] flex-row justify-center items-center w-full'>
            <View
              className='flex-row bg-[#00000066] rounded-[32px] p-[9px] items-center max-h-[42px]'
              style={{
                columnGap: 8
              }}>
              {zoomLevels.map((level, index) => (
                <TouchableOpacity
                  key={index}
                  onPress={() => setZoom(level)}
                  className={`${
                    zoom === level ? 'bg-black-2 w-8 h-8' : 'bg-black-5 w-6 h-6'
                  } rounded-full items-center justify-center`}>
                  <Text
                    className={`font-sfcamera font-medium ${
                      zoom === level
                        ? 'text-yellow-1 text-[13px] pb-[1px] pr-[1px]'
                        : 'text-black-4 text-[11px]'
                    }`}>
                    {level}
                    {zoom === level && 'x'}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
          <View className='bg-black-2 absolute w-full h-[168px] bottom-[0px]'>
            <View className='items-center mt-[55px]'>
              <View className='flex-1 justify-center items-center'>
                <Svg height='95' width='95' viewBox='0 0 200 200'>
                  <Circle
                    cx='100'
                    cy='100'
                    r='75'
                    stroke='white'
                    strokeWidth='6.5'
                    fill='none'
                  />
                  <AnimatedCircle
                    cx='100'
                    cy='100'
                    r='75'
                    stroke='red'
                    strokeWidth='6.5'
                    fill='none'
                    strokeDasharray={2 * Math.PI * 75}
                    animatedProps={animatedProps}
                    strokeLinecap='round'
                    transform='rotate(-90 100 100)'
                  />
                </Svg>
                <View className='absolute justify-center items-center w-[60px] h-[60px]'>
                  <TouchableOpacity
                    className='w-[60px] h-[60px] bg-lm-primary justify-center items-center rounded-full m-1'
                    onPressIn={handlePressIn}
                    onPressOut={handlePressOut}>
                    <RecordIcon />
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          </View>
          <View className='absolute w-full bottom-[40px] items-center'>
            <Text className='font-inter text-[13px] font-normal text-yellow-1'>
              LIVE
            </Text>
          </View>
          <IconButton
            onPress={() => navigation.goBack()}
            className={`absolute ${IS_IOS ? 'top-8' : 'top-5'} right-[18px]`}>
            <CloseIcon />
          </IconButton>
          <IconButton
            onPress={() => setFlashOn(prev => !prev)}
            className={`absolute ${IS_IOS ? 'top-8' : 'top-5'} left-[18px]`}>
            <FlashIcon />
          </IconButton>
          <IconButton
            onPress={() =>
              setCameraPosition(prev => (prev === 'back' ? 'front' : 'back'))
            }
            className='absolute bottom-[41px] right-[28px]'>
            <ReverseIcon />
          </IconButton>
          <IconButton
            onPress={openGallery}
            className='absolute bottom-[41px] left-[28px]'>
            <GalleryIcon />
          </IconButton>
        </View>
      )}
      {step === 2 && (
        <PreviewStory
          stories={stories as StoriesData}
          setStories={setStories as any}
          handleClose={handleClose}
          handleBack={handleBack}
          createStory={createStory}
          user={user}
          music={music}
          previewLocation={location}
        />
      )}
      {step === 3 && (
        <EditStory
          handleBack={handleBack}
          stories={stories as StoriesData}
          setStories={setStories}
          setStep={setStep}
          createStory={createStory}
          location={location}
          setLocation={setLocation}
          music={music}
          setMusic={setMusic}
          allowComments={allowComments}
          toggleAllowComments={toggleAllowComments}
          reel={route?.params?.reel}
        />
      )}
    </>
  );
}

export default AddStoryScreen;
