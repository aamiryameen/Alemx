import React, { useCallback, useRef, useState } from 'react';
import {
  GestureResponderEvent,
  PanResponder,
  PanResponderGestureState,
  Permission,
  PermissionsAndroid,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  Platform,
  Dimensions
} from 'react-native';
import FastImage from 'react-native-fast-image';
import Video from 'react-native-video';
import { BottomSheetModal } from '@gorhom/bottom-sheet';
import { useNavigation } from '@react-navigation/native';
import {
  PERMISSIONS,
  RESULTS,
  requestMultiple
} from 'react-native-permissions';
import {
  PESDK,
  PhotoEditorModal,
  Configuration as PhotoConfig,
  ImageExportType
} from 'react-native-photoeditorsdk';
import {
  VESDK,
  VideoEditorModal,
  Configuration as VideoConfig
} from 'react-native-videoeditorsdk';

import IconButton from 'components/icon-button';
import PickSmileReel from 'components/pick-smile-reel';
import FilteredImageWrapper from 'components/filtered-image-wrapper';
import CancelPollReel from 'components/cancel-poll-reel';
import EditPreviewReel from 'components/edit-preview-reel';
import MusicReel from 'components/music-reel';
import { colorsForCreateReel } from './colors';

import {
  ReelContentData,
  ReelCreateData,
  ReelStickerData,
  ReelTextsData
} from 'navigation/screens/add-reel';

import { IS_ANDROID } from 'lib/constants/platform';

import CloseIcon from 'assets/svgs/close-reels.svg';
import FilterIcon from 'assets/svgs/filters-reels.svg';
import MusicIcon from 'assets/svgs/music-reels.svg';
import TextIcon from 'assets/svgs/text-reels.svg';
import SmileIcon from 'assets/svgs/smile-reels.svg';
import CutIcon from 'assets/svgs/cut-reels.svg';
import TrashIcon from 'assets/svgs/trash.svg';
import TrackIcon from 'assets/svgs/track.svg';
import NightModeOffIcon from 'assets/svgs/night-mode-off.svg';
import NightModeOnIcon from 'assets/svgs/night-mode-on.svg';
import TextReelRightIcon from 'assets/svgs/text-reel-right.svg';
import TextReelLeftIcon from 'assets/svgs/text-left-reel.svg';
import PaletteIcon from 'assets/svgs/palette.svg';
import StyleTextIcon from 'assets/svgs/style-text.svg';
import { showErrorToast } from 'lib/utils/toast';

import {
  GestureHandlerRootView,
  PinchGestureHandler
} from 'react-native-gesture-handler';
import Animated, {
  useAnimatedGestureHandler,
  useAnimatedStyle,
  useSharedValue,
  withTiming
} from 'react-native-reanimated';

const MIN_Y = 10;
const MAX_Y = 70;
const MAX_X = 90;

interface PreviewCreateReelProps {
  handleClose: () => void;
  activeReel: ReelContentData;
  reel: ReelCreateData;
  setReel: (value: any) => void;
  setStep: (value: number) => void;
}

