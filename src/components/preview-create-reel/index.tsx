import { useCallback, useEffect, useRef, useState } from 'react';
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
  Platform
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
            size: tempInfoText.size,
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
        console.error('Error requesting permissions:', err);
      }
    } else {
      setPreviewStep(3);
    }
  }

  function renderReelContent() {
    if (!activeReel || !activeReel.content) return null;

    const uri = activeReel.content.uri.startsWith('/')
      ? `file://${activeReel.content.uri}`
      : activeReel.content.uri;

    return isVideo ? (
      <Video
        ref={videoPlayerRef}
        source={{ uri }}
        className='w-full h-full'
        resizeMode='cover'
        repeat={false}
        onError={error => console.error('Video error:', error)}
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

  function renderStickers() {
    if (!activeReel?.stickers) return null;

    return activeReel.stickers.map((item, index) => {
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

          // @ts-ignore
          const endX = activeReel.stickers[index].x;
          // @ts-ignore
          const endY = activeReel.stickers[index].y;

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
    if (!activeReel?.texts) return null;

    return activeReel.texts.map((item, index) => {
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

          // @ts-ignore
          const endX = activeReel.texts[index].x;
          // @ts-ignore
          const endY = activeReel.texts[index].y;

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

  function handleTest() {
    const data = {
      id: '2224073',
      fileAlbumImage:
        'https://usercontent.jamendo.com?type=album&id=590138&width=300&trackid=2224073',
      fileSize: 2894669,
      fileName: '2224073_Ooh.mp3',
      type: 'audio/mpeg',
      uri: '/Users/admin/Library/Developer/CoreSimulator/Devices/69E1C44D-2A99-4FD7-9E7B-077E9752ACA4/data/Containers/Data/Application/79AE3BEC-77E6-4423-8F44-73B57395940C/Documents/2224073_Ooh.mp3',
      height: 0,
      width: 0,
      waveform:
        '{"peaks": [0, 4, 27, 37, 37, 35, 35, 39, 37, 32, 28, 30, 29, 31, 27, 29, 28, 32, 28, 31, 32, 34, 40, 38, 30, 52, 57, 77, 78, 55, 57, 57, 58, 75, 57, 62, 62, 86, 58, 61, 60, 84, 58, 59, 59, 84, 60, 57, 60, 83, 56, 54, 55, 85, 55, 56, 54, 85, 51, 55, 52, 85, 55, 53, 53, 85, 50, 54, 53, 88, 51, 58, 55, 86, 51, 58, 57, 89, 52, 57, 59, 88, 49, 62, 59, 89, 51, 63, 62, 88, 52, 64, 60, 89, 52, 60, 59, 90, 48, 62, 61, 94, 47, 62, 60, 91, 48, 62, 57, 92, 47, 59, 55, 91, 46, 58, 55, 93, 44, 56, 54, 93, 40, 58, 55, 96, 45, 57, 53, 97, 40, 56, 54, 97, 43, 60, 56, 95, 44, 60, 57, 95, 45, 60, 60, 94, 43, 62, 58, 94, 45, 63, 58, 94, 43, 66, 66, 66, 51, 89, 55, 91, 39, 50, 41, 95, 31, 51, 44, 95, 44, 50, 44, 92, 44, 47, 35, 93, 45, 47, 43, 92, 32, 44, 30, 95, 27, 30, 28, 94, 25, 41, 32, 94, 25, 46, 40, 92, 32, 58, 49, 92, 43, 55, 55, 87, 38, 50, 45, 89, 45, 41, 43, 91, 46, 50, 46, 91, 41, 49, 51, 90, 41, 38, 37, 85, 28, 46, 49, 84, 36, 45, 46, 88, 45, 50, 52, 83, 42, 48, 44, 87, 43, 51, 54, 79, 37, 45, 51, 78, 32, 47, 48, 77, 34, 31, 42, 79, 33, 53, 55, 75, 41, 50, 55, 82, 43, 52, 56, 79, 43, 56, 47, 45, 47, 52, 52, 58, 49, 50, 53, 56, 67, 76, 66, 59, 57, 56, 63, 74, 54, 65, 77, 73, 59, 64, 74, 69, 62, 67, 77, 74, 57, 61, 72, 70, 55, 61, 74, 69, 54, 60, 72, 66, 53, 57, 73, 69, 57, 58, 72, 65, 53, 56, 76, 67, 54, 58, 76, 62, 57, 58, 76, 68, 57, 59, 77, 64, 58, 62, 79, 65, 59, 62, 81, 63, 62, 64, 80, 65, 61, 61, 81, 61, 60, 62, 83, 63, 61, 63, 83, 59, 61, 61, 83, 64, 59, 63, 83, 58, 57, 59, 82, 60, 56, 57, 80, 54, 56, 57, 81, 61, 56, 55, 81, 57, 60, 56, 86, 55, 59, 61, 86, 51, 60, 62, 84, 57, 62, 63, 85, 56, 62, 64, 88, 55, 64, 62, 87, 57, 66, 68, 70, 50, 85, 63, 85, 48, 48, 37, 87, 42, 43, 35, 87, 54, 50, 45, 87, 52, 51, 43, 89, 50, 50, 45, 88, 41, 42, 30, 88, 35, 53, 42, 91, 35, 49, 31, 92, 30, 42, 31, 92, 34, 57, 50, 91, 47, 46, 42, 91, 43, 51, 43, 91, 45, 46, 40, 96, 47, 47, 44, 91, 41, 57, 46, 96, 42, 54, 43, 96, 24, 41, 27, 100, 31, 46, 28, 97, 43, 48, 42, 94, 38, 52, 41, 91, 44, 47, 45, 93, 31, 59, 42, 95, 24, 51, 38, 96, 30, 60, 43, 96, 25, 51, 34, 94, 35, 55, 43, 93, 43, 58, 47, 92, 38, 50, 44, 57, 43, 46, 47, 54, 46, 59, 51, 55, 59, 78, 73, 59, 58, 57, 56, 89, 51, 63, 65, 88, 50, 62, 61, 89, 52, 64, 65, 85, 50, 61, 60, 86, 48, 58, 61, 85, 48, 56, 59, 83, 50, 56, 60, 83, 49, 58, 58, 83, 47, 56, 61, 82, 46, 53, 59, 81, 49, 56, 65, 80, 49, 58, 64, 80, 50, 60, 69, 80, 52, 60, 66, 78, 51, 58, 68, 78, 54, 62, 67, 77, 53, 62, 72, 75, 54, 59, 69, 74, 56, 58, 70, 74, 54, 61, 71, 73, 51, 57, 73, 72, 54, 61, 70, 69, 50, 55, 71, 73, 53, 52, 68, 70, 51, 52, 71, 69, 56, 58, 72, 68, 56, 61, 75, 68, 55, 58, 73, 67, 56, 58, 77, 68, 56, 58, 78, 80, 79, 80, 77, 77, 64, 65, 75, 66, 59, 59, 79, 65, 59, 57, 76, 63, 58, 57, 79, 62, 55, 57, 77, 62, 54, 54, 78, 61, 54, 55, 77, 58, 52, 55, 79, 61, 54, 53, 81, 58, 57, 55, 82, 58, 58, 59, 81, 56, 55, 59, 84, 58, 59, 58, 84, 57, 60, 59, 86, 57, 61, 62, 85, 53, 61, 60, 85, 57, 59, 57, 83, 52, 57, 58, 87, 55, 59, 60, 88, 52, 59, 55, 85, 55, 54, 52, 85, 49, 54, 51, 88, 51, 57, 55, 87, 46, 57, 53, 88, 52, 57, 56, 88, 47, 58, 54, 93, 50, 62, 58, 92, 46, 62, 60, 89, 51, 60, 60, 90, 47, 62, 58, 92, 50, 62, 61, 92, 46, 64, 65, 67, 50, 81, 52, 52, 39, 43, 40, 55, 42, 41, 41, 51, 44, 60, 56, 54, 43, 48, 43, 48, 39, 39, 37, 53, 42, 37, 34, 48, 43, 60, 54, 52, 43, 48, 40, 46, 38, 40, 39, 50, 42, 39, 39, 44, 45, 58, 54, 49, 42, 44, 39, 42, 38, 38, 39, 47, 40, 35, 35, 43, 44, 59, 53, 49, 42, 45, 39, 40, 38, 39, 40, 44, 42, 35, 37, 40, 44, 56, 53, 46, 43, 43, 38, 36, 39, 40, 42, 41, 39, 36, 37, 36, 45, 56, 54, 44, 43, 43, 40, 34, 39, 39, 44, 38, 40, 35, 39, 34, 45, 55, 54, 42, 40, 40, 39, 33, 38, 38, 44, 36, 40, 34, 43, 41, 46, 38, 41, 44, 48, 47, 37, 25, 25, 21, 17, 17, 14, 12, 11, 11, 10, 7, 6, 5, 5, 4, 4, 3, 2, 2, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]}',
      duration: 120
    };

    setReel((prev: any) => {
      if (!prev) return prev;
      return {
        ...prev,
        music: data
      };
    });
  }

  console.log('reel: ' + JSON.stringify(reel, null, 2));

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
                        x: 90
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
              {renderReelContent()}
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
                  {/* onPress={handleTest}> */}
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
                {/* <IconButton className='w-[52px] h-[52px] rounded-full bg-[#3d3b3a] border border-gray-2 mx-3'>
                  <CutIcon />
                </IconButton> */}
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
              onPress={() => setPreviewStep(2)}>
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
        />
      )}
      {previewStep === 3 && (
        <MusicReel setPreviewStep={setPreviewStep} setReel={setReel} />
      )}
    </View>
  );
}

export default PreviewCreateReel;
