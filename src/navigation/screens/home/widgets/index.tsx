import React, { memo, useRef, useMemo, useEffect, useCallback } from 'react';
import { useNavigation } from '@react-navigation/native';

import { Text, TouchableOpacity, View } from 'react-native';
import { ScrollView } from 'react-native-gesture-handler';
import { BottomSheetModal } from '@gorhom/bottom-sheet';

//@ts-ignore
import QRCodeStyled from 'react-native-qrcode-styled';
import {
  fetchRecentChats,
  getHasNextRecentChatPage
} from 'lib/mirrorfly-utils';
import useUser from 'store/user';
import useQRLink from 'services/user/use-qr-link';
import useWalletBalance from 'services/wallet/use-wallet-balance';

import ProfileQr from 'navigation/screens/profile-qr';
import UserAvatar from 'components/avatar/user';
import { useRecentChatData } from 'store/redux/reduxHook';

import { ALEMX_POINT_SYMBOL } from 'lib/constants/alemx-symbol';

import type {
  ChatsStackScreenProps,
  WalletStackScreenProps
} from 'types/navigation';

import WalletIcon from 'assets/svgs/wallet.svg';
import MessageIcon from 'assets/svgs/message.svg';
// import CardIcon from 'assets/svgs/card.svg';
// import ArrowLineIcon from 'assets/svgs/arrow-line.svg';

interface Coin {
  id: string;
  rank: string;
  symbol: string;
  name: string;
  supply: string;
  maxSupply: string | null;
  marketCapUsd: string;
  volumeUsd24Hr: string;
  priceUsd: string;
  changePercent24Hr: string;
  vwap24Hr: string;
  explorer: string;
}

