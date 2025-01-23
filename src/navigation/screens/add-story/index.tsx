import React, { useEffect, useRef, useState } from 'react';
import { View, Alert, TouchableOpacity, StyleSheet, Text } from 'react-native';
import { Camera, useCameraDevices } from 'react-native-vision-camera';
import { launchImageLibrary } from 'react-native-image-picker';

import Svg, { Circle } from 'react-native-svg';
import Animated, {
  useSharedValue,
  useAnimatedProps,
  withTiming,
  runOnJS,
} from 'react-native-reanimated';
import LoadingModal from 'components/modals/loading';
import { useNavigation } from '@react-navigation/native';
import IconButton from 'components/icon-button';

import RecordIcon from 'assets/svgs/record.svg';
import FlashIcon from 'assets/svgs/flash.svg';
import CloseIcon from 'assets/svgs/closeTiny.svg';
import ReverseIcon from 'assets/svgs/reverse.svg';
import GalleryIcon from 'assets/svgs/gallery-story.svg';
import EditStory from '../edit-story';
import { showErrorToast } from 'lib/utils/toast';
import PreviewStory from 'navigation/preview-story';

export interface RecordStoryData {
  height: number;
  width: number;
  duration: number;
  path: string;
}

export interface UploadStoryData {
  path: string;
  isRawPhoto: boolean;
  height: number;
  orientation: string;
  width: number;
}

export interface StoriesData {
  id: string;
  text: {
    text: string;
    x: number;
    y: number;
  }[];
  music: {
    fileCopyUri: any;
    size: number;
    name: string;
    type: string;
    uri: string;
  } | null;
  type: 'upload' | 'record';
  location: {
    lat: null | number;
    lng: null | number;
  };
  locationName: string;
  content: RecordStoryData | UploadStoryData;
  file: {
    fileCopyUri: any;
    size: number;
    name: string;
    type: string;
    uri: string;
  } | null;
  date: Date;
}

