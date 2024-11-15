import React, {
  useRef,
  useState,
  useCallback,
} from 'react';
import { Pressable, TouchableOpacity, View } from 'react-native';
import QRCodeStyled from 'react-native-qrcode-styled';
import { BottomSheetModal } from '@gorhom/bottom-sheet';
import Clipboard from '@react-native-clipboard/clipboard';

// import useUser from 'store/user';
import { COLORS } from 'lib/colors';
import { showErrorToast } from 'lib/utils/toast';
import useQRLink from 'services/user/use-qr-link';
import StyledFastImage from 'components/styled/fast-image';
import TextPrimary from 'components/typography/text-primary';
import ActionSheet from 'components/bottom-sheets/action-sheet';
import CopyIcon from 'assets/svgs/copy.svg';
import CheckIcon from 'assets/svgs/check-small.svg';


function HomeQR() {
  // const user = useUser(state => state.user);
  const sheetRef = useRef<BottomSheetModal>(null);
  const [copiedText, setCopiedText] = useState('');

  const { data, isLoading } = useQRLink();
  const referralLink = data?.data?.link;

  // const referralLink = `alemx://user/${user?.id}/${user?.ref_code}`;

  const handleOpenSheet  = useCallback(() => {
    sheetRef.current?.present();
  }, []);

  function handleCopy() {
    if (!referralLink) {
      showErrorToast();

      return
    }

    Clipboard.setString(referralLink);
    setCopiedText(referralLink);
  }

  return (
    <View className='flex-row items-center w-[97%] h-[54px] bg-secondary-bg rounded-[20px] border border-brdr-primary-lm mt-2 mb-3'>
      <TextPrimary className='flex-1 ml-5 font-int-semibold'>
        Share your referral
      </TextPrimary>
      <Pressable
        onPress={handleOpenSheet}
        className='w-[70px] h-[70px] absolute right-[-8] rounded-3xl items-center justify-center bg-primary-bg border border-[#282B33]'
      >
        <StyledFastImage
          className='w-7 h-7'
          source={require('assets/images/qr.png')}
        />
      </Pressable>
      {data?.data?.link && !isLoading && (
        <ActionSheet
          height={500}
          ref={sheetRef}
          title='Share'
        >
          <View className='self-center my-10'>
            <QRCodeStyled
              data={referralLink}
              style={{backgroundColor: 'white' }}
              padding={12}
              pieceSize={5}
              color={COLORS.red}
            />
          </View>
          <TextPrimary className='text-center self-center text-[14px] leading-[22px] mb-5 font-int-regular max-w-[300px]'>
            {/* Share this QR code with your friends and get paid from all of their transactions made on Alemx */}
            Share this QR code with your friends
          </TextPrimary>
          <TouchableOpacity
            onPress={handleCopy}
            className='flex-row items-center justify-between bg-secondary-bg border border-brdr-primary-dm rounded-2xl h-[60px] px-5 mt-5'
          >
            <TextPrimary numberOfLines={1}>
              {!!copiedText ? 'Copied' : 'Copy your referral link'}
            </TextPrimary>
            {!!copiedText ? <CheckIcon width={24} height={24} stroke={COLORS.primary} /> : <CopyIcon />}
          </TouchableOpacity>
        </ActionSheet>
      )}
    </View>
  );
}

export default HomeQR;
