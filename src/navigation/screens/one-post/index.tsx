import { useNavigation, useRoute } from '@react-navigation/native';
import LoadingModal from 'components/modals/loading';
import ProfilePosts from 'components/profile-posts';
import ScreenHeader from 'components/screen-header';
import { Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import useGetChatPost from 'services/posts/get-chat-post';

function ViewPostScreen() {
  const navigation = useNavigation();
  const route = useRoute();
  //@ts-ignore
  const { postId } = route.params;
  const { data, isLoading, refetch } = useGetChatPost(postId);

  return (
    <SafeAreaView className='flex-1' edges={['bottom']}>
      <ScreenHeader
        title='View post'
        customHandle={() => navigation.goBack()}
      />
      {isLoading && <LoadingModal />}
      {data && (
        <View className='mx-4'>
          <ProfilePosts
            item={data?.data.post as any}
            refetch={refetch}
            isFeed
          />
        </View>
      )}
    </SafeAreaView>
  );
}

export default ViewPostScreen;