function HomeWidgets() {
  // const [coins, setCoins] = useState<Coin[] | null>(null);
  const { data, isLoading } = useWalletBalance({
    asset_symbol: ALEMX_POINT_SYMBOL
  });
  const balanceData = data?.data?.[0];
  const balance = balanceData?.funding_balance?.available_balance ?? 0;
  const navigationChats =
    useNavigation<ChatsStackScreenProps<'Chats'>['navigation']>();
  const navigationWallet =
    useNavigation<WalletStackScreenProps<'Wallet'>['navigation']>();

  const { data: dataQr } = useQRLink();
  const referralLink = dataQr?.data?.link;

  const user = useUser(state => state.user);
  const recentChatData = useRecentChatData() || [];

  const filteredRecentChatData = useMemo(() => {
    const uniqueChatData = Array.from(
      new Map(recentChatData.map(item => [item.userJid, item])).values()
    );

    return uniqueChatData;
  }, [recentChatData]);

  const sheetRef = useRef<BottomSheetModal>(null);
  const handleOpenSheet = useCallback(() => {
    sheetRef.current?.present();
  }, []);

  // useEffect(() => {
  //   const fetchData = async () => {
  //     try {
  //       const response = await fetch(
  //         'https://api.coincap.io/v2/assets?ids=bitcoin,ethereum'
  //       );
  //       const data = await response.json();

  //       const coins: Coin[] = data.data.map((coin: any) => ({
  //         id: coin.id,
  //         rank: coin.rank,
  //         symbol: coin.symbol,
  //         name: coin.name,
  //         supply: coin.supply,
  //         maxSupply: coin.maxSupply,
  //         marketCapUsd: coin.marketCapUsd,
  //         volumeUsd24Hr: coin.volumeUsd24Hr,
  //         priceUsd: coin.priceUsd,
  //         changePercent24Hr: coin.changePercent24Hr,
  //         vwap24Hr: coin.vwap24Hr,
  //         explorer: coin.explorer
  //       }));

  //       setCoins(coins);
  //     } catch (error) {
  //       console.error('Ошибка при запросе:', error);
  //     }
  //   };

  //   fetchData();
  // }, []);

  // const formatPrice = (price: number) => {
  //   return new Intl.NumberFormat('en-US', {
  //     style: 'currency',
  //     currency: 'USD',
  //     maximumFractionDigits: 2
  //   }).format(price);
  // };

  // const formatChangePercent = (percent: string | number): string => {
  //   const formattedPercent =
  //     typeof percent === 'string'
  //       ? parseFloat(percent).toFixed(2)
  //       : percent.toFixed(2);

  //   const numericPercent = parseFloat(formattedPercent);

  //   return numericPercent > 0 ? `+${formattedPercent}` : formattedPercent;
  // };

  async function initGetChats() {
    if (getHasNextRecentChatPage()) {
      await fetchRecentChats();
    }
  }

  function handleNavigateToChat(
    selectedUserId: any,
    chatUser: any,
    timestamp: any
  ) {
    navigationChats.navigate('Messages', {
      userId: selectedUserId,
      chatUser,
      timestamp
    });
  }

  function handleNavigateToWallet() {
    navigationWallet.navigate('Wallet');
  }

  useEffect(() => {
    initGetChats();
  }, [user?.user_id]);

  return (
    <View className='flex-1 relative my-4 flex-row flex-wrap'>
      {/* <View className='w-1/2 h-[175px] pr-1 pb-2'>
        <View className='bg-dm-primary w-full h-full border border-gray-2 rounded-2xl relative flex-col justify-end p-4 pt-12'>
          <View className='absolute top-4 left-4 flex-row items-center'>
            <Text className='mr-2 font-inter text-xs font-normal text-gray-5'>
              PAYMENT
            </Text>
            <CardIcon />
          </View>
          <ScrollView className='flex-col'>
            <View className='flex-row items-center mb-4'>
              <View className='w-8 h-8 rounded-full bg-gray-50' />
              <View className='ml-2'>
                <Text className='font-inter text-xs font-light text-lm-primary'>
                  Starbucks
                </Text>
                <Text className='font-inter text-sm font-medium text-lm-primary'>
                  - $17.00
                </Text>
              </View>
            </View>
            <View className='flex-row items-center'>
              <View className='w-8 h-8 rounded-full bg-gray-50' />
              <View className='ml-2'>
                <Text className='font-inter text-xs font-light text-lm-primary'>
                  Transfer to card
                </Text>
                <Text className='font-inter text-sm font-medium text-lm-primary'>
                  - $125.00
                </Text>
              </View>
            </View>
          </ScrollView>
        </View>
      </View> */}
      {/* <View className='w-1/2 h-[175px] pl-1 pb-2'>
        <View className='bg-dm-primary w-full h-full border border-gray-2 rounded-2xl relative flex-col justify-end p-4'>
          <View className='flex-row items-center justify-end'>
            <ExchangeIcon />
            <Text className='ml-2 font-inter text-xs font-normal text-gray-5'>
              EXCHANGE
            </Text>
          </View>
          <ScrollView className='flex-col mt-2'>
            {coins?.map(item => (
              <View
                className='flex-row items-center justify-between mb-4'
                key={item.id}>
                <View className='flex-row items-center'>
                  <View className='w-6 h-6 rounded-full border border-lm-primary justify-center items-center'>
                    <Text className='font-inter text-xs font-semibold text-lm-primary'>
                      {item.symbol[0]?.toUpperCase()}
                    </Text>
                  </View>
                  <View className='ml-2'>
                    <Text className='font-inter text-[10px] font-light text-lm-primary'>
                      {item.name}
                    </Text>
                    <Text className='font-inter text-xs font-semibold text-lm-primary'>
                      {item.symbol}
                    </Text>
                  </View>
                </View>
                <View>
                  <Text className='font-inter text-xs font-medium text-lm-primary'>
                    {formatPrice(parseFloat(item?.priceUsd))}
                  </Text>
                  <View className='flex-row items-center text-right justify-end mt-1'>
                    <View
                      className={`${
                        parseFloat(item?.changePercent24Hr) < 0 && 'rotate-180'
                      }`}>
                      <ArrowLineIcon
                        color={
                          parseFloat(item?.changePercent24Hr) > 0
                            ? '#00AB6D'
                            : '#E3423F'
                        }
                        width={10}
                        height={10}
                      />
                    </View>
                    <Text
                      className={`font-inter text-[10px] font-semibold  ${
                        parseFloat(item?.changePercent24Hr) > 0
                          ? 'text-green-1'
                          : 'text-red-5'
                      }`}>
                      {formatChangePercent(item?.changePercent24Hr)}%
                    </Text>
                  </View>
                </View>
              </View>
            ))}
          </ScrollView>
        </View>
      </View> */}
      <View className='w-full h-[175px] pr-1 pb-2'>
        <TouchableOpacity
          className='bg-dm-primary w-full h-full border border-gray-2 rounded-2xl relative flex-col justify-end p-4'
          onPress={handleNavigateToWallet}>
          <View className='flex-row items-center absolute top-4 left-4'>
            <WalletIcon color='#4E455A' width={22} height={22} />
            <Text className='ml-2 font-inter text-xs font-normal text-gray-5'>
              BALANCE
            </Text>
          </View>
          <View>
            <Text className='font-inter text-xs font-light text-lm-primary mt-2'>
              Total balance
            </Text>
            <Text className='font-inter text-base font-semibold text-lm-primary mt-2'>
              {balance} ALEM
            </Text>
            {/* <View className='flex-row items-center mt-2'>
              <ArrowLineIcon color='#00AB6D' width={16} height={16} />
              <Text className='font-inter text-xs font-semibold text text-green-1'>
                -4,21 (0,24%)
              </Text>
            </View> */}
          </View>
        </TouchableOpacity>
      </View>
      <View className='w-full h-[175px] pl-1 pb-2'>
        <View className='bg-dm-primary w-full h-full border border-gray-2 rounded-2xl relative flex-col justify-end p-4'>
          <View className='flex-row items-center justify-start'>
            <MessageIcon color='#4E455A' />
            <Text className='ml-2 font-inter text-xs font-normal text-gray-5'>
              MESSENGER
            </Text>
          </View>
          <ScrollView className='flex-col mt-5'>
            {filteredRecentChatData.map(chat => (
              <TouchableOpacity
                key={chat.msgId}
                className='flex-row items-center mb-2'
                onPress={() =>
                  handleNavigateToChat(
                    chat.fromUserId,
                    chat.fromUserJid,
                    chat.timestamp
                  )
                }>
                <UserAvatar
                  category={'GRAY'}
                  className='w-6 h-6'
                  source={{ uri: chat?.profileDetails?.image }}
                />
                <View className='ml-2'>
                  <Text className='font-inter text-sm font-medium text-lm-primary'>
                    {chat?.metadata?.nickNames.split('-').pop()}
                  </Text>
                  <Text className='font-inter text-sm font-medium text-gray-5'>
                    {chat?.msgBody?.message.startsWith('stck/')
                      ? 'Sent sticker'
                      : chat?.msgBody?.message.startsWith('post-share-link')
                      ? 'Link to post'
                      : chat?.msgBody?.message}
                  </Text>
                </View>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      </View>
      <TouchableOpacity
        className='absolute w-[70px] h-[70px] top-[135px] left-[50%] bg-black-7 rounded-3xl justify-center items-center'
        style={{ transform: [{ translateX: -35 }] }}
        onPress={handleOpenSheet}>
        <QRCodeStyled
          data={referralLink}
          style={{ backgroundColor: 'transparent' }}
          padding={12}
          pieceSize={1.4}
          color='#474969'
        />
      </TouchableOpacity>
      <ProfileQr sheetRef={sheetRef} />
    </View>
  );
}

export default memo(HomeWidgets);
