import {
  createRef,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState
} from 'react';

import {
  View,
  Dimensions,
  TouchableOpacity,
  Text,
  Keyboard,
  Animated,
  TextInput
} from 'react-native';

import BottomSheet, { BottomSheetModal } from '@gorhom/bottom-sheet';

import ActionSheet from 'components/bottom-sheets/action-sheet';
import CancelCaptionReel from 'components/cancel-caption-reel';

import type { ReelCreateData } from 'navigation/screens/add-reel';

import GalleryIcon from 'assets/svgs/gallery-story.svg';
import FileIcon from 'assets/svgs/file.svg';

interface CaptionReelProps {
  sheetRef: React.RefObject<BottomSheetModal> | null;
  reel: ReelCreateData;
  setReel: (value: any) => void;
}

const screenHeight = Dimensions.get('window').height;
const sheetHeight = screenHeight * 0.85;

function CaptionReel({ sheetRef, reel, setReel }: CaptionReelProps) {
  const [keyboardHeight] = useState(new Animated.Value(0));
  const [tempCaption, setTempCaption] = useState('');
  const [isVisibleNotice, setIsVisibleNotice] = useState(false);

  function handleSaveCaption() {
    setReel((prev: ReelCreateData) => ({ ...prev, caption: tempCaption }));
    handleSheetDismiss();
  }

  const handleSheetDismiss = useCallback(() => {
    if (sheetRef?.current) {
      sheetRef.current.dismiss();
    }
  }, []);

  function handleDeleteChanges() {
    if (reel.caption) {
      setTempCaption(reel.caption);
    }
    setIsVisibleNotice(false);
    handleSheetDismiss();
  }

  useEffect(() => {
    const keyboardWillShowListener = Keyboard.addListener(
      'keyboardWillShow',
      event => {
        keyboardHeight.setValue(event.endCoordinates.height - 20);
      }
    );

    const keyboardWillHideListener = Keyboard.addListener(
      'keyboardWillHide',
      () => {
        keyboardHeight.setValue(0);
      }
    );

    return () => {
      keyboardWillShowListener.remove();
      keyboardWillHideListener.remove();
    };
  }, []);

  useEffect(() => {
    setTempCaption(reel.caption);
  }, [reel.caption]);

  return (
    <ActionSheet
      ref={sheetRef}
      height={sheetHeight}
      bg='rgba(19, 20, 32, 1)'
      btnClose
      title={`${tempCaption ? tempCaption.length : 0}/1000`}
      handleBtnCustomClose={() => setIsVisibleNotice(true)}>
      <Animated.View
        style={{ paddingBottom: keyboardHeight }}
        className='flex-1 relative'>
        <TouchableOpacity
          className='absolute top-[-27px] right-0'
          onPress={handleSaveCaption}>
          <Text className='font-inter font-normal text-[17px] text-lm-primary'>
            Done
          </Text>
        </TouchableOpacity>
        <View className='flex-1 mt-4'>
          <TextInput
            // multiline
            scrollEnabled={false}
            value={tempCaption}
            onChangeText={text => {
              if (text.length <= 1000) {
                setTempCaption(text);
              }
            }}
            // textAlignVertical='top'
            placeholderTextColor='rgba(255,255,255,0.6)'
            className='p-2 font-inter font-normal text-[15px] text-lm-primary w-full'
            onStartShouldSetResponder={() => false}
          />
        </View>
        <View className='border-t border-blue-2 flex-row items-center p-[16px] mx-[-16px]'>
          <View className='flex-row items-center py-[7px] px-[10px] bg-blue-2 rounded-xl'>
            <GalleryIcon width={15} height={15} />
            <Text className='font-inter font-normal text-[13px] text-lm-primary ml-2'>
              Media
            </Text>
          </View>
          <View className='flex-row items-center py-[7px] px-[10px] bg-blue-2 rounded-xl mx-3'>
            <Text className='font-inter font-normal text-[13px] text-lm-primary'>
              #
            </Text>
            <Text className='font-inter font-normal text-[13px] text-lm-primary ml-2'>
              Hashtag
            </Text>
          </View>
          <View className='flex-row items-center py-[7px] px-[10px] bg-blue-2 rounded-xl'>
            <FileIcon width={15} height={15} color='white' />
            <Text className='font-inter font-normal text-[13px] text-lm-primary ml-2'>
              File
            </Text>
          </View>
        </View>
      </Animated.View>
      {isVisibleNotice && (
        <CancelCaptionReel
          isOpen={isVisibleNotice}
          setIsOpen={() => setIsVisibleNotice(false)}
          handleDelete={handleDeleteChanges}
        />
      )}
    </ActionSheet>
  );
}

export default CaptionReel;
