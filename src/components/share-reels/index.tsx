import { useMemo, useState } from 'react';
import {
  Dimensions,
  ScrollView,
  Text,
  TouchableOpacity,
  View
} from 'react-native';

import { BottomSheetModal, BottomSheetScrollView } from '@gorhom/bottom-sheet';
import { FlashList } from '@shopify/flash-list';
import Clipboard from '@react-native-clipboard/clipboard';
import Share from 'react-native-share';

import ActionSheet from 'components/bottom-sheets/action-sheet';
import SearchReels from 'components/search-reels';
import SearchMessageReels from 'components/search-message-reels';
import UserAvatar from 'components/avatar/user';

import useSearchUsers from 'services/user/use-search-users';
import useSavedSearchResults from 'services/user/use-saved-search';
import { SAVED_SEARCH_USERS_LIMIT } from 'lib/constants/pagination';
import { IS_IOS } from 'lib/constants/platform';

import PersonIcon from 'assets/svgs/person.svg';
import AddCircleIcon from 'assets/svgs/add-circle.svg';
import ClipIcon from 'assets/svgs/clip-reels.svg';
import DownloadIcon from 'assets/svgs/download.svg';
import ShareIcon from 'assets/svgs/share.svg';
import SuccessIcon from 'assets/svgs/success-reels.svg';

const screenHeight = Dimensions.get('window').height;
const sheetHeight = screenHeight * 0.85;

interface ShareReelsProps {
  sheetRef: React.RefObject<BottomSheetModal> | null;
  isOpen: boolean;
}

function ShareReels({ sheetRef, isOpen }: ShareReelsProps) {
  const [searchValue, setSearchValue] = useState('');
  const { data: searchedUsersData, isLoading: usersLoading } =
    useSearchUsers(searchValue);
  const { data: savedUsersData, isLoading: savedUsersLoading } =
    useSavedSearchResults();
  const [isCopy, setIsCopy] = useState(false);
  const links = [
    {
      icon: <AddCircleIcon />,
      title: 'Add to story',
      onPress: () => {}
    },
    {
      icon: isCopy ? <SuccessIcon /> : <ClipIcon />,
      title: 'Copy link',
      onPress: () => handleCopy()
    },
    {
      icon: <DownloadIcon color='white' width={30} height={30} />,
      title: 'Download',
      onPress: () => {}
    },
    {
      icon: <ShareIcon />,
      title: 'Share',
      onPress: () => shareMoreLink()
    }
  ];
  const users = useMemo(() => {
    if (!isOpen) {
      return [];
    }
    if (!!searchValue) {
      return searchedUsersData?.pages?.map(i => i.data.users).flat();
    } else {
      return savedUsersData?.data.users.slice(0, SAVED_SEARCH_USERS_LIMIT);
    }
  }, [searchedUsersData, searchValue, isOpen]);
  const [activeUsers, setActiveUsers] = useState<string[]>([]);
  const [message, setMessage] = useState('');

  function handleSearch(value: string) {
    setSearchValue(value);
  }
  function handleSendMessage(value: string) {
    setMessage(value);
  }

  function renderButton() {
    return links.map((item, index) => (
      <View className='flex-col items-center mx-2'>
        <TouchableOpacity
          className='p-[18px] rounded-full bg-gray-2 max-w-[60px] max-h-[60px] w-[60px] h-[60px] items-center justify-center'
          onPress={item.onPress}>
          {item.icon}
        </TouchableOpacity>
        <Text className='font-sans font-medium text-sm text-lm-primary mt-2'>
          {item.title}
        </Text>
      </View>
    ));
  }

  function toggleActiveUser(id: string) {
    setActiveUsers(prev => {
      if (prev.includes(id)) {
        return prev.filter(userId => userId !== id);
      } else {
        return [...prev, id];
      }
    });
  }

  function handleCopy() {
    Clipboard.setString('123');
    setIsCopy(true);
  }

  async function shareMoreLink() {
    try {
      const shareOptions = {
        title: 'Share profile',
        url: '123'
      };

      await Share.open(shareOptions);
    } catch (error) {
      console.log('Error sharing:', error);
    }
  }

  return (
    <ActionSheet
      height={sheetHeight}
      ref={sheetRef}
      btnClose
      title='Share'
      bg='rgba(21, 22, 35, 1)'>
      <View className='w-full mt-[18px] flex-col justify-between flex-1'>
        <View className='flex-1'>
          <SearchReels value={searchValue} handleChange={handleSearch} />
          <View className='flex-1 mt-4'>
            <FlashList
              data={users}
              estimatedItemSize={200}
              keyExtractor={item => item.id.toString()}
              ListHeaderComponent={
                <View>
                  {users && users.length === 0 && (
                    <View className='flex-col justify-center items-center mt-[42px] px-[40px]'>
                      <PersonIcon />
                      <Text className='font-sans font-normal text-sm text-gray-20 mt-3'>
                        No contacts yet
                      </Text>
                      <Text className='font-sans font-normal text-sm text-gray-20 text-center mt-3'>
                        Your contacts will appear here. Find and add new people
                        to stay in touch!
                      </Text>
                    </View>
                  )}
                </View>
              }
              showsVerticalScrollIndicator={false}
              extraData={activeUsers}
              renderItem={({ item }) => (
                <TouchableOpacity
                  className='flex-row items-center justify-between my-[9px]'
                  onPress={() => toggleActiveUser(item.id.toString())}>
                  <View className='flex-row items-center'>
                    <UserAvatar
                      category={'GRAY'}
                      className='w-10 h-10'
                      source={{ uri: item?.profile_photo as string }}
                    />
                    <Text className='font-sans font-normal text-base text-lm-primary ml-4'>
                      {item?.nickname}
                    </Text>
                  </View>
                  <View
                    className={`w-[26px] h-[26px] rounded-full p-[6px] border ${
                      activeUsers.includes(item.id.toString())
                        ? 'border-red-8'
                        : 'border-gray-21'
                    }`}>
                    {activeUsers.includes(item.id.toString()) && (
                      <View className='w-full h-full bg-red-8 rounded-full' />
                    )}
                  </View>
                </TouchableOpacity>
              )}
              onEndReachedThreshold={0.5}
            />
          </View>
        </View>
        {activeUsers.length !== 0 ? (
          <View className='mx-[-20px] px-4 mb-2 border-t border-gray-2 pt-4'>
            <SearchMessageReels
              value={message}
              handleChange={handleSendMessage}
            />
            <TouchableOpacity className='bg-red-8 rounded-2xl justify-center items-center h-[42px] mt-3'>
              <Text className='font-inter text-sm font-semibold text-lm-primary'>
                Send
              </Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View className='mx-[-20px] px-2 mb-2 border-t border-gray-2 pt-4 flex-1 max-h-[80px]'>
            {IS_IOS ? (
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                {renderButton()}
              </ScrollView>
            ) : (
              <BottomSheetScrollView
                horizontal={true}
                showsHorizontalScrollIndicator={false}>
                {renderButton()}
              </BottomSheetScrollView>
            )}
          </View>
        )}
      </View>
    </ActionSheet>
  );
}

export default ShareReels;
