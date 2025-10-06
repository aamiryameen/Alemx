import React, { useCallback, useRef } from 'react';
import { TouchableOpacity } from 'react-native';

import BottomBtns from 'components/bottom-btns';

import type { BottomSheetModal } from '@gorhom/bottom-sheet';

import BtnPlusIcon from 'assets/svgs/btnPlus.svg';

function TabBarActionButton() {
  const menuSheetRef = useRef<BottomSheetModal | null>(null);

  const handleMenuPress = useCallback(() => {
    menuSheetRef.current?.present();
  }, []);

  return (
    <TouchableOpacity
      className='justify-center items-center top-[-10px]'
      onPress={handleMenuPress}>
      <BtnPlusIcon color='#4E455A' width={32} height={32} />
      <BottomBtns menuSheetRef={menuSheetRef} />
    </TouchableOpacity>
  );
}

export default TabBarActionButton;
