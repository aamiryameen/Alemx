import { ReelCreateData } from 'navigation/screens/add-reel';
import React, { useEffect, useRef, memo, useCallback } from 'react';
import { View, Text, Dimensions, Animated, PanResponder } from 'react-native';
import {
  Sepia,
  Polaroid,
  Kodachrome,
  Vintage,
  Cool,
  Warm,
  Grayscale,
  Contrast,
  Saturate,
  HueRotate
} from 'react-native-color-matrix-image-filters';
import { TouchableOpacity, ScrollView } from 'react-native-gesture-handler';
import FastImage from 'react-native-fast-image';
import IconButton from 'components/icon-button';
import ArrowIcon from 'assets/svgs/arrow-up-tiny.svg';
import ArrowLineIcon from 'assets/svgs/arrow-line.svg';

interface FiltersReelProps {
  setStep: (value: number) => void;
  reel: ReelCreateData;
}

const FILTER_LIST = [
  'none',
  'sepia',
  'grayscale',
  'contrast',
  'saturate',
  'huerotate',
  'polaroid',
  'kodachrome',
  'vintage',
  'cool',
  'warm'
];

const { width } = Dimensions.get('window');
const SLIDER_WIDTH = width - 40;
const STEP_COUNT = 50;

const filterComponents: Record<
  string,
  React.FC<{ children: React.ReactNode; amount?: number }>
> = {
  sepia: ({ children, amount = 1 }) => (
    <Sepia amount={amount}>{children}</Sepia>
  ),
  grayscale: ({ children, amount = 1 }) => (
    <Grayscale amount={amount}>{children}</Grayscale>
  ),
  polaroid: ({ children }) => <Polaroid>{children}</Polaroid>,
  kodachrome: ({ children }) => <Kodachrome>{children}</Kodachrome>,
  vintage: ({ children }) => <Vintage>{children}</Vintage>,
  cool: ({ children }) => <Cool>{children}</Cool>,
  warm: ({ children }) => <Warm>{children}</Warm>,
  contrast: ({ children, amount = 1 }) => (
    <Contrast amount={amount}>{children}</Contrast>
  ),
  saturate: ({ children, amount = 1 }) => (
    <Saturate amount={amount}>{children}</Saturate>
  ),
  huerotate: ({ children, amount = 1 }) => (
    <HueRotate amount={amount * 3.14}>{children}</HueRotate>
  )
};

interface FilterButtonProps {
  filter: string;
  isActive: boolean;
  onPress: () => void;
  imageUri: string;
  intensity: number;
}

const FilterButton = memo(
  ({ filter, isActive, onPress, imageUri, intensity }: FilterButtonProps) => {
    const renderFilterPreview = useCallback(() => {
      const image = (
        <FastImage
          className='h-[70px] w-[70px] rounded-xl border border-gray-2 object-cover'
          source={{
            uri: imageUri,
            priority: FastImage.priority.normal
          }}
          resizeMode={FastImage.resizeMode.cover}
        />
      );
      const FilterComponent = filterComponents[filter];
      if (!FilterComponent) return image;
      return (
        <FilterComponent amount={isActive ? intensity : 1}>
          {image}
        </FilterComponent>
      );
    }, [filter, imageUri, isActive, intensity]);

    return (
      <TouchableOpacity
        className={`relative rounded-xl ${
          isActive ? 'border border-lm-primary' : ''
        }`}
        onPress={onPress}>
        {renderFilterPreview()}
        {isActive &&
          ['sepia', 'grayscale', 'contrast', 'saturate', 'huerotate'].includes(
            filter
          ) && (
            <View className='absolute w-full h-full items-center justify-center'>
              <Text className='font-inter font-medium text-[15px] text-lm-primary'>
                {(intensity * 100).toFixed(0)}
              </Text>
            </View>
          )}
      </TouchableOpacity>
    );
  },
  (prevProps, nextProps) => {
    if (prevProps.isActive !== nextProps.isActive) return false;
    if (prevProps.filter !== nextProps.filter) return false;
    if (prevProps.imageUri !== nextProps.imageUri) return false;
    if (prevProps.isActive && prevProps.intensity !== nextProps.intensity)
      return false;
    return true;
  }
);