const AddStoryScreen = () => {
  const AnimatedCircle = Animated.createAnimatedComponent(Circle);
  const MAX_RECORDING_TIME = 60000;
  const cameraRef = useRef<Camera>(null);
  const devices = useCameraDevices();
  const [cameraPosition, setCameraPosition] = useState<'front' | 'back'>(
    'back',
  );
  const device = devices.find(d => d.position === cameraPosition);
  const [isRecording, setIsRecording] = useState(false);
  const [stories, setStories] = useState<StoriesData[]>([]);
  const progress = useSharedValue(0);
  const navigation = useNavigation();
  const [flashOn, setFlashOn] = useState(false);
  const [zoom, setZoom] = useState(1);
  const zoomLevels = [1, 2, 3];
  let pressTimeout: NodeJS.Timeout;
  const [step, setStep] = useState<number>(1);

  const animatedProps = useAnimatedProps(() => {
    const strokeDashoffset = 2 * Math.PI * 75 * (1 - progress.value);
    return {
      strokeDashoffset,
    };
  });

  const requestPermissions = async () => {
    const cameraPermission = await Camera.requestCameraPermission();
    const microphonePermission = await Camera.requestMicrophonePermission();

    if (cameraPermission === 'denied' || microphonePermission === 'denied') {
      showErrorToast('Camera or Microphone permission not granted.');
    }
  };

  const openGallery = async () => {
    try {
      const result = await launchImageLibrary({
        mediaType: 'mixed',
        selectionLimit: 1,
      });

      if (result.assets && result.assets[0]) {
        const selectedMedia = result.assets[0];
        setStories(prevStories => [
          ...prevStories,
          {
            id: Date.now().toString(),
            text: [],
            music: null,
            type: 'upload',
            content: {
              path: selectedMedia.uri ?? '',
              isRawPhoto: selectedMedia.type?.startsWith('image') ?? false,
              height: selectedMedia.height ?? 0,
              orientation: 'portrait',
              width: selectedMedia.width ?? 0,
            },
            location: {
              lat: null,
              lng: null,
            },
            locationName: '',
            file: null,
            date: new Date(),
          },
        ]);
        setStep(2);
      }
    } catch (error) {
      console.error('Error opening gallery:', error);
      showErrorToast('Failed to open gallery.');
    }
  };

  const takePhoto = async () => {
    if (!cameraRef.current) return;
    try {
      const photo = await cameraRef.current.takePhoto({
        flash: flashOn ? 'on' : 'off',
      });

      setStories(prevStories => {
        const filteredStories = prevStories.filter(
          story => story.type !== 'record',
        );
        return [
          ...filteredStories,
          {
            id: Date.now().toString(),
            text: [],
            music: null,
            type: 'record',
            content: {
              path: photo.path,
              isRawPhoto: true,
              height: photo.height,
              orientation: 'portrait',
              width: photo.width,
            },
            location: {
              lat: null,
              lng: null,
            },
            locationName: '',
            file: null,
            date: new Date(),
          },
        ];
      });
      setStep(2);
    } catch (error) {
      console.error('Photo capture error:', error);
    }
  };

  const startRecording = async () => {
    if (!cameraRef.current) return;
    try {
      setIsRecording(true);
      await cameraRef.current.startRecording({
        onRecordingFinished: (video: { path: string }) => {
          setStories(prevStories => [
            ...prevStories.filter(story => story.type !== 'record'),
            {
              id: Date.now().toString(),
              text: [],
              music: null,
              type: 'record',
              content: {
                path: video.path,
                height: 1080,
                width: 1920,
                duration: MAX_RECORDING_TIME / 1000,
              },
              location: {
                lat: null,
                lng: null,
              },
              locationName: '',
              file: null,
              date: new Date(),
            },
          ]);
          setIsRecording(false);
          progress.value = withTiming(0, { duration: 300 });
          setStep(2);
        },
        onRecordingError: (error: Error) => {
          console.error('Recording error:', error);
          setIsRecording(false);
          progress.value = withTiming(0, { duration: 300 });
        },
      });
    } catch (error) {
      console.error('Start recording error:', error);
      setIsRecording(false);
    }
  };

  const stopRecording = async () => {
    if (!isRecording || !cameraRef.current) return;
    try {
      await cameraRef.current.stopRecording();
    } catch (error) {
      console.error('Stop recording error:', error);
    }
    setIsRecording(false);
    progress.value = withTiming(0, { duration: 300 });
  };

  const handlePressIn = () => {
    pressTimeout = setTimeout(() => {
      startRecording();
      progress.value = withTiming(1, { duration: MAX_RECORDING_TIME }, () => {
        runOnJS(stopRecording)();
      });
    }, 200);
  };

  const handlePressOut = () => {
    clearTimeout(pressTimeout);
    if (isRecording) {
      stopRecording();
    } else {
      takePhoto();
    }
  };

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

  return !device ? (
    <LoadingModal />
  ) : (
    <>
      {step === 1 && (
        <View className="relatie flex-1 justify-center items-cente">
          <Camera
            ref={cameraRef}
            device={device}
            isActive={true}
            video={true}
            photo={true}
            audio={true}
            zoom={zoom}
            torch={flashOn ? 'on' : 'off'}
            className="flex-1 w-full"
          />
          <View className="absolute bottom-[200px] flex-row justify-center items-center w-full">
            <View
              className="flex-row bg-[#00000066] rounded-[32px] p-[9px] items-center max-h-[42px]"
              style={{
                columnGap: 8,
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
          <View className="bg-black-2 absolute w-full h-[168px] bottom-[0px]">
            <View className="items-center mt-[55px]">
              <View className="flex-1 justify-center items-center">
                <Svg height="95" width="95" viewBox="0 0 200 200">
                  <Circle
                    cx="100"
                    cy="100"
                    r="75"
                    stroke="white"
                    strokeWidth="6.5"
                    fill="none"
                  />
                  <AnimatedCircle
                    cx="100"
                    cy="100"
                    r="75"
                    stroke="red"
                    strokeWidth="6.5"
                    fill="none"
                    strokeDasharray={2 * Math.PI * 75}
                    animatedProps={animatedProps}
                    strokeLinecap="round"
                    transform="rotate(-90 100 100)"
                  />
                </Svg>
                <View className="absolute justify-center items-center w-[60px] h-[60px]">
                  <TouchableOpacity
                    className="w-[60px] h-[60px] bg-lm-primary justify-center items-center rounded-full m-1"
                    onPressIn={handlePressIn}
                    onPressOut={handlePressOut}>
                    <RecordIcon />
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          </View>
          <View className="absolute w-full bottom-[40px] items-center">
            <Text className="font-inter text-[13px] font-normal text-yellow-1">
              LIVE
            </Text>
          </View>
          <IconButton
            onPress={() => navigation.goBack()}
            className="absolute top-5 right-[18px]">
            <CloseIcon />
          </IconButton>
          <IconButton
            onPress={() => setFlashOn(prev => !prev)}
            className={`absolute top-5 left-[18px]`}>
            <FlashIcon />
          </IconButton>
          <IconButton
            onPress={() =>
              setCameraPosition(prev => (prev === 'back' ? 'front' : 'back'))
            }
            className={`absolute bottom-[41px] right-[28px]`}>
            <ReverseIcon />
          </IconButton>
          <IconButton
            onPress={openGallery}
            className={`absolute bottom-[41px] left-[28px]`}>
            <GalleryIcon />
          </IconButton>
        </View>
      )}
      {step === 2 && (
        <PreviewStory
          stories={stories}
          setStories={setStories}
          handleClose={() => setStep(3)}
          handleBack={() => setStep(1)}
        />
      )}
      {step === 3 && (
        <EditStory
          handleBack={() => setStep(1)}
          stories={stories}
          setStories={setStories}
          setStep={setStep}
        />
      )}
    </>
  );
};

export default AddStoryScreen;
