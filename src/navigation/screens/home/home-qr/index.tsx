import React, {useRef, useState, useCallback} from 'react';
import {Pressable, Text, TouchableOpacity, View} from 'react-native';
import {BottomSheetModal} from '@gorhom/bottom-sheet';
import StyledFastImage from 'components/styled/fast-image';
import TextPrimary from 'components/typography/text-primary';
import ProfileQr from 'navigation/screens/profile-qr';

function HomeQR() {
  const sheetRef = useRef<BottomSheetModal>(null);

  const handleOpenSheet = useCallback(() => {
    sheetRef.current?.present();
  }, []);

  return (
    <View className="flex-row items-center w-[97%] h-[54px] bg-secondary-bg rounded-[20px] border border-brdr-primary-lm mt-2 mb-3">
      <TextPrimary className="flex-1 ml-5 font-int-semibold">
        Share your referral
      </TextPrimary>
      <Pressable
        onPress={handleOpenSheet}
        className="w-[70px] h-[70px] absolute right-[-8] rounded-3xl items-center justify-center bg-primary-bg border border-[#282B33]">
        <StyledFastImage
          className="w-7 h-7"
          source={require('assets/images/qr.png')}
        />
      </Pressable>
      <ProfileQr sheetRef={sheetRef} />
    </View>
  );
}

export default HomeQR;
