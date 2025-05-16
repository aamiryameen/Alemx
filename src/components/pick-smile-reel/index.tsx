import { useCallback, useMemo, useState } from 'react';
import {
  Dimensions,
  ScrollView,
  Text,
  TouchableOpacity,
  View
} from 'react-native';

import { BottomSheetModal } from '@gorhom/bottom-sheet';
import SearchReels from 'components/search-reels';
import ActionSheet from 'components/bottom-sheets/action-sheet';
import FastImage from 'react-native-fast-image';

const screenHeight = Dimensions.get('window').height;
const sheetHeight = screenHeight * 0.85;

interface PickSmileReelProps {
  sheetRef: React.RefObject<BottomSheetModal> | null;
  handlePickStiker: (value: string) => void;
}

function PickSmileReel({ sheetRef, handlePickStiker }: PickSmileReelProps) {
  const [searchValue, setSearchValue] = useState('');
  const filters = ['Recently used', 'Joy', 'Chill', 'Empathy', 'Humor'];
  const [activeFilter, setActiveFilter] =
    useState<(typeof filters)[number]>('Recently used');

  function handleSheetDismiss(url: string) {
    if (sheetRef?.current) {
      handlePickStiker(url);
      sheetRef.current.dismiss();
    }
  }

  function handleSearch(value: string) {
    setSearchValue(value);
  }

  const stickers = [
    'https://img.stipop.io/2024/9/5/1725506224468_fmc65yj7pr.gif',
    'https://img.stipop.io/2024/9/5/1725506224468_fmc65yj7pr.gif',
    'https://img.stipop.io/2024/9/5/1725506224468_fmc65yj7pr.gif',
    'https://img.stipop.io/2024/9/5/1725506224468_fmc65yj7pr.gif',
    'https://img.stipop.io/2024/9/5/1725506224468_fmc65yj7pr.gif'
  ];

  return (
    <ActionSheet
      height={sheetHeight}
      ref={sheetRef}
      btnClose
      title='Stickers'
      bg='rgba(21, 22, 35, 1)'>
      <View className='w-full mt-[18px] flex-1'>
        <SearchReels value={searchValue} handleChange={handleSearch} />
        <View className='flex-row mt-[28px]'>
          {filters.map((item, index) => (
            <TouchableOpacity
              key={index}
              onPress={() => setActiveFilter(item)}
              className={`h-[32px] flex-col justify-center px-[10px] rounded-2xl ${
                item === activeFilter ? 'bg-lm-primary' : 'bg-blue-2'
              } mr-2`}>
              <Text
                className={`font-inter font-normal text-[13px] ${
                  item !== activeFilter ? 'text-lm-primary' : 'text-[#0a0b13]'
                }`}>
                {item === 'Recently used' && `#  `}
                {item}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
        <ScrollView
          className='mt-[14px]'
          contentContainerStyle={{
            flexDirection: 'row',
            flexWrap: 'wrap',
            alignItems: 'flex-start'
          }}>
          {stickers.map((item, index) => (
            <TouchableOpacity
              key={index}
              className='h-[130px] w-1/3 p-[10px]'
              onPress={() => handleSheetDismiss(item)}>
              <FastImage
                className='w-[110px] h-[110px]'
                source={{
                  uri: item,
                  priority: FastImage.priority.normal
                }}
                resizeMode={FastImage.resizeMode.cover}
              />
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>
    </ActionSheet>
  );
}

export default PickSmileReel;