function FiltersReel({ setStep, reel }: FiltersReelProps) {
  const [selectedFilter, setSelectedFilter] = React.useState<string>('none');
  const [intensity, setIntensity] = React.useState<number>(1);

  const handleFilterSelect = useCallback((filter: string) => {
    setSelectedFilter(filter);
  }, []);

  const ImageComponent = () => (
    <FastImage
      className='h-[422px] w-[226px] rounded-xl border border-gray-2 object-cover'
      source={{
        uri: reel.content.content.uri,
        priority: FastImage.priority.normal
      }}
      resizeMode={FastImage.resizeMode.cover}
    />
  );

  const thumbX = useRef(new Animated.Value(intensity * SLIDER_WIDTH)).current;

  useEffect(() => {
    thumbX.setValue(intensity * SLIDER_WIDTH);
  }, [intensity]);

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onPanResponderMove: (_, gesture) => {
        let newX = Math.max(0, Math.min(SLIDER_WIDTH, gesture.moveX - 20));
        thumbX.setValue(newX);
        setIntensity(newX / SLIDER_WIDTH);
      }
    })
  ).current;

  const renderWithFilter = () => {
    const image = <ImageComponent />;
    const FilterComponent = filterComponents[selectedFilter];
    if (!FilterComponent) return image;
    const shouldApplyIntensity = [
      'sepia',
      'grayscale',
      'contrast',
      'saturate',
      'huerotate'
    ].includes(selectedFilter);
    return (
      <FilterComponent amount={shouldApplyIntensity ? intensity : 1}>
        {image}
      </FilterComponent>
    );
  };

  function formatFilterName(filterKey: string) {
    return filterKey
      .replace(/([A-Z])/g, ' $1')
      .trim()
      .split(' ')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  }

  return (
    <View className='flex-1 flex-col justify-between'>
      <View>
        <View className='bg-black-10'>
          <View className='flex-row items-start pt-[16px] px-[17px] justify-between'>
            <IconButton
              onPress={() => setStep(2)}
              className='mr-[30px] w-[40px] justify-center'>
              <ArrowIcon color='white' width={30} height={30} />
            </IconButton>
            {renderWithFilter()}
            <IconButton
              className='w-[40px] h-[40px] bg-red-8 rounded-full ml-[30px]'
              onPress={() => setStep(4)}>
              <ArrowLineIcon
                color='white'
                width={18}
                height={18}
                className='rotate-90'
              />
            </IconButton>
          </View>
          <View className='mt-[47px] flex-row items-center justify-center mb-[15px]'>
            <View className='py-[6px] px-[10px] rounded-lg bg-blue-2'>
              <Text className='text-lm-primary font-inter font-normal text-[13px]'>
                Filters
              </Text>
            </View>
            <View className='flex-row items-center ml-[14px]'>
              <Text className='text-gray-20 font-inter font-normal text-[13px]'>
                #
              </Text>
              <Text className='text-gray-20 font-inter font-normal text-[13px] ml-2'>
                Correction
              </Text>
            </View>
          </View>
        </View>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          className='mt-[46px] mx-4'>
          {FILTER_LIST.map((filter, index) => (
            <View key={filter} className={index !== 0 ? 'ml-[10px]' : ''}>
              <FilterButton
                filter={filter}
                isActive={selectedFilter === filter}
                onPress={() => handleFilterSelect(filter)}
                imageUri={reel.content.content.uri}
                intensity={intensity}
              />
            </View>
          ))}
        </ScrollView>
        {selectedFilter !== 'none' &&
          ['sepia', 'grayscale', 'contrast', 'saturate', 'huerotate'].includes(
            selectedFilter
          ) && (
            <View className='mt-[36px] items-center'>
              <View
                style={{
                  width: SLIDER_WIDTH
                }}
                className='flex-row justify-between h-[14px]'>
                {Array.from({ length: STEP_COUNT }).map((_, i) => (
                  <View
                    key={i}
                    className={`w-[1px] h-[16px] ${
                      i === 0 || (i + 1) % 10 === 0
                        ? 'bg-lm-primary'
                        : 'bg-gray-5'
                    }`}
                  />
                ))}
              </View>
              <View
                style={{
                  width: SLIDER_WIDTH
                }}
                className='top-[10px] left-[17px] h-[40px] absolute'>
                <Animated.View
                  {...panResponder.panHandlers}
                  style={{
                    transform: [{ translateX: thumbX }]
                  }}
                  className='top-[-22px] w-1 h-[40px] bg-lm-primary rounded-xl z-10 absolute'
                  hitSlop={{ top: 10, bottom: 10, left: 20, right: 20 }}
                />
              </View>
            </View>
          )}
        <Text className='mt-6 text-center font-inter font-normal text-[11px] text-lm-primary'>
          {formatFilterName(selectedFilter)}
        </Text>
      </View>
    </View>
  );
}

export default FiltersReel;
