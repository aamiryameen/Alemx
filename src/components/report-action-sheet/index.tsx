import { useCallback, useState } from 'react';
import {
  Dimensions,
  Text,
  TouchableOpacity,
  View
} from 'react-native';
import {
  BottomSheetModal,
  BottomSheetScrollView
} from '@gorhom/bottom-sheet';
import ActionSheetScroll from 'components/bottom-sheets/action-sheet-scroll';

interface ReportActionSheetProps {
  sheetRef: React.RefObject<BottomSheetModal> | null;
  handleSendReport: (value: string) => void;
}

const screenHeight = Dimensions.get('window').height;
const sheetHeight = screenHeight * 0.85;

const reasons = [
  `I don't like this`,
  'Harassment or unwanted contact',
  'Suicide, self-harm, or eating disorders',
  'Violence, hatred, or exploitation',
  'Sale or advertisement of restricted goods',
  'Depiction of nudity or sexual actions',
  'Fraud, deception, or spam',
  'False information'
] as const;

function ReportActionSheet({
  sheetRef,
  handleSendReport
}: ReportActionSheetProps) {
  const [reason, setReason] = useState<(typeof reasons)[number] | null>(null);

  const handleCloseMenuSheet = useCallback(() => {
    sheetRef?.current?.dismiss();
    setReason(null);
  }, [sheetRef]);

  function handleClickReason(value: string) {
    console.log('Reason clicked:', value);
    console.log('Current reason:', reason);
    if (value === reason) {
      setReason(null);
      console.log('Reason deselected');
    } else {
      setReason(value as typeof reason);
      console.log('Reason selected:', value);
    }
  }

  return (
    <ActionSheetScroll
      ref={sheetRef}
      height={sheetHeight}
      isLine
      onSheetClose={() => setReason(null)}
      bg='rgba(36, 36, 57, 1)'>
      <View className='flex-1'>
        <Text className='font-inter font-normal text-2xl text-lm-primary text-center mt-5'>
          Reason for report
        </Text>
        <Text className='font-inter font-light text-base text-gray-11 text-center mx-[35px] mt-4'>
          Select the reason why you want to report this content
        </Text>

        <BottomSheetScrollView
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{ paddingVertical: 20, paddingHorizontal: 16 }}
        >
          {reasons.map((item, index) => (
            <TouchableOpacity
              key={index}
              className={`bg-dm-primary h-16 mb-2 justify-center px-4 border ${
                reason === item ? 'border-red-1' : 'border-gray-2'
              } rounded-lg`}
              onPress={() => handleClickReason(item)}>
              <Text className='font-inter font-light text-sm text-lm-primary'>
                {item}
              </Text>
            </TouchableOpacity>
          ))}
        </BottomSheetScrollView>

        <View className='mt-3'>
          <TouchableOpacity
            className={`rounded-lg justify-center items-center h-[49px] mx-4 ${
              reason ? 'bg-red-1' : 'bg-gray-2'
            }`}
            disabled={!reason}
            onPress={() => {
              if (reason) {
                console.log('UPDATE button pressed with reason:', reason);
                handleSendReport(reason);
              }
            }}>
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
        </View>
      </View>
    </ActionSheetScroll>
  );
}

export default ReportActionSheet;
