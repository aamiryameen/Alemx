import React, { useCallback, useRef } from 'react';
import { TouchableOpacity, View } from 'react-native';
import QRCode from 'react-native-qrcode-svg';
import { BottomSheetModal } from '@gorhom/bottom-sheet';

import useUser from 'store/user';
import { COLORS } from 'lib/colors';
import StyledFastImage from 'components/styled/fast-image';
import TextPrimary from 'components/typography/text-primary';
import ActionSheet from 'components/bottom-sheets/action-sheet';


function HomeQR() {
  const user = useUser(state => state.user);
  const sheetRef = useRef<BottomSheetModal>(null);

  const handleOpenSheet  = useCallback(() => {
    sheetRef.current?.present();
  }, []);

  return (
    <>
      <TouchableOpacity
        onPress={handleOpenSheet}
        className='absolute left-[42.5%] top-[40%] w-[64px] h-[52px] rounded-[40px] items-center justify-center bg-primary-bg border border-[#282B33]'
      >
        <StyledFastImage
          className='w-7 h-7'
          source={require('../../../../../assets/images/qr.png')}
        />
      </TouchableOpacity>
      <ActionSheet
        height={480}
        ref={sheetRef}
        title='Share'
      >
        <View className='self-center my-10'>
          <QRCode
            value={`alemx://user/${user?.id}`}
            size={200}
            color={COLORS.txtDmPrimary}
            backgroundColor='transparent'
          />
        </View>
        <TextPrimary className='text-center self-center text-[14px] leading-[22px] font-sf-regular max-w-[300px]'>
          Share this QR code with your friends and get paid from all of their transactions made on AlemX
        </TextPrimary>
      </ActionSheet>
    </>
  );
}

export default HomeQR;
