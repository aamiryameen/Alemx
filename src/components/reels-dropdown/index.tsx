import { Text, TouchableOpacity, View } from 'react-native';
import { BlurView } from '@react-native-community/blur';

import { formatSortReelsType } from 'lib/utils/format-types-reels';
import { IS_IOS } from 'lib/constants/platform';

import ArrowDownIcon from 'assets/svgs/arrow-down.svg';

interface ReelsDropDownProps {
  data: {
    title: string;
    svg: React.JSX.Element;
    onPress: () => void;
  }[];
  activeTab?: string;
}

function ReelsDropDown({ data, activeTab }: ReelsDropDownProps) {
  return IS_IOS ? (
    <BlurView
      blurType='dark'
      blurAmount={20}
      style={{
        borderRadius: 16,
        overflow: 'hidden',
        backgroundColor: 'rgba(0, 0, 0, 0.025)'
      }}>
      {data.map((item, index) => (
        <TouchableOpacity
          key={index}
          className={`flex-row items-center justify-between h-10 px-4 ${
            index !== data.length - 1 && 'border-b border-gray-2'
          }`}
          onPress={item.onPress}>
          <View className='flex-row items-center'>
            {item.svg}
            <Text className='font-normal text-base text-lm-primary font-inter ml-4'>
              {formatSortReelsType(item.title)}
            </Text>
          </View>
          {activeTab === item.title && (
            <ArrowDownIcon color='white' rotation={90} />
          )}
        </TouchableOpacity>
      ))}
    </BlurView>
  ) : (
    <View className='bg-[#6a6f7d] overflow-hidden rounded-2xl'>
      {data.map((item, index) => (
        <TouchableOpacity
          key={index}
          className={`flex-row items-center justify-between h-10 px-4 ${
            index !== data.length - 1 && 'border-b border-gray-2'
          }`}
          onPress={item.onPress}>
          <View className='flex-row items-center'>
            {item.svg}
            <Text className='font-normal text-base text-lm-primary font-inter ml-4'>
              {formatSortReelsType(item.title)}
            </Text>
          </View>
          {activeTab === item.title && (
            <ArrowDownIcon color='white' rotation={90} />
          )}
        </TouchableOpacity>
      ))}
    </View>
  );
}

export default ReelsDropDown;
