import React, { RefObject, useCallback } from 'react';
import useUser from 'store/user';
import useQRLink from 'services/user/use-qr-link';
import ActionSheet from 'components/bottom-sheets/action-sheet';
import { View } from 'react-native';
//@ts-ignore
import QRCodeStyled from 'react-native-qrcode-styled';
import UserAvatar from 'components/avatar/user';
import ShareLinks from 'components/shareLinks';
import { COLORS } from 'lib/colors';
import { BottomSheetModalMethods } from '@gorhom/bottom-sheet/lib/typescript/types';

const ProfileQr = ({
  sheetRef,
}: {
  sheetRef: RefObject<BottomSheetModalMethods>;
}) => {
  const { data, isLoading } = useQRLink();
  const user = useUser(state => state.user);
  const referralLink = data?.data?.link;

  const handleCloseSheet = useCallback(() => {
    sheetRef.current?.dismiss();
  }, []);

  return (
    data?.data?.link &&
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
