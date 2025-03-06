import React, { RefObject, useCallback } from 'react';
import { View } from 'react-native';
//@ts-ignore
import QRCodeStyled from 'react-native-qrcode-styled';

import useUser from 'store/user';
import { COLORS } from 'lib/colors';
import ShareLinks from 'components/shareLinks';
import UserAvatar from 'components/avatar/user';
import ActionSheet from 'components/bottom-sheets/action-sheet';
import useMyReferralLink from 'services/user/use-referral-link';
import { BottomSheetModalMethods } from '@gorhom/bottom-sheet/lib/typescript/types';

const ProfileQr = ({
  sheetRef,
}: {
  sheetRef: RefObject<BottomSheetModalMethods>;
}) => {
  const user = useUser(state => state.user);
  
  const { data: referralData, isLoading } = useMyReferralLink();
  const referralLink = referralData?.data?.url;

  const handleCloseSheet = useCallback(() => {
    sheetRef.current?.dismiss();
  }, []);

  return (
    referralLink &&
    !isLoading && (
      <ActionSheet height={580} ref={sheetRef} isLine>
        <View className="self-center mt-[60px] mb-[36px] pt-[67px] w-[258px] h-[297px] flex items-center bg-lm-primary rounded-[16px] relative">
          <QRCodeStyled
            data={referralLink}
            style={{ backgroundColor: 'white' }}
            padding={12}
            pieceSize={5}
            color={COLORS.red}
          />
          <View className="w-[80px] h-[80px] self-center absolute top-[-40px]">
            <UserAvatar
              category={user?.category as any}
              className="w-full h-full self-center"
              source={{ uri: user?.profile_photo }}
            />
          </View>
        </View>
        <ShareLinks
          referralLink={referralLink}
          title="Share profile"
          gapInside={25}
          handleCloseSheet={handleCloseSheet}
        />
      </ActionSheet>
    )
  );
};

export default ProfileQr;
