import React, { useCallback, useRef, useState } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CompositeScreenProps, useRoute } from '@react-navigation/native';
import {
  MyProfileStackScreenProps,
  RootStackScreenProps,
} from 'types/navigation';
import ScreenHeader from 'components/screen-header';
import { FlatList, Text, View } from 'react-native';
import usePinSectionPosts from 'services/posts/get-pin-section';
import LoadingModal from 'components/modals/loading';
import ProfilePosts from 'components/profile-posts';
import TextSecondary from 'components/typography/text-secondary';
import { unPinPost } from 'services/posts/unpin-post';
import { refresh } from '@react-native-community/netinfo';
import { showSuccessToast } from 'lib/utils/toast';

type ScreenProps = CompositeScreenProps<
  RootStackScreenProps<'MyProfile'>,
  MyProfileStackScreenProps<'MyFollowers'>
>;

function PinSectionScreen({ navigation }: ScreenProps) {
  const route = useRoute();
  //@ts-ignore
  const { sectionId } = route.params;

  const {
    data,
    isLoading,
    error,
    refetch: refetchPinSection,
  } = usePinSectionPosts(sectionId);
  const [activeMenuId, setActiveMenuId] = useState<number | null>(null);

  const handleUnPinPost = async (postId: number, section_id: number) => {
    try {
      await unPinPost(postId, section_id);
      await refresh();
      await refetchPinSection();
      showSuccessToast('The post has been successfully unpin');
    } catch (e) {
      console.error('Error unpin post: ' + JSON.stringify(e, null, 2));
    }
  };

  return (
    <SafeAreaView className="flex-1" edges={['bottom']}>
      <ScreenHeader
        title="Pin section"
        customHandle={() => navigation.goBack()}
      />
      {isLoading && <LoadingModal />}
      {/* @ts-ignore */}
      {data?.data?.posts?.length > 0 ? (
        <FlatList
          //@ts-ignore
          data={data?.data?.posts?.map(item => item.post)}
          keyExtractor={(item, index) => item.id.toString()}
          renderItem={({ item }) => (
            <ProfilePosts
              item={item}
              activeMenuId={activeMenuId}
              setActiveMenuId={setActiveMenuId}
              refetch={() => {}}
              //@ts-ignore
              navigation={navigation}
              isPin
              handleUnPinPost={handleUnPinPost}
              sectionId={sectionId}
            />
          )}
          contentContainerStyle={{ paddingHorizontal: 16 }}
          showsVerticalScrollIndicator={false}
        />
      ) : (
        <TextSecondary className="text-center mt-5">
          No results found
        </TextSecondary>
      )}
    </SafeAreaView>
  );
}

export default PinSectionScreen;
