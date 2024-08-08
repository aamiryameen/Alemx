import React, { memo } from 'react';
import { TextInput, View, ViewProps } from 'react-native';
import { AnimatePresence, MotiView } from 'moti';

import { COLORS } from 'lib/colors';
import IconButton from 'components/icon-button';
import ClearIcon from 'assets/svgs/close.svg';
import SearchIcon from 'assets/svgs/search.svg';


const hitSlop = {
  top: 5,
  bottom: 5,
  left: 10,
  right: 10,
};

interface Props extends ViewProps {
  value: string;
  handleValueChange: (value: string) => void;
}

function SearchBar({
  value,
  handleValueChange,
  className,
  ...rest
}: Props) {
  function handleClear() {
    handleValueChange('');
  }

  return (
    <>
      <View
        className={`
          flex-row h-12 items-center bg-primary-bg border border-[#2B2E43] rounded-lg px-3
          ${!!value && 'border-secondary'}
          ${className}
        `}
        {...rest}
      >
        <TextInput
          value={value}
          onChangeText={handleValueChange}
          className='flex-1 text-sm leading-[18px] font-int-medium text-white px-2'
          placeholder='Search'
          placeholderTextColor={COLORS.gray50}
          autoCapitalize='none'
          hitSlop={hitSlop}
        />
        <AnimatePresence exitBeforeEnter>
          {!!value && (
            <MotiView
              from={{
                opacity: 0,
                right: -3,
              }}
              animate={{
                opacity: 1,
                right: 0,
              }}
              exit={{
                opacity: 0,
                right: -3,
              }}
            >
              <IconButton onPress={handleClear} className='mr-2'>
                <ClearIcon />
              </IconButton>
            </MotiView>
          )}
        </AnimatePresence>
        <SearchIcon />
      </View>
    </>
  );
}

export default memo(SearchBar);
