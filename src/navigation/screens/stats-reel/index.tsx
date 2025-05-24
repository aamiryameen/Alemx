import ScreenHeader from 'components/screen-header';
import { ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { RootStackScreenProps } from 'types/navigation';
import ReelStatIcon from 'assets/svgs/reel-stat.svg';
import IconButton from 'components/icon-button';
import { useEffect, useRef, useState } from 'react';
import LoadingModal from 'components/modals/loading';
import Video from 'react-native-video';
import FastImage from 'react-native-fast-image';
import { getStatReel } from 'services/reels/get-stat-reel';
import { formatDateForStatReel } from 'lib/utils/date';
import EyeIcon from 'assets/svgs/eye-reels.svg';
import HeartReelIcon from 'assets/svgs/heart-reels.svg';
import CommentIcon from 'assets/svgs/chats-reels.svg';
import ShareIcon from 'assets/svgs/share-reels.svg';
import { Shadow } from 'react-native-shadow-2';

function StatsReelScreen({
  navigation,
  route
}: RootStackScreenProps<'StatsReel'>) {
  const url = route.params?.url;
  const reelId = route.params?.reelId;
  const created = route.params?.created;
  const isVideo =
    url.endsWith('.mp4') || url.endsWith('.mov') || url.endsWith('.avi');
  const videoPlayerRef = useRef<any>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [statReel, setStatReel] = useState<{
    views: number;
    likes: number;
    comments: number;
    shares: number;
  } | null>(null);
  const [filterType, setFilterType] = useState<
    'THIS_YEAR' | 'THIS_MONTH' | 'THIS_WEEK'
  >('THIS_YEAR');

  function renderReelContent() {
    if (!url) return null;

    return (
      <Shadow distance={80} startColor='rgba(255,255,255,0.05)' offset={[0, 0]}>
        <View className='rounded-3xl border border-gray-2 relative overflow-hidden'>
          {isVideo ? (
            <Video
              ref={videoPlayerRef}
              source={{ uri: url }}
              resizeMode='cover'
              repeat={false}
              style={{
                width: 134,
                height: 239
              }}
              volume={0}
            />
          ) : (
            <FastImage
              className='object-cover'
              style={{
                width: 134,
                height: 239
              }}
              source={{
                uri: url,
                priority: FastImage.priority.normal
              }}
              resizeMode={FastImage.resizeMode.cover}
            />
          )}
          {created && (
            <View className='absolute bottom-[11px] left-0 right-0 flex-1'>
              <Text className='text-center font-inter font-normal text-[13px] text-lm-primary'>
                {formatDateForStatReel(created)}
              </Text>
            </View>
          )}
        </View>
      </Shadow>
    );
  }

  const fetchReelData = async () => {
    try {
      setIsLoading(true);
      const res = await getStatReel(reelId, filterType);

      if (res.success) {
        setStatReel(res.data);
      }
    } catch (e) {
      console.log('Error fetch post: ' + e);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchReelData();
  }, [reelId, filterType]);

  return isLoading && !statReel ? (
    <LoadingModal />
  ) : (
    <SafeAreaView className='flex-1' edges={['left', 'right', 'bottom']}>
      <ScreenHeader
        title='Reel stats'
        customHandle={() => navigation.goBack()}
        rightElement={
          <IconButton>
            <ReelStatIcon className='mr-4' />
          </IconButton>
        }
        st='flex-row justify-between'
        textStyles='text-center'
      />
      <ScrollView className='flex-1 pt-[42px] px-[25px]'>
        <View className='items-center relative'>{renderReelContent()}</View>
        <View className='p-[6px] rounded-2xl border border-gray-2 bg-[#00000033] flex-row mt-[64px]'>
          <TouchableOpacity
            className={`w-1/3 py-2 rounded-xl ${
              filterType === 'THIS_YEAR' && 'bg-blue-18'
            }`}
            onPress={() => setFilterType('THIS_YEAR')}>
            <Text
              className={`text-center font-inter font-normal text-[14px] ${
                filterType === 'THIS_YEAR' ? 'text-lm-primary' : 'text-gray-20'
              }`}>
              This year
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            className={`w-1/3 py-2 rounded-xl  ${
              filterType === 'THIS_MONTH' && 'bg-blue-18'
            }`}
            onPress={() => setFilterType('THIS_MONTH')}>
            <Text
              className={`text-center font-inter font-normal text-[14px] ${
                filterType === 'THIS_MONTH' ? 'text-lm-primary' : 'text-gray-20'
              }`}>
              This month
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            className={`w-1/3 py-2 rounded-xl  ${
              filterType === 'THIS_WEEK' && 'bg-blue-18'
            }`}
            onPress={() => setFilterType('THIS_WEEK')}>
            <Text
              className={`text-center font-inter font-normal text-[14px] ${
                filterType === 'THIS_WEEK' ? 'text-lm-primary' : 'text-gray-20'
              }`}>
              This week
            </Text>
          </TouchableOpacity>
        </View>
        <View className='mt-6 flex-row items-center'>
          <View className='pr-2 flex-1'>
            <View className='bg-dm-primary p-4 rounded-2xl pr-2'>
              <View className='w-[36px] h-[36px] rounded-full border border-gray-2 items-center justify-center'>
                <EyeIcon />
              </View>
              <Text className='font-inter font-normal text-[14px] text-gray-21 mt-[22px]'>
                Views
              </Text>
              <Text className='font-inter font-semibold text-[24px] text-lm-primary mt-[5px]'>
                {statReel?.views}
              </Text>
            </View>
          </View>
          <View className='flex-1 pl-2'>
            <View className=' bg-dm-primary p-4 rounded-2xl'>
              <View className='w-[36px] h-[36px] rounded-full border border-gray-2 items-center justify-center'>
                <HeartReelIcon width={18} height={18} />
              </View>
              <Text className='font-inter font-normal text-[14px] text-gray-21 mt-[22px]'>
                Likes
              </Text>
              <Text className='font-inter font-semibold text-[24px] text-lm-primary mt-[5px]'>
                {statReel?.likes}
              </Text>
            </View>
          </View>
        </View>
        <View className='mt-4 flex-row items-center'>
          <View className='pr-2 flex-1'>
            <View className='bg-dm-primary p-4 rounded-2xl pr-2'>
              <View className='w-[36px] h-[36px] rounded-full border border-gray-2 items-center justify-center'>
                <CommentIcon width={18} height={18} />
              </View>
              <Text className='font-inter font-normal text-[14px] text-gray-21 mt-[22px]'>
                Comments
              </Text>
              <Text className='font-inter font-semibold text-[24px] text-lm-primary mt-[5px]'>
                {statReel?.comments}
              </Text>
            </View>
          </View>
          <View className='flex-1 pl-2'>
            <View className=' bg-dm-primary p-4 rounded-2xl'>
              <View className='w-[36px] h-[36px] rounded-full border border-gray-2 items-center justify-center'>
                <ShareIcon width={18} height={18} />
              </View>
              <Text className='font-inter font-normal text-[14px] text-gray-21 mt-[22px]'>
                Reposts
              </Text>
              <Text className='font-inter font-semibold text-[24px] text-lm-primary mt-[5px]'>
                {statReel?.shares}
              </Text>
            </View>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

export default StatsReelScreen;
