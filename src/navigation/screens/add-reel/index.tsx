import { useRef, useState } from 'react';
import {
  Animated,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from 'react-native';
import {
  Camera,
  CameraDevice,
  useCameraDevices
} from 'react-native-vision-camera';
import { SafeAreaView } from 'react-native-safe-area-context';
import { launchImageLibrary } from 'react-native-image-picker';
import {
  useAnimatedStyle,
  useSharedValue,
  withTiming
} from 'react-native-reanimated';

import type { RootStackScreenProps } from 'types/navigation';
import type { LocationDataResponse } from 'types/form/adv-form';

import IconButton from 'components/icon-button';
import PreviewCreateReel from 'components/preview-create-reel';
import EditPreviewReel from 'components/edit-preview-reel';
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

function AddReelScreen({ navigation }: RootStackScreenProps<'AddReel'>) {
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

  async function takePhoto() {
    if (!cameraRef.current) return;

    try {
      const photo = await cameraRef.current.takePhoto({
        flash: flashOn ? 'on' : 'off'
      });

      const contentData: any = {
        content: {
          id: generateUniqueId(),
          uri: photo.path,
          isRawPhoto: true,
          height: photo.height,
          orientation: 'portrait',
          width: photo.width,
          fileSize: 0,
          fileName: getFileNameWithType(photo.path),
          type: `video/${getImageFormat(photo.path)}`
        },
        type: 'record',
        stickers: []
      };

      const newReel = {
        id: Date.now().toString(),
        content: contentData,
        date: new Date()
      };

      setReel(newReel as ReelCreateData);
      setStep(2);
    } catch (error) {
      console.error('Photo capture error:', error);
    }
  }

  async function startRecording() {
    if (!cameraRef.current || !isCameraReady) {
      return;
    }

    try {
      setIsRecording(true);
      progress.value = withTiming(1, { duration: MAX_RECORDING_TIME });

      await cameraRef.current.startRecording({
        onRecordingFinished: (video: { path: string }) => {
          const contentData: any = {
            content: {
              id: generateUniqueId(),
              uri: video.path,
              height: 1080,
              width: 1920,
              duration: MAX_RECORDING_TIME / 1000,
              fileSize: 0,
              fileName: getFileNameWithType(video.path),
              type: `image/${getImageFormat(video.path)}`
            },
            type: 'record',
            stickers: []
          };

          const newReel = {
            id: Date.now().toString(),
            content: contentData,
            date: new Date()
          };

          setReel(newReel as ReelCreateData);
          setIsRecording(false);
          progress.value = withTiming(0, { duration: 300 });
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
      setStep(2);
    } catch (error) {
      console.error('Stop recording error:', error);
    }
    setIsRecording(false);
    progress.value = withTiming(0, { duration: 300 });
  }

  async function openGallery() {
    try {
      const result = await launchImageLibrary({
        mediaType: 'mixed',
        selectionLimit: 1
      });

      if (result.assets && result.assets.length > 0) {
        const selectedMedia = result.assets[0];
        if (!selectedMedia) return;

        const contentData: any = {
          content: {
            id: generateUniqueId(),
            uri: selectedMedia.uri ?? '',
            isRawPhoto: selectedMedia.type?.startsWith('image') ?? false,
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

  console.log('reel: ' + JSON.stringify(reel, null, 2));

  return (
    <SafeAreaView className='flex-1' edges={['top', 'left', 'right', 'bottom']}>
      {/* {!device && <LoadingModal />} */}
      {step === 1 && (
        <View className='w-full h-full relative'>
          <View className='bg-gray-2 rounded-3xl relative overflow-hidden flex-1'>
            <View className='absolute top-[16px] left-0 flex-row items-center justify-between px-[17px] z-10 w-full'>
              <IconButton onPress={() => navigation.goBack()}>
                <CloseIcon width={30} height={30} />
              </IconButton>
              <IconButton onPress={() => setFlashOn(!flashOn)}>
                {flashOn ? <FlashIcon /> : <NotFlashIcon />}
              </IconButton>
              <IconButton onPress={() => setGridOn(!gridOn)}>
                {gridOn ? <ActiveGridIcon /> : <GridIcon />}
              </IconButton>
            </View>
            {gridOn && (
              <View className='flex-1 absolute top-0 left-0 w-full h-full'>
                <View
                  style={[{ top: '33%' }]}
                  className='absolute w-full h-[1px] bg-lm-primary z-10'
                />
                <View
                  style={[{ top: '66%' }]}
                  className='absolute w-full h-[1px] bg-lm-primary z-10'
                />
                <View
                  style={[{ left: '33%' }]}
                  className='absolute w-[1px] h-full bg-lm-primary z-10'
                />
                <View
                  style={[{ left: '66%' }]}
                  className='absolute w-[1px] h-full bg-lm-primary z-10'
                />
              </View>
            )}
            {activeType === 'VIDEO' && (
              <View className='absolute bottom-[128px] left-0 w-full px-5 flex-row items-center justify-between z-10'>
                <View />
                <View className='px-[10px] py-[8px] bg-[#00000033] rounded-3xl'>
                  <Text className='font-inter font-normal text-[13px] text-lm-primary'>
                    1 min
                  </Text>
                </View>
                <View />
              </View>
            )}
            <View className='absolute bottom-6 left-0 w-full px-5 flex-row items-center justify-between z-10'>
              <IconButton onPress={openGallery}>
                <GalleryIcon width={30} height={30} />
              </IconButton>
              {activeType === 'VIDEO' && (
                <TouchableOpacity
                  className={`w-[72px] h-[72px] rounded-full border-[4px] border-white overflow-hidden ${
                    isRecording ? 'p-[18px]' : 'p-[6px]'
                  }`}
                  onPress={isRecording ? stopRecording : startRecording}>
                  {!isRecording ? (
                    <View
                      className={`w-full h-full bg-[#b52a41] rounded-full`}
                    />
                  ) : (
                    <View className={`w-full h-full bg-[#b52a41] rounded-md`} />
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
            {/* <Camera
              ref={cameraRef}
              device={device as CameraDevice}
              isActive={true}
              video={true}
              photo={true}
              audio={true}
              torch={flashOn ? 'on' : 'off'}
              className='flex-1 w-full'
              onInitialized={() => setIsCameraReady(true)}
            /> */}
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
  );
}

export default AddReelScreen;
