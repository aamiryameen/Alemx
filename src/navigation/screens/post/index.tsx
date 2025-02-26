import { ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useNavigation, useRoute } from '@react-navigation/native';

import LoadingModal from 'components/modals/loading';
import ProfilePosts from 'components/profile-posts';
import ScreenHeader from 'components/screen-header';

import useGetViewPost from 'services/posts/get-view-post';

import type { PostData } from 'types/services/posts';
import type { RootStackScreenProps } from 'types/navigation';

function PostScreen({ route }: RootStackScreenProps<'Post'>) {
  const navigation = useNavigation();
  const { postId } = route.params;
  const { data, isLoading, refetch } = useGetViewPost(parseFloat(postId));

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
            item={data?.data.post as PostData}
            refetch={refetch}
            isFeed
          />
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

export default PostScreen;
