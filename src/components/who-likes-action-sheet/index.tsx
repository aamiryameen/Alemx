import { useCallback, useState } from 'react';
import {
  Dimensions,
  ScrollView,
  Text,
  TouchableOpacity,
  View
} from 'react-native';
import { BottomSheetModal } from '@gorhom/bottom-sheet';
import { useNavigation } from '@react-navigation/native';

import ActionSheet from 'components/bottom-sheets/action-sheet';
import SearchBar from 'components/ui/search-bar';
import UserAvatar from 'components/avatar/user';

import useUser from 'store/user';

interface WhoLikesActionSheetProps {
  sheetRef: React.RefObject<BottomSheetModal> | null;
}

const screenHeight = Dimensions.get('window').height;
const sheetHeight = screenHeight * 0.85;

function WhoLikesActionSheet({ sheetRef }: WhoLikesActionSheetProps) {
  const [searchText, setSearchText] = useState('');
  const user = useUser(state => state.user);
  const navigation = useNavigation();

  const handleSearchValueChange = useCallback((newValue: string) => {
    setSearchText(newValue);
  }, []);

  const handleSheetDismiss = useCallback(() => {
    if (sheetRef?.current) {
      sheetRef.current.dismiss();
    }
  }, []);

  function handleRedirectToProfileUser(user_id: string) {
    handleSheetDismiss();

    if (user?.user_id === user_id) {
      navigation.navigate('MyProfile', {
        screen: 'Profile',
        params: { sentContactEmail: false }
      });
    } else {
      navigation.navigate('PublicProfile', {
        screen: 'Profile',
        params: {
          id: user_id
        }
      });
    }
  }

  const tempData = [
    {
      id: '51a2b9ddcc85466486935d7d8a8a3438',
      nickname: 'user_test',
      username: 'Test User',
      profile_photo: null,
      wallpaper: null,
      category: 'GRAY'
    },
    {
      id: 'e6ff52a9dc9e4c7698fe9a1c22b6460a',
      nickname: 'User1',
      username: 'Test User',
      profile_photo: null,
      wallpaper: null,
      category: 'GRAY'
    },
    {
      id: '2b88a1bd5de445ac847f1aaa7d953dcf',
      nickname: 'Jesse',
      username: 'ovaughn',
      profile_photo: 'https://picsum.photos/20/60',
      wallpaper: 'https://dummyimage.com/376x55',
      category: 'GRAY'
    },
    {
      id: 'a4ec5e0a9a554425a38c8ef7f042c635',
      nickname: 'Denise',
      username: 'sarah62',
      profile_photo: 'https://placekitten.com/321/39',
      wallpaper: 'https://picsum.photos/233/827',
      category: 'GRAY'
    },
    {
      id: '9ca740d43f5645d3b17a7de20ff9a061',
      nickname: 'Sean',
      username: 'richard60',
      profile_photo: 'https://picsum.photos/63/698',
      wallpaper: 'https://dummyimage.com/309x404',
      category: 'GRAY'
    },
    {
      id: '03555507c0a64016b6e18d07e43458aa',
      nickname: 'Joseph',
      username: 'marshallautumn',
      profile_photo: 'https://placekitten.com/174/39',
      wallpaper: 'https://picsum.photos/1014/318',
      category: 'GRAY'
    },
    {
      id: '1d0087e360e441f3982b7a376d5caf73',
      nickname: 'Sean',
      username: 'williamstiffany',
      profile_photo: 'https://placekitten.com/469/706',
      wallpaper: 'https://picsum.photos/739/178',
      category: 'GRAY'
    },
    {
      id: 'b01356ec620a4400934ec00330ad6291',
      nickname: 'Joseph',
      username: 'kathryn02',
      profile_photo: 'https://placekitten.com/420/248',
      wallpaper: 'https://dummyimage.com/445x11',
      category: 'GRAY'
    },
    {
      id: '3bb9e5f4bbed4442bde30169c4ed26f8',
      nickname: 'Russell',
      username: 'walkerjulia',
      profile_photo: 'https://picsum.photos/877/388',
      wallpaper: 'https://placekitten.com/419/884',
      category: 'GRAY'
    }
  ];

  return (
    <ActionSheet ref={sheetRef} height={sheetHeight} isLine>
      <View className='mt-5'>
        <SearchBar
          value={searchText}
          handleValueChange={handleSearchValueChange}
        />
        <ScrollView className='mt-3 h-full'>
          {tempData.map((item, index: number) => (
            <TouchableOpacity
              key={index}
              className={`flex-row items-center py-2 ${
                index !== tempData.length - 1 && 'border-b border-blue-2'
              }`}
              onPress={() => handleRedirectToProfileUser(item.id)}>
              <UserAvatar
                category={'GRAY'}
                className='w-10 h-10'
                source={{ uri: item.profile_photo as string }}
              />
              <Text className='ml-3 font-inter text-sm font-light text-gray-17'>
                {item.nickname}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>
    </ActionSheet>
  );
}
export default WhoLikesActionSheet;
