import { useRef, useState } from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import FastImage from 'react-native-fast-image';
import Video from 'react-native-video';

import IconButton from 'components/icon-button';

import CloseIcon from 'assets/svgs/close-reels.svg';
import FilterIcon from 'assets/svgs/filters-reels.svg';
import MusicIcon from 'assets/svgs/music-reels.svg';
import TextIcon from 'assets/svgs/text-reels.svg';
import SmileIcon from 'assets/svgs/smile-reels.svg';
import CutIcon from 'assets/svgs/cut-reels.svg';
import { ReelContentData } from 'navigation/screens/add-reel';

interface PreviewCreateReelProps {
  handleClose: () => void;
  activeReel: ReelContentData | null;
}

function PreviewCreateReel({
  handleClose,
  activeReel
}: PreviewCreateReelProps) {
  const videoPlayerRef = useRef<any>(null);

  function renderReelContent() {
    if (!activeReel || !activeReel.content) return null;

    const isVideo =
      activeReel.content.uri.endsWith('.mp4') ||
      activeReel.content.uri.endsWith('.mov') ||
      activeReel.content.uri.endsWith('.avi');

    const uri = activeReel.content.uri.startsWith('/')
      ? `file://${activeReel.content.uri}`
      : activeReel.content.uri;

    return isVideo ? (
      <Video
        ref={videoPlayerRef}
        source={{ uri }}
        className='w-full h-full'
        resizeMode='cover'
        repeat={false}
        // onLoad={data => {
        //   setVideoDuration(data.duration);
        //   videoPlayerRef.current?.seek(0);
        // }}
        // onProgress={() => syncMusicWithVideo(!isPaused)}
        // volume={music ? 0 : isMuted ? 0 : 1}
        onError={error => console.error('Video error:', error)}
      />
    ) : (
      <FastImage
        className='w-full h-full object-cover'
        source={{
          uri: uri,
          priority: FastImage.priority.normal
        }}
        resizeMode={FastImage.resizeMode.cover}
      />
    );
  }

  return (
    <View className='w-full h-full'>
      <View className='bg-gray-2 relative overflow-hidden flex-1'>
        <IconButton
          onPress={handleClose}
          className='absolute top-[16px] left-[17px] z-20'>
          <CloseIcon width={30} height={30} />
        </IconButton>
        {renderReelContent()}
        <View className='absolute bottom-[34px] left-0 flex-row items-center justify-between px-6 w-full z-20'>
          <IconButton className='w-[52px] h-[52px] rounded-full bg-[#3d3b3a] border border-gray-2'>
            <FilterIcon />
          </IconButton>
          <IconButton className='w-[52px] h-[52px] rounded-full bg-[#3d3b3a] border border-gray-2'>
            <MusicIcon />
          </IconButton>
          <IconButton className='w-[52px] h-[52px] rounded-full bg-[#3d3b3a] border border-gray-2'>
            <TextIcon />
          </IconButton>
          <IconButton className='w-[52px] h-[52px] rounded-full bg-[#3d3b3a] border border-gray-2'>
            <SmileIcon />
          </IconButton>
          <IconButton className='w-[52px] h-[52px] rounded-full bg-[#3d3b3a] border border-gray-2'>
            <CutIcon />
          </IconButton>
        </View>
      </View>
      <View className='flex-row items-center justify-center mt-3 mb-2 px-4'>
        <TouchableOpacity className='py-3 rounded-xl bg-gray-2 flex-1'>
          <Text className='font-inter font-normal text-[15px] text-lm-primary text-center'>
            Edit
          </Text>
        </TouchableOpacity>
        <TouchableOpacity className='py-3 rounded-xl ml-3 bg-red-11 flex-1'>
          <Text className='font-inter font-normal text-[15px] text-lm-primary text-center'>
            Continue
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

export default PreviewCreateReel;
