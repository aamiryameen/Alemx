import React, {useRef, useState, useCallback} from 'react';
import {Pressable, Text, TouchableOpacity, View} from 'react-native';
import QRCode from 'react-native-qrcode-svg';
import {BottomSheetModal} from '@gorhom/bottom-sheet';

// import useUser from 'store/user';
import {COLORS} from 'lib/colors';
import useQRLink from 'services/user/use-qr-link';
import StyledFastImage from 'components/styled/fast-image';
import TextPrimary from 'components/typography/text-primary';
import ActionSheet from 'components/bottom-sheets/action-sheet';
import UserAvatar from 'components/avatar/user';
import useUser from 'store/user';
import ShareLinks from 'components/shareLinks';

function HomeQR() {
  const sheetRef = useRef<BottomSheetModal>(null);
  const user = useUser(state => state.user);
  const {data, isLoading} = useQRLink();
  const referralLink = data?.data?.link;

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
      {data?.data?.link && !isLoading && (
        <ActionSheet height={580} ref={sheetRef} isLine>
          <View className="self-center mt-[60px] pt-[77px] w-[258px] h-[297px] flex items-center bg-lm-primary rounded-[16px] relative">
            <QRCode
              value={referralLink ? referralLink : ''}
              size={172}
              color={COLORS.red}
              backgroundColor="white"
            />
            <View className="w-[80px] h-[80px] self-center absolute top-[-40px]">
              <UserAvatar
                category={user?.category as any}
                className="w-full h-full self-center"
                source={{uri: user?.profile_photo}}
              />
            </View>
          </View>
          <ShareLinks
            referralLink={referralLink}
            title="Share profile"
            gap={36}
            gapInside={25}
          />
        </ActionSheet>
      )}
    </View>
  );
}

export default HomeQR;
