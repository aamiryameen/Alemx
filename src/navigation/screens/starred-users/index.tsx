import { useNavigation } from '@react-navigation/native';
import UserAvatar from 'components/avatar/user';
import ScreenHeader from 'components/screen-header';
import { ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import StarIcon from 'assets/svgs/star.svg';
import IconButton from 'components/icon-button';

function StarredUsersScreen() {
  const navigation = useNavigation();

  const tempUsers = [
    {
      id: '1',
      username: 'Annette Black 1',
      email: 'ckctm12@gmail.com',
      user_photo:
        'https://cdn.britannica.com/95/94195-050-FCBF777E/Golden-Gate-Bridge-San-Francisco.jpg',
      is_online: false
    },
    {
      id: '2',
      username: 'Annette Black 2',
      email: 'ckctm12@gmail.com',
      user_photo:
        'https://cdn.britannica.com/95/94195-050-FCBF777E/Golden-Gate-Bridge-San-Francisco.jpg',
      is_online: true
    },
    {
      id: '3',
      username: 'Annette Black 3',
      email: 'ckctm12@gmail.com',
      user_photo:
        'https://cdn.britannica.com/95/94195-050-FCBF777E/Golden-Gate-Bridge-San-Francisco.jpg',
      is_online: false
    }
  ];

  return (
    <SafeAreaView
      className='flex-1'
      edges={['bottom', 'left', 'right']}
      style={{ paddingBottom: 130 }}>
      <ScreenHeader
        title='Starred Users'
        customHandle={() => navigation.goBack()}
        rightElement={
          <View className='flex-row items-center'>
            <Text className='font-inter text-sm font-normal text-gray-19 mr-2'>
              Spent Stars
            </Text>
            <Text className='font-inter text-sm font-normal text-lm-primary'>
              5 of 5
            </Text>
          </View>
        }
      />
      <ScrollView className='border-t border-gray-3 mx-4'>
        {tempUsers.map(item => (
          <View
            className='py-3 px-4 flex-row items-center justify-between border-b border-gray-3'
            key={item.id}>
            <View className='flex-row items-center'>
              <View className='relative w-[40px] h-[40px] mr-2'>
                <UserAvatar
                  category={'GRAY'}
                  className='w-10 h-10'
                  source={{ uri: item?.user_photo as string }}
                />
                <View
                  className={`w-[10px] h-[10px] absolute bottom-0 right-0 min-w-[10px] min-h-[10px] rounded-full ${
                    item?.is_online ? 'bg-green-1' : 'bg-gray-4'
                  }`}
                />
              </View>
              <View>
                <Text className='font-inter text-sm font-light text-lm-primary'>
                  {item.username}
                </Text>
                <Text className='font-inter text-xs font-normal text-gray-3'>
                  {item.email}
                </Text>
              </View>
            </View>
            <IconButton>
              <StarIcon color='#FFC700' width={20} height={20} />
            </IconButton>
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

export default StarredUsersScreen;
