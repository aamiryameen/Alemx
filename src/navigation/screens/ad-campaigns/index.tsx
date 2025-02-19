import { useCallback, useRef, useState } from 'react';

import { ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import FastImage from 'react-native-fast-image';

import { useNavigation } from '@react-navigation/native';
import { BottomSheetModal } from '@gorhom/bottom-sheet';

import ScreenHeader from 'components/screen-header';
import IconButton from 'components/icon-button';
import PopupButtons, { type PopupButtonsData } from 'components/popup-buttons';
import ActionSheet from 'components/bottom-sheets/action-sheet';

import type { RootStackScreenProps } from 'types/navigation';

import PlusIcon from 'assets/svgs/plus-tiny.svg';
import PlusBtnIcon from 'assets/svgs/btnPlus.svg';
import PostChatIcon from 'assets/svgs/postChat.svg';
import MoreInfoIcon from 'assets/svgs/more-info.svg';
import MoreInfoFullIcon from 'assets/svgs/more-info-full.svg';

const tabs = ['In review', 'Active', 'Completed'] as const;

function AdCampaignsScreen() {
  const [selectedTab, setSelectedTab] = useState<(typeof tabs)[number]>(
    tabs[0]
  );
  const [isVisibleMenu, setIsVisibleMenu] = useState(false);
  const navigation =
    useNavigation<RootStackScreenProps<'BottomTabs'>['navigation']>();
  const [actionSheetItem, setActionSheetItem] = useState<any | any>(null);
  const sheetRef = useRef<BottomSheetModal>(null);

  const menuBtns: PopupButtonsData[] = [
    {
      icon: (
        <View className='mb-[1px]'>
          <PlusBtnIcon width={22} height={22} color='#717171' />
        </View>
      ),
      text: 'Create new ad',
      handleClick: () => {
        navigation.navigate('AddAdv' as any, {
          screen: 'AddAdvScreen'
        });
        setIsVisibleMenu(false);
      }
    },
    {
      icon: (
        <View className='mb-[1px]'>
          <PostChatIcon width={22} height={22} color='#717171' />
        </View>
      ),
      text: 'Create new ad',
      handleClick: () => {}
    }
  ];

  const activeData = [
    {
      title: 'Campaign 1',
      date: '01.01.24',
      price: '$ 1,500',
      img: 'https://t3.ftcdn.net/jpg/02/64/88/04/360_F_264880447_47EBgqWIUP1qlfyOSo1Gi79eWR9YzQBu.jpg'
    },
    {
      title: 'Campaign 2',
      date: '01.01.24',
      price: '$ 1,500',
      img: 'https://t3.ftcdn.net/jpg/02/64/88/04/360_F_264880447_47EBgqWIUP1qlfyOSo1Gi79eWR9YzQBu.jpg'
    },
    {
      title: 'Campaign 3',
      date: '01.01.24',
      price: '$ 1,500',
      img: 'https://t3.ftcdn.net/jpg/02/64/88/04/360_F_264880447_47EBgqWIUP1qlfyOSo1Gi79eWR9YzQBu.jpg'
    }
  ];

  const inReviewData = [
    {
      id: 1,
      title: 'Campaign 1',
      date: '01.01.24',
      price: '$ 1,500',
      img: 'https://t3.ftcdn.net/jpg/02/64/88/04/360_F_264880447_47EBgqWIUP1qlfyOSo1Gi79eWR9YzQBu.jpg',
      status: 'Pending'
    },
    {
      id: 2,
      title: 'Campaign 2',
      date: '01.01.24',
      price: '$ 1,500',
      img: 'https://t3.ftcdn.net/jpg/02/64/88/04/360_F_264880447_47EBgqWIUP1qlfyOSo1Gi79eWR9YzQBu.jpg',
      status: 'Rejected'
    },
    {
      id: 3,
      title: 'Campaign 3',
      date: '01.01.24',
      price: '$ 1,500',
      img: 'https://t3.ftcdn.net/jpg/02/64/88/04/360_F_264880447_47EBgqWIUP1qlfyOSo1Gi79eWR9YzQBu.jpg',
      status: 'Need edit'
    }
  ];

  const completedData = [
    {
      id: 1,
      title: 'Campaign 1',
      date: '01.01.24',
      price: '$ 1,500',
      img: 'https://t3.ftcdn.net/jpg/02/64/88/04/360_F_264880447_47EBgqWIUP1qlfyOSo1Gi79eWR9YzQBu.jpg'
    },
    {
      id: 2,
      title: 'Campaign 2',
      date: '01.01.24',
      price: '$ 1,500',
      img: 'https://t3.ftcdn.net/jpg/02/64/88/04/360_F_264880447_47EBgqWIUP1qlfyOSo1Gi79eWR9YzQBu.jpg'
    },
    {
      id: 3,
      title: 'Campaign 3',
      date: '01.01.24',
      price: '$ 1,500',
      img: 'https://t3.ftcdn.net/jpg/02/64/88/04/360_F_264880447_47EBgqWIUP1qlfyOSo1Gi79eWR9YzQBu.jpg'
    }
  ];

  const handleOpenSheet = useCallback((item: any) => {
    setActionSheetItem(item);

    sheetRef.current?.present();
  }, []);

  return (
    <SafeAreaView className='flex-1' edges={['bottom', 'left', 'right']}>
      <ScreenHeader title='Ad campaigns' />
      <TouchableOpacity
        activeOpacity={1}
        onPress={() => setIsVisibleMenu(false)}
        className='flex-1'>
        <View className='flex-row items-center justify-between my-3 px-5'>
          {tabs.map((item, index) => (
            <TouchableOpacity
              className={`flex-1 justify-center items-center border-b h-8 ${
                selectedTab === item ? 'border-red-1' : 'border-transparent'
              }`}
              onPress={() =>
                setSelectedTab(item as 'In review' | 'Active' | 'Completed')
              }>
              <Text
                className={`text-xs font-normal ${
                  selectedTab === item ? 'opacity-100' : 'opacity-30'
                } text-white`}>
                {item}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
        <ScrollView className='flex-1'>
          {selectedTab === 'In review' && (
            <View
              className='mx-4 mt-5'
              style={{
                gap: 8
              }}>
              {inReviewData.map((item, index) => (
                <TouchableOpacity
                  key={index}
                  className='py-3 px-4 bg-dm-primary border border-gray-2 rounded-lg flex-row items-center justify-between'
                  onPress={() =>
                    navigation.navigate('PreviewCompany' as any, {
                      screen: 'PreviewCompanyScreen'
                    })
                  }>
                  <View className='flex-row items-center'>
                    <FastImage
                      className='w-10 h-10 rounded'
                      source={{
                        uri: item.img,
                        priority: FastImage.priority.normal
                      }}
                      resizeMode={FastImage.resizeMode.cover}
                    />
                    <View className='ml-2'>
                      <Text className='font-inter font-light text-[16px] text-lm-primary'>
                        {item.title}
                      </Text>
                      <View className='flex-row items-center mt-2'>
                        <View
                          className={`rounded px-1 py-[2px] w-auto mr-3 ${
                            item.status === 'Pending'
                              ? 'bg-yellow-2'
                              : item.status === 'Need edit'
                              ? 'bg-blue-11'
                              : 'bg-red-6'
                          }`}>
                          <Text
                            className={` font-inter font-light text-[14px] text-lm-primary`}>
                            {item.status}
                          </Text>
                        </View>
                        <Text className='font-inter font-light text-[14px] text-gray-3'>
                          {item.date}
                        </Text>
                      </View>
                    </View>
                  </View>
                  <View className='flex-row items-center'>
                    <Text className='font-inter font-light text-[16px] text-lm-primary mr-4'>
                      {item.price}
                    </Text>
                    <IconButton onPress={() => handleOpenSheet(item)}>
                      {item?.id === actionSheetItem?.id ? (
                        <MoreInfoFullIcon />
                      ) : (
                        <MoreInfoIcon />
                      )}
                    </IconButton>
                  </View>
                </TouchableOpacity>
              ))}
            </View>
          )}
          {selectedTab === 'Active' && (
            <View
              className='mx-4 mt-5'
              style={{
                gap: 8
              }}>
              {activeData.map((item, index) => (
                <TouchableOpacity
                  key={index}
                  className='py-3 px-4 bg-dm-primary border border-gray-2 rounded-lg flex-row items-center justify-between'
                  onPress={() =>
                    navigation.navigate('PreviewCompany' as any, {
                      screen: 'PreviewCompanyScreen'
                    })
                  }>
                  <View className='flex-row items-center'>
                    <FastImage
                      className='w-10 h-10 rounded'
                      source={{
                        uri: item.img,
                        priority: FastImage.priority.normal
                      }}
                      resizeMode={FastImage.resizeMode.cover}
                    />
                    <View className='ml-2'>
                      <Text className='font-inter font-light text-[16px] text-lm-primary'>
                        {item.title}
                      </Text>
                      <Text className='font-inter font-light text-[14px] text-gray-3 mt-1'>
                        {item.date}
                      </Text>
                    </View>
                  </View>
                  <Text className='font-inter font-light text-[16px] text-lm-primary'>
                    {item.price}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          )}
          {selectedTab === 'Completed' && (
            <View
              className='mx-4 mt-5'
              style={{
                gap: 8
              }}>
              {completedData.map((item, index) => (
                <TouchableOpacity
                  key={index}
                  className='py-3 px-4 bg-dm-primary border border-gray-2 rounded-lg'
                  onPress={() =>
                    navigation.navigate('PreviewCompany' as any, {
                      screen: 'PreviewCompanyScreen'
                    })
                  }>
                  <View className='flex-row items-center justify-between border-b border-blue-2 pb-3'>
                    <View className='flex-row items-center'>
                      <FastImage
                        className='w-10 h-10 rounded'
                        source={{
                          uri: item.img,
                          priority: FastImage.priority.normal
                        }}
                        resizeMode={FastImage.resizeMode.cover}
                      />
                      <View className='ml-2'>
                        <Text className='font-inter font-light text-[16px] text-lm-primary'>
                          {item.title}
                        </Text>
                        <Text className='font-inter font-light text-[14px] text-gray-3 mt-1'>
                          {item.date}
                        </Text>
                      </View>
                    </View>
                    <Text className='font-inter font-light text-[16px] text-lm-primary'>
                      {item.price}
                    </Text>
                  </View>
                  <View className='flex-row items-center justify-end mt-2'>
                    <TouchableOpacity className='rounded-lg justify-center items-center h-[28px] border border-red-1 px-[10px]'>
                      <Text className='font-inter font-medium text-[12px] text-gray-1'>
                        Run again
                      </Text>
                    </TouchableOpacity>
                    <TouchableOpacity className='rounded-lg justify-center items-center h-[28px] border border-red-1 px-[10px] ml-2'>
                      <Text className='font-inter font-medium text-[12px] text-gray-1'>
                        Refund
                      </Text>
                    </TouchableOpacity>
                  </View>
                </TouchableOpacity>
              ))}
            </View>
          )}
        </ScrollView>
        <View className='relative bg-red'>
          <IconButton
            className='bg-red p-4 rounded-full w-16 h-16 justify-center items-center absolute bottom-6 right-6'
            onPress={() => setIsVisibleMenu(!isVisibleMenu)}>
            <PlusIcon />
          </IconButton>
          <PopupButtons
            isOpen={isVisibleMenu}
            st={`bottom-[110px] right-[27px] w-[170px] h-auto z-100`}
            data={menuBtns}
            styles={{ rowGap: 8 }}
          />
        </View>
      </TouchableOpacity>
      <ActionSheet height={296} ref={sheetRef} isLine>
        <Text className='font-inter font-normal text-[20px] text-lm-primary text-center mt-6'>
          {actionSheetItem?.title}
        </Text>
        <View className='justify-center flex-row mt-2'>
          <View
            className={`rounded px-1 py-[2px] mr-3  ${
              actionSheetItem?.status === 'Pending'
                ? 'bg-yellow-2'
                : actionSheetItem?.status === 'Need edit'
                ? 'bg-blue-11'
                : 'bg-red-6'
            }`}>
            <Text
              className={` font-inter font-light text-[14px] text-lm-primary`}>
              {actionSheetItem?.status}
            </Text>
          </View>
        </View>
        {actionSheetItem?.status === 'Pending' && (
          <Text className='font-inter font-light text-[16px] text-gray-14 mt-6 text-center mx-[33px]'>
            Your ad campaign is pending approval
          </Text>
        )}
        {actionSheetItem?.status === 'Need edit' && (
          <View>
            <Text className='font-inter font-light text-[16px] text-gray-14 mt-6 text-center mx-[33px]'>
              Your ad campaign needs editing
            </Text>
            <View className='flex-row items-center mt-[69px]'>
              <TouchableOpacity className='rounded-lg justify-center items-center h-[49px] border border-red-1 flex-1'>
                <Text className='font-inter text-sm font-semibold text-lm-primary'>
                  OK
                </Text>
              </TouchableOpacity>
              <TouchableOpacity className='rounded-lg justify-center items-center h-[49px] border border-red-1 flex-1 ml-2'>
                <Text className='font-inter text-sm font-semibold text-lm-primary'>
                  EDIT
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
        {actionSheetItem?.status === 'Rejected' && (
          <View className='mx-[33px]'>
            <Text className='font-inter font-light text-[16px] text-gray-14 mt-6 text-center '>
              Your ad campaign was rejected due to break our advertisement
              rules.
            </Text>
            <Text className='font-inter font-light text-[16px] text-gray-14 mt-6 text-center'>
              If you have any questions please contact support.
            </Text>
          </View>
        )}
      </ActionSheet>
    </SafeAreaView>
  );
}

export default AdCampaignsScreen;
