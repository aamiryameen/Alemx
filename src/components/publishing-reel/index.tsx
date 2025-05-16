import ScreenHeader from 'components/screen-header';
import { ReelCreateData } from 'navigation/screens/add-reel';
import { useRef } from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import FastImage from 'react-native-fast-image';
import Video from 'react-native-video';

interface PublishingReelProps {
  setStep: (value: number) => void;
  reel: ReelCreateData;
}

function PublishingReel({ setStep, reel }: PublishingReelProps) {
  const videoPlayerRef = useRef<any>(null);

  function renderReelContent() {
    if (!reel || !reel.content || !reel.content.content) return null;

    const isVideo =
      reel.content.content.uri.endsWith('.mp4') ||
      reel.content.content.uri.endsWith('.mov') ||
      reel.content.content.uri.endsWith('.avi');

    const uri = reel.content.content.uri.startsWith('/')
      ? `file://${reel.content.content.uri}`
      : reel.content.content.uri;

    return isVideo ? (
      <Video
        ref={videoPlayerRef}
        source={{ uri }}
        className='w-[130px] h-[232px]'
        resizeMode='cover'
        repeat={false}
        onError={error => console.error('Video error:', error)}
      />
    ) : (
      <FastImage
        className='w-[130px] h-[232px] object-cover'
        source={{
          uri: uri,
          priority: FastImage.priority.normal
        }}
        resizeMode={FastImage.resizeMode.cover}
      />
    );
  }

  return (
    <View className='flex-1'>
      <ScreenHeader
        title='Publishing'
        customHandle={() => setStep(2)}
        rightElement={<View className='w-[32px]' />}
        st='flex-row justify-between'
        textStyles='text-center'
      />
      <View className='mt-5 items-center justify-center w-full'>
        <View className='rounded-xl overflow-hidden relative'>
          {renderReelContent()}
          <View className='absolute left-0 bottom-[10px] px-[10px] flex-1'>
            <TouchableOpacity className='bg-[#6a6f7d] rounded-full w-[110px] h-[20px] justify-center'>
              <Text className='font-inter font-normal text-[10px] text-lm-primary text-center'>
                Edit cover
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </View>
  );
}

export default PublishingReel;
