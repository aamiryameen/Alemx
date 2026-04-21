import React, { useRef, useState, useEffect } from 'react';
import {
  Text,
  TouchableOpacity,
  View
} from 'react-native';
import {
  Camera,
  useCameraDevices
} from 'react-native-vision-camera';
import { SafeAreaView } from 'react-native-safe-area-context';
import { launchImageLibrary } from 'react-native-image-picker';
import {
  useSharedValue,
  withTiming
} from 'react-native-reanimated';

import type { RootStackScreenProps } from 'types/navigation';
import type { LocationDataResponse } from 'types/form/adv-form';

import IconButton from 'components/icon-button';
import PreviewCreateReel from 'components/preview-create-reel';
import PublishingReel from 'components/publishing-reel';

import { generateUniqueId } from 'lib/utils/generateUniqueId';
import { getFileNameWithType, getImageFormat } from 'lib/utils/split-link';
import { showErrorToast } from 'lib/utils/toast';

import CloseIcon from 'assets/svgs/close-reels.svg';
import GridIcon from 'assets/svgs/grid.svg';
import ActiveGridIcon from 'assets/svgs/active-grid.svg';
import NotFlashIcon from 'assets/svgs/not-flash-reels.svg';
import FlashIcon from 'assets/svgs/flash-reels.svg';
import GalleryIcon from 'assets/svgs/gallery-story.svg';
import SwitchCameraIcon from 'assets/svgs/switch-camera-reels.svg';
import FiltersReel from 'components/filters-reel';
import LoadingModal from 'components/modals/loading';
import { useRoute } from '@react-navigation/native';

export interface RecordReelData {
  uri: string;
  height: number;
  width: number;
  duration: number;

  id: string;
  fileName: string;
  fileSize: number;
  type: string;
}

