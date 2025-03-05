import { BottomSheetModal } from '@gorhom/bottom-sheet';
import ActionSheet from 'components/bottom-sheets/action-sheet';
import { useCallback, useState } from 'react';
import {
  Dimensions,
  ScrollView,
  Text,
  TouchableOpacity,
  View
} from 'react-native';

interface ReportActionSheetProps {
  sheetRef: React.RefObject<BottomSheetModal> | null;
}

const screenHeight = Dimensions.get('window').height;
const sheetHeight = screenHeight * 0.85;
const reasons = [
  'Lorem ipsum dolor sit amet',
  'His everti deserunt cu.',
  'Vide reformidans has no',
  'Eos an clita timeam epicurei',
  'Quas tation imperdiet'
] as const;

function ReportActionSheet({ sheetRef }: ReportActionSheetProps) {
  const [reason, setReason] = useState<(typeof reasons)[number] | null>(null);

  const handleCloseMenuSheet = useCallback(() => {
    if (sheetRef?.current) {
      sheetRef.current.dismiss();
      setReason(null);
    }
  }, [sheetRef]);

  return (
    <ActionSheet
      ref={sheetRef}
      height={sheetHeight}
      isLine
      bg='rgba(36, 36, 57, 1)'>
      <View className='flex-1'>
        <Text className='font-inter font-normal text-2xl text-lm-primary text-center mt-5'>
          Reason for report
        </Text>
        <Text className='font-inter font-light text-base text-gray-11 text-center mx-[35px] mt-4'>
          Select the reason why you want to report this content
        </Text>
        <ScrollView className='mt-[35px] flex-1'>
          {reasons.map((item, index) => (
            <TouchableOpacity
              key={index}
              className={`bg-dm-primary h-16 mb-2 justify-center px-4 border ${
                reason === item ? 'border-red-1' : 'border-gray-2'
              } rounded-lg`}
              onPress={() => setReason(item)}>
              <Text className='font-inter font-light text-sm text-lm-primary'>
                {item}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>
      <TouchableOpacity className='bg-red-1 rounded-lg justify-center items-center h-[49px] mx-4'>
        <Text className='font-inter text-sm font-semibold text-lm-primary'>
          UPDATE
        </Text>
      </TouchableOpacity>
      <TouchableOpacity
        className='rounded-lg justify-center items-center h-[49px] mx-4 mt-2 mb-7'
        onPress={handleCloseMenuSheet}>
        <Text className='font-inter text-sm font-semibold text-lm-primary'>
          Cancel
        </Text>
      </TouchableOpacity>
    </ActionSheet>
  );
}
export default ReportActionSheet;
