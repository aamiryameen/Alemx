import React from 'react';

import { FlatList } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { CompositeScreenProps } from '@react-navigation/native';

import { MyProfileStackScreenProps } from 'types/navigation';

import ScreenHeader from 'components/screen-header';
import LoadingModal from 'components/modals/loading';
import ProfilePosts from 'components/profile-posts';
import TextSecondary from 'components/typography/text-secondary';

import usePinSectionPosts from 'services/posts/get-pin-section';
import { unPinPost } from 'services/posts/unpin-post';

import { showSuccessToast } from 'lib/utils/toast';

type ScreenProps = CompositeScreenProps<
  MyProfileStackScreenProps<'PinSection'>,
  MyProfileStackScreenProps<'MyFollowers'>
>;

function PinSectionScreen({ navigation, route }: ScreenProps) {
  const sectionId = route?.params?.sectionId;

  const {
    data,
    isLoading,
    error,
    refetch: refetchPinSection
  } = usePinSectionPosts(sectionId);

  async function handleUnPinPost(postId: number, section_id: number) {
    try {
      await unPinPost(postId, section_id);
      await refetchPinSection();
      showSuccessToast('The post has been successfully unpin');
    } catch (e) {
      console.error('Error unpin post: ' + JSON.stringify(e, null, 2));
    }
  }

  return (
    <SafeAreaView className='flex-1' edges={['bottom']}>
      <ScreenHeader
        title='Pin section'
        customHandle={() => navigation.goBack()}
      />
      {isLoading && <LoadingModal />}
      {data && data?.data?.posts?.length > 0 ? (
        <FlatList
          data={data?.data?.posts?.map(item => item.post)}
          keyExtractor={(item, index) => item.id.toString()}
          renderItem={({ item }) => (
            <ProfilePosts
              item={item}
              refetch={() => {}}
              isPin
              handleUnPinPost={handleUnPinPost}
              sectionId={parseFloat(sectionId)}
            />
          )}
          contentContainerStyle={{ paddingHorizontal: 16 }}
          showsVerticalScrollIndicator={false}
        />
      ) : (
        <TextSecondary className='text-center mt-5'>
          No results found
        </TextSecondary>
      )}
    </SafeAreaView>
  );
}

export default PinSectionScreen;