export interface UploadReelData {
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

export interface ReelStickerData {
  url: string;
  x: number;
  y: number;
  width: number;
  height: number;
  duration: number | null;
}

export interface ReelTextsData {
  text: string;
  x: number;
  y: number;
  size: number;
  bg: string;
  color: string;
  fontFamily: string;
  duration: number | null;
}

export interface ReelContentData {
  content: RecordReelData | UploadReelData;
  type: 'upload' | 'record';
  stickers: ReelStickerData[];
  texts: ReelTextsData[];
  filter: string | null;
  intensity: number | null;
}

export interface ReelCreateData {
  id: string;
  content: ReelContentData;
  date: Date;
  location: LocationDataResponse | null;
  publishDate: Date | null;
  caption: string;
  poll: null | {
    question: string;
    variants: string[];
    anonymousPoll: boolean;
    multipleAnswers: boolean;
    disableVoteChange: boolean;
    endTime: Date | null;
  };
  people:
    | {
        id: string;
        nickname: string;
        profile_photo: string;
      }[]
    | null;
  whoCanSee: 'EVERYONE' | 'FOLLOWERS' | 'CLOSE_FRIENDS';
  allow_comments?: boolean;
  blockPeople:
    | {
        id: string;
        nickname: string;
        profile_photo: string;
      }[]
    | null;
  cover: {
    id: string;
    uri: string;
    height: number;
    width: number;
    fileName: string;
    fileSize: number;
    type: string;
  } | null;
  music: {
    id: string;
    fileAlbumImage: string;
    fileSize: number;
    fileName: string;
    type: string;
    uri: string;
    height: number;
    width: number;
    waveform: string;
    duration: number;
    volume: number;
    startTime: number | null;
    endTime: number | null;
  } | null;
  profile?: {
    id: number;
    user_id: string;
    username: string;
    nickname: string;
    followed: boolean;
    profile_photo: string;
  };
}

const MAX_RECORDING_TIME = 60000;

const formatRecordingTime = (milliseconds: number): string => {
  const limitedTime = Math.min(milliseconds, MAX_RECORDING_TIME);
  const totalSeconds = Math.floor(limitedTime / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${seconds.toString().padStart(2, '0')}`;
};

function AddReelScreen({ navigation }: RootStackScreenProps<'AddReel'>) {
  const route = useRoute();
  const reelDraft = (route.params as any)?.reel;
  const currentStep = (route.params as any)?.step;

  const [activeType, setActiveType] = useState<'PHOTO' | 'VIDEO'>('VIDEO');
  const [flashOn, setFlashOn] = useState(false);
  const [gridOn, setGridOn] = useState(false);
  const [cameraPosition, setCameraPosition] = useState<'front' | 'back'>(
    'back'
  );
  const cameraRef = useRef<Camera>(null);
  const devices = useCameraDevices();
  const device = devices.find(d => d.position === cameraPosition);
  const [reel, setReel] = useState<ReelCreateData | null>();
  const [isRecording, setIsRecording] = useState(false);
  const progress = useSharedValue(0);
  const [isCameraReady, setIsCameraReady] = useState(false);
  const [step, setStep] = useState(1);
  const [isAutoStopping, setIsAutoStopping] = useState(false);
  const [lastVideoPath, setLastVideoPath] = useState<string | null>(null);
  const [isConverting, setIsConverting] = useState(false);
  const recordingStartTime = useRef<number | null>(null);
  const recordingInterval = useRef<NodeJS.Timeout | null>(null);
  const stopAttempts = useRef(0);
  const isRecordingRef = useRef(false);
  const [recordingTime, setRecordingTime] = useState(0);

  const convertApiReelToLocal = (apiReel: any): ReelCreateData => {
    const firstImage = apiReel.reel_images?.[0];
    if (!firstImage) {
      throw new Error('No images found in API reel');
    }

    const isVideo =
      firstImage.images?.image_url?.endsWith('.mp4') ||
      firstImage.images?.image_url?.endsWith('.mov') ||
      firstImage.images?.image_url?.endsWith('.avi') ||
      firstImage.images?.image_url?.endsWith('.MP4');

    const convertTexts = (apiTexts: any[]): any[] => {
      if (!apiTexts || !Array.isArray(apiTexts)) return [];

      return apiTexts.map(text => ({
        text: text.text || '',
        x: text.x_align || text.x || 20,
        y: text.y_align || text.y || 30,
        size: text.size || 24,
        bg: text.background_hex || 'transparent',
        color: text.color_hex || 'white',
        fontFamily: text.font_family || 'Inter-Regular',
        duration: null
      }));
    };

    return {
      id: apiReel.reel_id || apiReel.id?.toString() || generateUniqueId(),
      content: {
        content: {
          id: firstImage.image_id?.toString() || generateUniqueId(),
          uri: firstImage.images?.image_url || '',
          isRawPhoto: false,
          height: 0,
          orientation: 'portrait',
          width: 0,
          fileName: '',
          fileSize: 0,
          type: isVideo ? 'video/mp4' : 'image/jpeg'
        },
        type: 'upload',
        stickers: firstImage.stickers || [],
        texts: convertTexts(apiReel.texts || firstImage.texts || []),
        filter:
          firstImage.images?.filters !== 'None'
            ? firstImage.images.filters
            : null,
        intensity: null
      },
      date: new Date(apiReel.created || Date.now()),
      location: apiReel.location,
      publishDate: apiReel.schedule_publish
        ? new Date(apiReel.schedule_publish)
        : null,
      caption: apiReel.caption || '',
      poll: null,
      people: null,
      whoCanSee: apiReel.who_can_see || 'EVERYONE',
      allow_comments: apiReel.allow_comments ?? true,
      blockPeople: null,
      cover: null,
      music: null
    };
  };

  useEffect(() => {
    if (reelDraft && currentStep) {
      try {
        const convertedReel = convertApiReelToLocal(reelDraft);
        setReel(convertedReel);
        setStep(currentStep);
      } catch (error) {
        console.error('Failed to convert draft reel:', error);
        showErrorToast('Failed to load draft');
        navigation.goBack();
      }
    }
  }, [reelDraft, currentStep]);

  const handleRecordPress = async () => {
    if (!cameraRef.current || !isCameraReady) return;

    if (isRecording) {
      await stopRecording();
    } else {
      await startRecording();
    }
  };

  const startRecording = async () => {
    if (isRecordingRef.current) return;

    try {
      isRecordingRef.current = true;
      setIsRecording(true);
      recordingStartTime.current = Date.now();
      setRecordingTime(0);

      recordingInterval.current = setInterval(() => {
        if (recordingStartTime.current) {
          const elapsed = Date.now() - recordingStartTime.current;
          setRecordingTime(elapsed);

          if (elapsed >= MAX_RECORDING_TIME) {
            stopRecording();
          }
        }
      }, 100);

      cameraRef.current?.startRecording({
        flash: flashOn ? 'on' : 'off',
        onRecordingFinished: video => {
          const contentData: any = {
            content: {
              id: generateUniqueId(),
              uri: video.path,
              height: video.height,
              width: video.width,
              duration: video.duration,
              fileName: getFileNameWithType(video.path),
              fileSize: 0,
              type: 'video/mp4'
            },
            type: 'record',
            stickers: [],
            texts: [],
            filter: null,
            intensity: null
          };

          const newReel = {
            id: generateUniqueId(),
            content: contentData,
            date: new Date(),
            location: null,
            publishDate: null,
            caption: '',
            poll: null,
            people: null,
            whoCanSee: 'EVERYONE',
            blockPeople: null,
            cover: null,
            music: null
          };

          setReel(newReel as ReelCreateData);
          setStep(2);
          isRecordingRef.current = false;
        },
        onRecordingError: error => {
          console.error('Recording error:', error);
          showErrorToast('Recording failed. Please try again.');
          setIsRecording(false);
          isRecordingRef.current = false;
          if (recordingInterval.current) {
            clearInterval(recordingInterval.current);
          }
        }
      });
    } catch (error) {
      console.error('Failed to start recording:', error);
      showErrorToast('Failed to start recording');
      setIsRecording(false);
      isRecordingRef.current = false;
      if (recordingInterval.current) {
        clearInterval(recordingInterval.current);
      }
    }
  };

  const stopRecording = async () => {
    if (!isRecordingRef.current || !cameraRef.current) return;

    try {
      setIsRecording(false);
      if (recordingInterval.current) {
        clearInterval(recordingInterval.current);
      }
      await cameraRef.current.stopRecording();
      isRecordingRef.current = false;
    } catch (error) {
      console.error('Failed to stop recording:', error);
      isRecordingRef.current = false;
    }
  };

  const takePhoto = async () => {
    if (!cameraRef.current || !isCameraReady) {
      showErrorToast('Camera not ready');
      return;
    }

    try {
      const photo = await cameraRef.current.takePhoto({
        flash: flashOn ? 'on' : 'off',
        enableShutterSound: true
      });

      const contentData: any = {
        content: {
          id: generateUniqueId(),
          uri: photo.path,
          isRawPhoto: true,
          height: photo.height,
          orientation: 'portrait',
          width: photo.width,
          fileName: getFileNameWithType(photo.path),
          fileSize: 0,
          type: 'image/jpeg'
        },
        type: 'record',
        stickers: [],
        texts: [],
        filter: null,
        intensity: null
      };

      const newReel = {
        id: generateUniqueId(),
        content: contentData,
        date: new Date(),
        location: null,
        publishDate: null,
        caption: '',
        poll: null,
        people: null,
        whoCanSee: 'EVERYONE',
        blockPeople: null,
        cover: null,
        music: null
      };

      setReel(newReel as ReelCreateData);
      setStep(2);
    } catch (error) {
      console.error('Failed to take photo:', error);
      showErrorToast('Failed to take photo');
    }
  };

  async function openGallery() {
    try {
      const result = await launchImageLibrary({
        mediaType: 'mixed',
        selectionLimit: 1,
        videoQuality: 'high'
      });

      if (result.didCancel) {
        return;
      }

      if (result.assets && result.assets.length > 0) {
        const selectedMedia = result.assets[0];

        const isVideo = selectedMedia.type?.startsWith('video');
        const isImage = selectedMedia.type?.startsWith('image');
        const fileSizeMB = (selectedMedia.fileSize ?? 0) / (1024 * 1024);
        const duration = (selectedMedia.duration ?? 0) / 1000;

        if (isImage && fileSizeMB > 30) {
          const type = selectedMedia.type;
          const allowedImageTypes = [
            'image/jpeg',
            'image/jpg',
            'image/png',
            'image/gif',
            'image/webp'
          ];

          if (!allowedImageTypes.includes(type)) {
            showErrorToast(
              'Unsupported image type. Allowed: JPG, PNG, GIF, WEBP'
            );
            return;
          }

          showErrorToast('Maximum photo size — 30MB');
          return;
        }

        if (isVideo) {
          const fileExtension =
            selectedMedia.fileName?.split('.').pop()?.toLowerCase() ?? '';

          const allowedVideoExtensions = ['mp4', 'mov', 'mkv', 'avi'];
          if (!allowedVideoExtensions.includes(fileExtension)) {
            showErrorToast(
              'Unsupported video format. Allowed: MP4, MOV, MKV, AVI'
            );
            return;
          }

          if (fileSizeMB > 4096) {
            showErrorToast('Maximum video size — 4GB');
            return;
          }

          if (duration > 60) {
            showErrorToast('Maximum video duration — 60 seconds');
            return;
          }
        }

        const contentData: any = {
          content: {
            id: generateUniqueId(),
            uri: selectedMedia.uri ?? '',
            isRawPhoto: isImage,
            height: selectedMedia.height ?? 0,
            orientation: 'portrait',
            width: selectedMedia.width ?? 0,
            fileName: selectedMedia.fileName ?? '',
            fileSize: selectedMedia.fileSize ?? 0,
            type: selectedMedia.type ?? ''
          },
          type: 'upload',
          stickers: []
        };

        const newReel = {
          id: generateUniqueId(),
          content: contentData,
          date: new Date()
        };

        setReel(newReel as ReelCreateData);
        setStep(2);
      }
    } catch (error) {
      console.error('Error opening gallery:', error);
      showErrorToast('Failed to open gallery.');
    }
  }

  useEffect(() => {
    return () => {
      if (recordingInterval.current) {
        clearInterval(recordingInterval.current);
      }
    };
  }, []);

  return (
    <>
      {isConverting && <LoadingModal />}
      <SafeAreaView
        className='flex-1'
        edges={['top', 'left', 'right', 'bottom']}>
        {!device && <LoadingModal />}
        {step === 1 && device && (
          <View className='w-full h-full relative'>
            <View className='bg-gray-2 rounded-3xl relative overflow-hidden flex-1'>
              <Camera
                ref={cameraRef}
                device={device}
                isActive={true}
                video={true}
                photo={true}
                audio={true}
                torch={flashOn ? 'on' : 'off'}
                style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }}
                onInitialized={() => setIsCameraReady(true)}
              />

              <View className='absolute top-[16px] left-0 flex-row items-center justify-between px-[17px] z-10 w-full'>
                <IconButton onPress={() => navigation.goBack()}>
                  <CloseIcon width={30} height={30} />
                </IconButton>
                {cameraPosition === 'back' && (
                  <IconButton onPress={() => setFlashOn(!flashOn)}>
                    {flashOn ? <FlashIcon /> : <NotFlashIcon />}
                  </IconButton>
                )}
                <IconButton onPress={() => setGridOn(!gridOn)}>
                  {gridOn ? <ActiveGridIcon /> : <GridIcon />}
                </IconButton>
              </View>

              {gridOn && (
                <View className='flex-1 absolute top-0 left-0 w-full h-full z-10' pointerEvents="none">
                  <View
                    style={[{ top: '33%' }]}
                    className='absolute w-full h-[1px] bg-lm-primary'
                  />
                  <View
                    style={[{ top: '66%' }]}
                    className='absolute w-full h-[1px] bg-lm-primary'
                  />
                  <View
                    style={[{ left: '33%' }]}
                    className='absolute w-[1px] h-full bg-lm-primary'
                  />
                  <View
                    style={[{ left: '66%' }]}
                    className='absolute w-[1px] h-full bg-lm-primary'
                  />
                </View>
              )}

              <View className='absolute bottom-6 left-0 w-full px-5 flex-row items-center justify-between z-10'>
                {isRecording ? (
                  <View className='flex-row items-center'>
                    <Text
                      className={`font-inter font-normal text-[13px] ${
                        recordingTime >= MAX_RECORDING_TIME - 10000
                          ? 'text-red-500'
                          : 'text-lm-primary'
                      }`}>
                      {`${formatRecordingTime(recordingTime)}/1:00`}
                    </Text>
                    {recordingTime >= MAX_RECORDING_TIME - 10000 && (
                      <Text className='font-inter font-bold text-[13px] text-red-500 ml-1'>
                        ⚠️
                      </Text>
                    )}
                  </View>
                ) : (
                  <IconButton onPress={openGallery}>
                    <GalleryIcon width={30} height={30} />
                  </IconButton>
                )}

                {activeType === 'VIDEO' && (
                  <TouchableOpacity
                    className={`w-[72px] h-[72px] rounded-full border-[4px] border-white overflow-hidden ${
                      isRecording ? 'p-[18px]' : 'p-[6px]'
                    }`}
                    onPress={handleRecordPress}>
                    {!isRecording ? (
                      <View
                        className={`w-full h-full bg-[#b52a41] rounded-full`}
                      />
                    ) : (
                      <View
                        className={`w-full h-full bg-[#b52a41] rounded-md`}
                      />
                    )}
                  </TouchableOpacity>
                )}
                {activeType === 'PHOTO' && (
                  <TouchableOpacity
                    className='w-[72px] h-[72px] rounded-full border-[4px] border-white overflow-hidden p-[6px]'
                    onPress={takePhoto}>
                    <View className='w-full h-full bg-gray-20 p-[6px] rounded-full' />
                  </TouchableOpacity>
                )}
                <IconButton
                  onPress={() =>
                    setCameraPosition(prev =>
                      prev === 'back' ? 'front' : 'back'
                    )
                  }>
                  <SwitchCameraIcon />
                </IconButton>
              </View>
            </View>

            <View className='flex-row items-center justify-center mt-[14px]'>
              <TouchableOpacity
                className={`${
                  activeType === 'VIDEO' && 'bg-blue-2'
                } py-[6px] px-[10px] rounded-xl mx-[2px]`}
                onPress={() => setActiveType('VIDEO')}>
                <Text
                  className={`font-inter font-semibold text-[13px] ${
                    activeType === 'VIDEO' ? 'text-yellow-4' : 'text-lm-primary'
                  }`}>
                  VIDEO
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                className={`${
                  activeType === 'PHOTO' && 'bg-blue-2'
                } py-[6px] px-[10px] rounded-xl mx-[2px]`}
                onPress={() => setActiveType('PHOTO')}>
                <Text
                  className={`font-inter font-semibold text-[13px] ${
                    activeType === 'PHOTO' ? 'text-yellow-4' : 'text-lm-primary'
                  }`}>
                  PHOTO
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                className='py-[6px] px-[10px] rounded-xl mx-[2px]'
                onPress={() => navigation.navigate('SelectDraft')}>
                <Text className='font-inter font-semibold text-[13px] text-lm-primary'>
                  DRAFT
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
        {step === 2 && (
          <PreviewCreateReel
            handleClose={() => setStep(1)}
            reel={reel as ReelCreateData}
            activeReel={reel?.content as ReelContentData}
            setReel={setReel}
            setStep={setStep}
          />
        )}
        {step === 4 && (
          <PublishingReel
            setStep={setStep}
            reel={reel as ReelCreateData}
            setReel={setReel}
          />
        )}
        {step === 5 && (
          <FiltersReel
            setStep={setStep}
            reel={reel as ReelCreateData}
            setReel={setReel}
          />
        )}
      </SafeAreaView>
    </>
  );
}

export default AddReelScreen;