import React, { memo, useRef } from 'react';
import {
  TextInput,
  View,
  ViewProps,
  TouchableOpacity,
  Text,
  Keyboard
} from 'react-native';
import { AnimatePresence, MotiView } from 'moti';

import { COLORS } from 'lib/colors';
import IconButton from 'components/icon-button';
import ClearIcon from 'assets/svgs/close.svg';
import SearchIcon from 'assets/svgs/search-feed/search.svg';
import FilterIcon from 'assets/svgs/search-feed/filter.svg';

const hitSlop = {
  top: 5,
  bottom: 5,
  left: 10,
  right: 10
};

interface Props extends ViewProps {
  value: string;
  handleValueChange: (value: string) => void;
  onPressFilter?: () => void;
  filterActive?: boolean;
}

function SearchBar({
  value,
  handleValueChange,
  onPressFilter,
  filterActive,
  className,
  ...rest
}: Props) {
  const inputRef = useRef<TextInput>(null);

  function handleClear() {
    handleValueChange('');
  }

  function handleCancel() {
    handleValueChange('');
    inputRef.current?.blur();
    Keyboard.dismiss();
  }

  return (
    <View className={`flex-row items-center ${className || ''}`} {...rest}>
      <MotiView
        from={{ flex: 1 }}
        animate={{ flex: value ? 0.99 : 1 }}
        transition={{ flex: { type: 'timing', duration: 200 } }}>
        <View
          className={`
          flex-row h-12 items-center bg-primary-bg border border-[#2B2E43] rounded-full px-3
          ${!!value && 'border-[#2869C3]'}
        `}>
          <SearchIcon color='white' />
          <TextInput
            ref={inputRef}
            value={value}
            onChangeText={handleValueChange}
            className='flex-1 text-[16px] leading-[18px] font-inter font-medium text-white px-2'
            placeholder='Search'
            placeholderTextColor={COLORS.gray50}
            autoCapitalize='none'
            hitSlop={hitSlop}
          />
          <AnimatePresence exitBeforeEnter>
            {!!filterActive && (
              <MotiView
                from={{ opacity: 0, right: -3 }}
                animate={{ opacity: 1, right: 0 }}
                exit={{ opacity: 0, right: -3 }}
                transition={{
                  opacity: { type: 'timing', duration: 200 },
                  right: { type: 'timing', duration: 200 }
                }}>
                <IconButton onPress={handleClear} className='mr-2'>
                  <ClearIcon />
                </IconButton>
              </MotiView>
            )}
          </AnimatePresence>
          <IconButton onPress={onPressFilter} className='mr-2'>
            <FilterIcon color={filterActive ? '#2869C3' : 'white'} />
          </IconButton>
        </View>
      </MotiView>

      <AnimatePresence>
        {!!value && (
          <MotiView
            from={{ opacity: 0, translateX: 8 }}
            animate={{ opacity: 1, translateX: 0 }}
            exit={{ opacity: 0, translateX: 8 }}
            transition={{
              opacity: { type: 'timing', duration: 200 },
              translateX: { type: 'timing', duration: 200 }
            }}>
            <TouchableOpacity
              onPress={handleCancel}
              hitSlop={hitSlop}
              className='ml-2'>
              <Text
                style={{
                  includeFontPadding: false,
                  textAlignVertical: 'center',
                  lineHeight: 16
                }}
                className='font-inter text-[16px] font-medium text-white'>
                Cancel
              </Text>
            </TouchableOpacity>
          </MotiView>
        )}
      </AnimatePresence>
    </View>
  );
}

export default memo(SearchBar);