function PreviewCreateReel({
  handleClose,
  activeReel,
  reel,
  setReel,
  setStep
}: PreviewCreateReelProps) {
  const videoPlayerRef = useRef<any>(null);
  const smileSheetRef = useRef<BottomSheetModal>(null);
  const [height, setHeight] = useState(0);
  const [width, setWidth] = useState(0);
  const [activeStickerDelete, setActiveStickerDelete] =
    useState<ReelStickerData | null>(null);
  const [activeTextDelete, setActiveTextDelete] =
    useState<ReelTextsData | null>(null);
  const sliderHeight = 280;
  const minFontSize = 12;
  const maxFontSize = 48;
  const [fontSize, setFontSize] = useState(maxFontSize);
  const [sliderY, setSliderY] = useState(0);
  const [isAddText, setIsAddText] = useState(false);
  const [tempInfoText, setTempInfoText] = useState({
    size: fontSize,
    bg: 'transparent',
    isNight: false,
    x: 20,
    y: 30,
    text: '',
    color: 'white',
    fontFamily: 'Inter-Regular'
  });

  const [isNight, setIsNight] = useState(false);
  const [isPalette, setIsPalette] = useState(false);
  const fonts = [
    'Arista-Pro-Regular-trial',
    'Inter-Bold',
    'Inter-Light',
    'Inter-Medium',
    'Inter-Regular',
    'Inter-SemiBold'
  ];
  const [isTextLeft, setIsTextLeft] = useState(true);
  const navigation = useNavigation();
  const isVideo = activeReel?.content?.uri
    ? activeReel.content.uri.endsWith('.mp4') ||
      activeReel.content.uri.endsWith('.mov') ||
      activeReel.content.uri.endsWith('.avi')
    : false;
  const [isVisibleCancelModal, setIsVisibleCancelModal] = useState(false);
  const [previewStep, setPreviewStep] = useState(1);
  const photoConfig: PhotoConfig = {};
  const videoConfig: VideoConfig = {};

  function updateStickerPosition(index: number, dx: number, dy: number) {
    if (!reel) {
      console.error('Reel is undefined or null');
      return;
    }

    const stickers = reel.content.stickers ?? [];

    if (!stickers[index]) {
      console.error('Invalid sticker index');
      return;
    }

    const sticker = stickers[index];

    const newX = Math.min(MAX_X, Math.max(0, sticker.x + (dx / width) * 100));
    const newY = Math.min(
      MAX_Y,
      Math.max(MIN_Y, sticker.y + (dy / height) * 100)
    );

    const updatedStickers = [...stickers];
    updatedStickers[index] = { ...sticker, x: newX, y: newY };

    setReel((prev: any) => {
      if (!prev) return prev;
      return {
        ...prev,
        content: {
          ...prev.content,
          stickers: updatedStickers
        }
      };
    });
  }

  function updateTextPosition(index: number, dx: number, dy: number) {
    if (!reel) {
      console.error('Reel is undefined or null');
      return;
    }

    const texts = reel.content.texts ?? [];
    if (!texts[index]) {
      console.error('Invalid sticker index');
      return;
    }

    const text = texts[index];

    const newX = Math.min(MAX_X, Math.max(0, text.x + (dx / width) * 100));
    const newY = Math.min(MAX_Y, Math.max(MIN_Y, text.y + (dy / height) * 100));

    const updatedTexts = [...texts];
    updatedTexts[index] = { ...text, x: newX, y: newY };

    setReel((prev: any) => {
      if (!prev) return prev;
      return {
        ...prev,
        content: {
          ...prev.content,
          texts: updatedTexts
        }
      };
    });
  }

  function saveStickerPosition(index: number) {
    if (!reel) {
      console.error('Reel is undefined or null');
      return;
    }

    const stickers = reel.content.stickers ?? [];

    if (!stickers[index]) {
      console.error('Invalid sticker index');
      return;
    }

    const sticker = stickers[index];
  }

  function saveTextPosition(index: number) {
    if (!reel) {
      console.error('Reel is undefined or null');
      return;
    }

    const texts = reel.content.texts ?? [];

    if (!texts[index]) {
      console.error('Invalid sticker index');
      return;
    }

    const text = texts[index];
  }

  const handleOpenShareSheet = useCallback(() => {
    smileSheetRef.current?.present();
  }, []);

  function handlePickStiker(url: string) {
    setReel((prev: any) => {
      if (!prev) return prev;

      const updatedStickers = [
        ...(prev.content.stickers ?? []),
        { url, x: 5, y: 5, width: 110, height: 110, duration: null }
      ];

      return {
        ...prev,
        content: {
          ...prev.content,
          stickers: updatedStickers
        }
      };
    });
  }

  function deleteActiveSticker() {
    if (!reel || !activeStickerDelete) return;

    const updatedStickers = reel.content.stickers.filter(
      sticker =>
        !(
          sticker.url === activeStickerDelete.url &&
          sticker.x === activeStickerDelete.x &&
          sticker.y === activeStickerDelete.y &&
          sticker.width === activeStickerDelete.width &&
          sticker.height === activeStickerDelete.height
        )
    );

    setReel({
      ...reel,
      content: {
        ...reel.content,
        stickers: updatedStickers
      }
    });

    setActiveStickerDelete(null);
  }

  function deleteActiveText() {
    if (!reel || !activeTextDelete) return;

    const updatedTexts = reel.content.texts.filter(
      text =>
        !(
          text.text === activeTextDelete.text &&
          text.x === activeTextDelete.x &&
          text.y === activeTextDelete.y &&
          text.size === activeTextDelete.size &&
          text.bg === activeTextDelete.bg &&
          text.color === activeTextDelete.color
        )
    );

    setReel({
      ...reel,
      content: {
        ...reel.content,
        texts: updatedTexts
      }
    });

    setActiveTextDelete(null);
  }

  const panResponder = PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onPanResponderMove: (
      _: GestureResponderEvent,
      gestureState: PanResponderGestureState
    ) => {
      let newY = Math.min(sliderHeight, Math.max(0, sliderY + gestureState.dy));
      setSliderY(newY);

      const percentage = 1 - newY / sliderHeight;
      const newFontSize =
        minFontSize + (maxFontSize - minFontSize) * percentage;
      setFontSize(newFontSize);
    }
  });

  function handlePressNightMode() {
    if (isNight) {
      setIsNight(false);
    } else {
      setIsNight(true);
      setTempInfoText(prev => ({ ...prev, bg: 'white', color: 'black' }));
    }
  }

  function handleAddText() {
    if (tempInfoText.text) {
      setReel((prev: any) => {
        if (!prev) return prev;

        const updatedTexts = [
          ...(prev.content.texts ?? []),
          {
            text: tempInfoText.text,
            x: tempInfoText.x,
            y: tempInfoText.y,
            size: fontSize,
            bg: tempInfoText.bg,
            color: tempInfoText.color,
            fontFamily: tempInfoText.fontFamily,
            duration: null
          }
        ];

        return {
          ...prev,
          content: {
            ...prev.content,
            texts: updatedTexts
          }
        };
      });
      setIsAddText(false);
      setTempInfoText({
        size: maxFontSize,
        bg: 'transparent',
        isNight: false,
        x: 20,
        y: 30,
        text: '',
        color: 'white',
        fontFamily: 'Inter-Regular'
      });
      setIsTextLeft(true);
      setIsNight(false);
      setIsPalette(false);
    }
  }

  function handleCloseAddText() {
    setIsAddText(false);
    setTempInfoText({
      size: fontSize,
      bg: 'transparent',
      isNight: false,
      x: 20,
      y: 30,
      text: '',
      color: 'white',
      fontFamily: 'Inter-Regular'
    });
    setIsTextLeft(true);
    setIsVisibleCancelModal(false);
  }

  function handleChangeText(text: ReelTextsData) {
    setIsAddText(true);
    setTempInfoText({
      size: text.size,
      bg: text.bg,
      isNight: false,
      x: text.x,
      y: text.y,
      text: text.text,
      color: text.color,
      fontFamily: text.fontFamily
    });
    setPreviewStep(1);
  }

  function handleChangeSticker() {
    setPreviewStep(1);

    setTimeout(() => {
      handleOpenShareSheet();
    }, 100);
  }

  async function handleRedirectToMusic() {
    if (IS_ANDROID) {
      try {
        const isAndroid13 = Number(Platform.Version) >= 33;
        const permissions = isAndroid13
          ? [PERMISSIONS.ANDROID.READ_MEDIA_AUDIO]
          : [
              PERMISSIONS.ANDROID.WRITE_EXTERNAL_STORAGE,
              PERMISSIONS.ANDROID.READ_EXTERNAL_STORAGE
            ];

        const grants = await requestMultiple(permissions);

        const hasPermission = isAndroid13
          ? grants[PERMISSIONS.ANDROID.READ_MEDIA_AUDIO] === RESULTS.GRANTED
          : grants[PERMISSIONS.ANDROID.WRITE_EXTERNAL_STORAGE] ===
              RESULTS.GRANTED &&
            grants[PERMISSIONS.ANDROID.READ_EXTERNAL_STORAGE] ===
              RESULTS.GRANTED;

        if (hasPermission) {
          setPreviewStep(3);
        } else {
          console.log('Required permissions not granted');
        }
      } catch (err) {
        showErrorToast('Error requesting permissions');
        console.error('Error requesting permissions:', err);
      }
    } else {
      setPreviewStep(3);
    }
  }

  function handleClickStickers() {
    setPreviewStep(1);

    setTimeout(() => {
      handleOpenShareSheet();
    }, 100);
  }

  function renderReelContent() {
    if (!activeReel || !activeReel.content) return null;

    const uri = activeReel.content.uri.startsWith('/')
      ? `file://${activeReel.content.uri}`
      : activeReel.content.uri;
    
    console.log('Video URI:', uri);
    console.log('Is Video:', isVideo);

    return isVideo ? (
      <Video
        ref={videoPlayerRef}
        source={{ uri }}
        style={{ width: '100%', height: '100%' }}
        resizeMode='cover'
        repeat={true}
        paused={false}
        muted={false}
        controls={false}
        playInBackground={false}
        playWhenInactive={false}
        ignoreSilentSwitch={'ignore'}
        onLoad={(data) => {
          console.log('Video loaded successfully:', data);
        }}
        onError={(error) => {
          console.error('Video error:', error);
        }}
        onBuffer={(buffer) => {
          console.log('Video buffering:', buffer);
        }}
        onProgress={(progress) => {
          console.log('Video progress:', progress);
        }}
        volume={1.0}
        rate={1.0}
      />
    ) : (
      <FilteredImageWrapper
        uri={uri}
        filter={reel.content.filter ?? undefined}
        intensity={reel.content.intensity ?? undefined}
        style={{ width: '100%', height: '100%' }}
      />
    );
  }

  const { width: screenWidth, height: screenHeight } = Dimensions.get('window');

  function renderStickers() {
    if (!reel?.content?.stickers) return null;

    return reel.content.stickers.map((item, index) => {
      let longPressTimeout: NodeJS.Timeout;
      let startX = item.x;
      let startY = item.y;

      const panResponder = PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onPanResponderGrant: () => {
          startX = item.x;
          startY = item.y;

          longPressTimeout = setTimeout(() => {
            setActiveStickerDelete(item);
            setIsAddText(false);
          }, 400);
        },
        onPanResponderMove: (_, gestureState) => {
          clearTimeout(longPressTimeout);
          updateStickerPosition(index, gestureState.dx, gestureState.dy);
        },
        onPanResponderRelease: () => {
          clearTimeout(longPressTimeout);
          saveStickerPosition(index);

          const endX = reel.content.stickers[index].x;
          const endY = reel.content.stickers[index].y;

          const deltaX = Math.abs(endX - startX);
          const deltaY = Math.abs(endY - startY);
          const movementThreshold = 3;

          if (deltaX < movementThreshold && deltaY < movementThreshold) {
            setActiveStickerDelete(item);
            setIsAddText(false);
          }
        },
        onPanResponderTerminate: () => {
          clearTimeout(longPressTimeout);
        }
      });

      return (
        <View
          key={index}
          {...panResponder.panHandlers}
          style={{
            position: 'absolute',
            left: `${item.x}%`,
            top: `${item.y}%`,
            width: item.width,
            height: item.height,
            zIndex: 1
          }}>
          <FastImage
            style={{ width: '100%', height: '100%' }}
            source={{ uri: item.url }}
            resizeMode={FastImage.resizeMode.cover}
          />
        </View>
      );
    });
  }

  function renderTexts() {
    if (!reel?.content?.texts) return null;

    return reel.content.texts.map((item, index) => {
      let longPressTimeout: NodeJS.Timeout;
      let startX = item.x;
      let startY = item.y;

      const panResponder = PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onPanResponderGrant: () => {
          startX = item.x;
          startY = item.y;

          longPressTimeout = setTimeout(() => {
            setActiveTextDelete(item);
            setIsAddText(false);
          }, 400);
        },
        onPanResponderMove: (_, gestureState) => {
          clearTimeout(longPressTimeout);
          updateTextPosition(index, gestureState.dx, gestureState.dy);
        },
        onPanResponderRelease: () => {
          clearTimeout(longPressTimeout);
          saveTextPosition(index);

          const endX = reel.content.texts[index].x;
          const endY = reel.content.texts[index].y;

          const deltaX = Math.abs(endX - startX);
          const deltaY = Math.abs(endY - startY);
          const movementThreshold = 3;

          if (deltaX < movementThreshold && deltaY < movementThreshold) {
            setActiveTextDelete(item);
            setIsAddText(false);
          }
        },
        onPanResponderTerminate: () => {
          clearTimeout(longPressTimeout);
        }
      });

      return (
        <Text
          key={index}
          {...panResponder.panHandlers}
          style={{
            left: `${item.x}%`,
            top: `${item.y}%`,
            color: item.color,
            backgroundColor: item.bg,
            borderRadius: 8,
            overflow: 'hidden',
            fontSize: item.size,
            fontFamily: item.fontFamily
          }}
          className='font-inter font-medium text-lm-primary absolute z-10  p-2'>
          {item.text}
        </Text>
      );
    });
  }

  const handleEdit = async () => {
    const content = reel.content;

    if (!content || !('uri' in content.content)) return;

    const uri = content.content.uri;

    try {
      if (
        content.type === 'upload' &&
        content.content.type.startsWith('video')
      ) {
        const result = await VESDK.openEditor(uri, videoConfig);
        if (result?.video) {
          setReel((prev: any) => ({
            ...prev,
            content: {
              ...prev.content,
              content: {
                ...prev.content.content,
                uri: result.video
              }
            }
          }));
        }
      } else {
        const result = await PESDK.openEditor(uri, photoConfig);
        if (result?.image) {
          setReel((prev: any) => ({
            ...prev,
            content: {
              ...prev.content,
              content: {
                ...prev.content.content,
                uri: result.image
              }
            }
          }));
        }
      }
    } catch (err) {
      console.warn('Editing cancelled or failed:', err);
    }
  };

  return (
    <View className='flex-1'>
      {previewStep === 1 && (
        <View className='w-full h-full'>
          <View
            className='bg-gray-2 relative overflow-hidden flex-1'
            onLayout={event => {
              const { height, width } = event.nativeEvent.layout;
              setHeight(height);
              setWidth(width);
            }}>
            {!isAddText ? (
              <IconButton
                onPress={handleClose}
                className='absolute top-[16px] left-[17px] z-20'>
                <CloseIcon width={30} height={30} />
              </IconButton>
            ) : (
              <View className='absolute top-[16px] left-0 z-20 px-[17px] flex-row items-center justify-between w-full'>
                <IconButton onPress={() => setIsVisibleCancelModal(true)}>
                  <CloseIcon width={30} height={30} />
                </IconButton>
                <View className='flex-row items-center'>
                  <IconButton onPress={handlePressNightMode}>
                    {isNight ? <NightModeOnIcon /> : <NightModeOffIcon />}
                  </IconButton>
                  <IconButton
                    className='mx-[13px]'
                    onPress={() => {
                      setIsTextLeft(!isTextLeft);
                      setTempInfoText(prev => ({
                        ...prev,
                        x: isTextLeft ? 60 : 20
                      }));
                    }}>
                    {isTextLeft ? <TextReelLeftIcon /> : <TextReelRightIcon />}
                  </IconButton>
                  <IconButton onPress={() => setIsPalette(!isPalette)}>
                    {isPalette ? <PaletteIcon /> : <StyleTextIcon />}
                  </IconButton>
                </View>
                <TouchableOpacity onPress={handleAddText}>
                  <Text className='font-inter font-normal text-[17px] text-lm-primary'>
                    Done
                  </Text>
                </TouchableOpacity>
              </View>
            )}
            <TouchableOpacity
              activeOpacity={1}
              onPress={() => {
                activeStickerDelete && setActiveStickerDelete(null);
                isAddText && setIsAddText(false);
                activeTextDelete && setActiveTextDelete(null);
              }}>
              <View
                onLayout={(event) => {
                  const { width, height } = event.nativeEvent.layout;
                  setWidth(width);
                  setHeight(height);
                }}>
                {renderReelContent()}
              </View>
            </TouchableOpacity>
            {renderStickers()}
            {renderTexts()}
            {!activeStickerDelete && !activeTextDelete && !isAddText && (
              <View className='absolute bottom-[34px] left-0 flex-row items-center justify-center px-6 w-full z-20'>
                {!isVideo && (
                  <IconButton
                    className='w-[52px] h-[52px] rounded-full bg-[#3d3b3a] border border-gray-2 mx-3'
                    onPress={() => setStep(5)}>
                    <FilterIcon />
                  </IconButton>
                )}
                <IconButton
                  className='w-[52px] h-[52px] rounded-full bg-[#3d3b3a] border border-gray-2 mx-3'
                  onPress={handleRedirectToMusic}>
                  <MusicIcon />
                </IconButton>
                <IconButton
                  className='w-[52px] h-[52px] rounded-full bg-[#3d3b3a] border border-gray-2 mx-3'
                  onPress={() => setIsAddText(true)}>
                  <TextIcon />
                </IconButton>
                <IconButton
                  className='w-[52px] h-[52px] rounded-full bg-[#3d3b3a] border border-gray-2 mx-3'
                  onPress={handleOpenShareSheet}>
                  <SmileIcon />
                </IconButton>
              </View>
            )}
            {isAddText && (
              <ScrollView
                className='absolute bottom-[0px] w-full z-20 mb-4'
                horizontal
                showsHorizontalScrollIndicator={false}>
                {isPalette
                  ? colorsForCreateReel.map((item, index) => (
                      <TouchableOpacity
                        key={index}
                        onPress={() =>
                          setTempInfoText(prev => ({ ...prev, bg: item }))
                        }>
                        <View
                          className='border-2 border-lm-primary w-[36px] h-[36px] mx-2 rounded-[15px] justify-center items-center'
                          style={{
                            backgroundColor: item
                          }}>
                          {item === tempInfoText.bg && (
                            <View className='w-[14px] h-[14px] bg-lm-primary rounded-full' />
                          )}
                        </View>
                      </TouchableOpacity>
                    ))
                  : fonts.map((item, index) => (
                      <TouchableOpacity
                        key={index}
                        className={`px-[11px] py-[9px] mx-2 rounded-2xl border border-transparent ${
                          item === tempInfoText.fontFamily &&
                          'bg-gray-10 border-gray-12'
                        }`}
                        onPress={() =>
                          setTempInfoText(prev => ({
                            ...prev,
                            fontFamily: item
                          }))
                        }>
                        <Text
                          style={{
                            fontFamily: item
                          }}
                          className='text-lm-primary text-[20px]'>
                          Aa
                        </Text>
                      </TouchableOpacity>
                    ))}
              </ScrollView>
            )}
            {isAddText && (
              <View className={`z-20 absolute top-[198px] left-[65px]`}>
                <TextInput
                  autoFocus
                  value={tempInfoText.text}
                  onChangeText={text =>
                    setTempInfoText(prev => ({ ...prev, text }))
                  }
                  placeholderTextColor='rgba(255,255,255,0.6)'
                  style={{
                    fontSize: fontSize,
                    color: tempInfoText.color,
                    backgroundColor: tempInfoText.bg,
                    fontFamily: tempInfoText.fontFamily
                  }}
                  className='rounded-2xl p-2'
                  onStartShouldSetResponder={() => false}
                />
              </View>
            )}
            {activeStickerDelete && (
              <View className='absolute bottom-[34px] left-0 flex-row items-center justify-between px-6 w-full z-20'>
                <View />
                <IconButton
                  className='w-[52px] h-[52px] rounded-full bg-[#ff3f5f26] border border-[#d6334e]'
                  onPress={deleteActiveSticker}>
                  <TrashIcon color='white' />
                </IconButton>
                <View />
              </View>
            )}
            {activeTextDelete && (
              <View className='absolute bottom-[34px] left-0 flex-row items-center justify-between px-6 w-full z-20'>
                <View />
                <IconButton
                  className='w-[52px] h-[52px] rounded-full bg-[#ff3f5f26] border border-[#d6334e]'
                  onPress={deleteActiveText}>
                  <TrashIcon color='white' />
                </IconButton>
                <View />
              </View>
            )}
            {isAddText && (
              <View className='absolute top-[157px] left-[32px]'>
                <View style={{ alignItems: 'center' }}>
                  <View
                    style={{
                      height: sliderHeight
                    }}
                    className='relative justify-center items-center'>
                    <View
                      style={{
                        height: sliderHeight
                      }}
                      className='absolute  justify-center items-center'>
                      <TrackIcon style={{ transform: [{ rotate: '0deg' }] }} />
                    </View>

                    <View
                      {...panResponder.panHandlers}
                      style={{
                        top: sliderY - 16
                      }}
                      className='z-10 bg-lm-primary rounded-full w-[32px] h-[32px] absolute'
                    />
                  </View>
                </View>
              </View>
            )}
          </View>
          <View className='flex-row items-center justify-center mt-3 mb-2 px-4'>
            <TouchableOpacity
              className='py-3 rounded-xl bg-gray-2 flex-1 mr-3'
              onPress={handleEdit}>
              <Text className='font-inter font-normal text-[15px] text-lm-primary text-center'>
                Edit
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              className='py-3 rounded-xl bg-red-11 flex-1'
              onPress={() => setStep(4)}>
              <Text className='font-inter font-normal text-[15px] text-lm-primary text-center'>
                Continue
              </Text>
            </TouchableOpacity>
          </View>
          <PickSmileReel
            sheetRef={smileSheetRef}
            handlePickStiker={handlePickStiker}
          />
          <CancelPollReel
            isOpen={isVisibleCancelModal}
            setIsOpen={() => setIsVisibleCancelModal(false)}
            handleDelete={handleCloseAddText}
            title='Discard changes?'
            descr='If you return, changes will not be saved.'
            btnText='Discard'
          />
        </View>
      )}
      {previewStep === 2 && (
        <EditPreviewReel
          reel={reel as ReelCreateData}
          setPreviewStep={setPreviewStep}
          setStep={setStep}
          handleChangeText={handleChangeText}
          setReel={setReel}
          handleChangeSticker={handleChangeSticker}
          handleClickFilters={() => setStep(5)}
          handleClickTexts={() => {
            setPreviewStep(1);
            setIsAddText(true);
          }}
          handleClickStickers={handleClickStickers}
        />
      )}
      {previewStep === 3 && (
        <MusicReel setPreviewStep={setPreviewStep} setReel={setReel} />
      )}
    </View>
  );
}

export default PreviewCreateReel;