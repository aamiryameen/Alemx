import { useNavigation, useRoute } from '@react-navigation/native';
import LoadingModal from 'components/modals/loading';
import ProfilePosts from 'components/profile-posts';
import ScreenHeader from 'components/screen-header';
import { ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import useGetViewPost from 'services/posts/get-view-post';

function PostScreen() {
  const navigation = useNavigation();
  const route = useRoute();
  //@ts-ignore
  const { postId } = route.params;
  const { data, isLoading, refetch } = useGetViewPost(postId);

  return (
    <SafeAreaView className='flex-1' edges={['bottom']}>
      <ScreenHeader
        title='View post'
        customHandle={() => navigation.goBack()}
      />
      {isLoading && <LoadingModal />}
      {data && (
        <ScrollView className='mx-4' showsVerticalScrollIndicator={false}>
          <ProfilePosts
            item={data?.data.post as any}
            refetch={refetch}
            isFeed
          />
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

export default PostScreen;
