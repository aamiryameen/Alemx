import React, { useCallback } from 'react';
import { Pressable, View } from 'react-native';
import Toast from 'react-native-toast-message';
import { FlashList } from '@shopify/flash-list';

import useUser from 'store/user';
import Button from 'components/button';
import useToggle from 'hooks/useToggle';
import { showErrorToast } from 'lib/utils/toast';
import LoadingModal from 'components/modals/loading';
import useStickers from 'services/stickers/use-stickers';
import StyledFastImage from 'components/styled/fast-image';
import { handleSendTextMessage } from 'lib/mirrorfly-utils';
import LoadingIndicator from 'components/loading-indicator';
import useStickerPackById from 'services/stickers/use-pack';
import TextPrimary from 'components/typography/text-primary';
import useBuyStickerPack from 'services/stickers/use-buy-pack';
import StickersPackBuyModal from 'components/modals/stickerspack-buy';
import type { Sticker } from 'types/base/Sticker';
import LockIcon from 'assets/svgs/lock-sec.svg';
import CheckIcon from 'assets/svgs/check-green.svg';


interface Props {
  selectedPackid: number;
  image: string;
  nickName: string;
  userId: string;
}

function Stickers({ selectedPackid, image, nickName, userId }: Props) {
  const user = useUser(state => state.user);
  const [showBuyModal, toggleBuyModal] = useToggle(false);

  const { refetch: refetchStickers } = useStickers();
  const { mutate: buyStickerPack, isPending } = useBuyStickerPack();
  const { data, isLoading, refetch: refetchPack } = useStickerPackById(selectedPackid);

  const renderSticker = useCallback(({ item }: { item: Sticker }) => (
    <Pressable
      onPress={() => handleSendSticker(item.stickerImg)}
      disabled={!data?.bought}
      className={`${data?.bought ? 'opacity-100' : 'opacity-30'}`}
    >
      <StyledFastImage
        source={{ uri: item.stickerImg }}
        className={`w-16 h-16 mb-4 ${data?.bought ? 'opacity-100' : 'opacity-50'}`}
      />
    </Pressable>
  ), [data?.bought]);

  function handleSendSticker(url: string) {
    handleSendTextMessage({
      message: `stck/${url}`,
      metadata: {
        images: `${user?.profile_photo}-p-${image}`,
        nickNames: `${user?.nickname}-n-${nickName}`,
        userIds: `${user?.user_id}-u-${userId}`,
      },
    });  
  }

  function handleBuy() {
    toggleBuyModal();
    buyStickerPack(selectedPackid, {
      onSuccess: () => {
        refetchStickers();
        refetchPack();

        Toast.show({
          type: 'success',
          text1: 'You bought this pack!',
          text2: 'Can not wait for you using it',
        });
      },
      onError: (error) => {
        // @ts-ignore
        const errorMessage = error?.response?.data?.error || error?.response?.message;

        showErrorToast(errorMessage);
      },
    });
  }

  return (
    <>
      {isPending && <LoadingModal />}
      <View className='flex-1 px-5'>
        {isLoading && <LoadingIndicator className='self-center' />}
        {!isLoading && data && (
          <>
            <View className='flex-row items-center justify-between h-14'>
              <View className='flex-row items-center'>
                <TextPrimary className='text-sm mr-2'>
                  {data.packageName}
                </TextPrimary>
                {data.bought ? <CheckIcon /> : <LockIcon />}
              </View>
              {!data.bought && (
                <Button
                  size='small'
                  className='w-[64px] h-[32px]'
                  onPress={toggleBuyModal}
                >
                  Buy
                </Button>
              )}
            </View>
            <FlashList
              data={data.stickers}
              numColumns={4}
              renderItem={renderSticker}
              bounces={false}
              estimatedItemSize={64}
              extraData={data.bought}
              showsVerticalScrollIndicator={false}
            />
          </>
        )}
      </View>
      <StickersPackBuyModal
        isVisible={showBuyModal}
        handleBuy={handleBuy}
        price={data?.price!}
        handleCancel={toggleBuyModal}
      />
    </>
  );
}

export default Stickers;
