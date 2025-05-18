import IconButton from 'components/icon-button';
import ScreenHeader from 'components/screen-header';
import { ReelCreateData } from 'navigation/screens/add-reel';
import { useRef, useState } from 'react';
import { ScrollView, Text, TouchableOpacity, View } from 'react-native';
import FastImage from 'react-native-fast-image';
import Video from 'react-native-video';
import ArrowIcon from 'assets/svgs/arrow-left.svg';
import TextPrimary from 'components/typography/text-primary';
import MarkerIcon from 'assets/svgs/location.svg';
import ArrowRightIcon from 'assets/svgs/arrow-right.svg';
import StatsReelsIcon from 'assets/svgs/stats-reels.svg';
import GroupPeopleIcon from 'assets/svgs/group-people-2.svg';
import ClockIcon from 'assets/svgs/clock-reels.svg';
import EyeIcon from 'assets/svgs/eye-reels.svg';
import PostReelsIcon from 'assets/svgs/post-reels-2.svg';
import HQIcon from 'assets/svgs/hq.svg';
import DownloadReelsIcon from 'assets/svgs/download-reels.svg';
import KeyboardIcon from 'assets/svgs/keyboard.svg';
import TranslateReelIcon from 'assets/svgs/translate-reel.svg';
import ToggleSwitchReel from 'components/toggle-switch-reel';
import FullScreenIcon from 'assets/svgs/full-screen.svg';

interface PublishingReelProps {
  setStep: (value: number) => void;
  reel: ReelCreateData;
}

function PublishingReel({ setStep, reel }: PublishingReelProps) {
  const videoPlayerRef = useRef<any>(null);
  const [publishingSettingsBtns, setPublishingSettingsBtns] = useState([
    {
      icon: <PostReelsIcon />,
      title: 'Post in my feed',
      descr: 'The Reel will appear on your page',
      status: false
    },
    {
      icon: <HQIcon />,
      title: 'Upload in highest quality',
      descr:
        'Photos and videos will always upload in the highest quality, even if it takes longer. When off, file quality depends on network conditions.',
      status: false
    },
    {
      icon: <DownloadReelsIcon />,
      title: 'Allow reel downloads',
      descr:
        'When enabled, anyone can download your public Reels, their original audio, and remixes by others. You can disable downloads for individual Reels in the "More" menu.',
      status: false
    }
  ]);

  const [accessibilityBtns, setAccessibilityBtns] = useState([
    {
      icon: <KeyboardIcon />,
      title: 'Show Captions',
      descr:
        'Automatically display captions in your videos. Can be turned off per post in the "More" menu.',
      status: false
    },
    {
      icon: <TranslateReelIcon />,
      title: 'Translate Captions',
      descr:
        'Captions will be auto-translated into the viewer’s selected language.',
      status: false
    }
  ]);

  function togglePublishingSetting(index: number) {
    setPublishingSettingsBtns(prevState =>
      prevState.map((item, i) =>
        i === index ? { ...item, status: !item.status } : item
      )
    );
  }

  function toggleAccessibility(index: number) {
    setAccessibilityBtns(prevState =>
      prevState.map((item, i) =>
        i === index ? { ...item, status: !item.status } : item
      )
    );
  }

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
      <View className='flex-row items-center justify-between px-[17px]'>
        <IconButton onPress={() => setStep(2)}>
          <ArrowIcon width={30} height={30} />
        </IconButton>
        <TextPrimary
          className='text-xl font-int-regular ml-3 bottom-[1px]'
          numberOfLines={1}
          ellipsizeMode='tail'>
          Publishing
        </TextPrimary>
        <View className='w-[45px]' />
      </View>
      <ScrollView>
        <View className='mt-5 items-center justify-center w-full'>
          <View className='rounded-xl overflow-hidden relative'>
            {renderReelContent()}
            <IconButton className='absolute top-[10px] right-[10px] bg-[#6a6f7d] rounded-full w-6 h-6'>
              <FullScreenIcon width={12} height={12} color='white' />
            </IconButton>
            <View className='absolute left-0 bottom-[10px] px-[10px] flex-1'>
              <TouchableOpacity className='bg-[#6a6f7d] rounded-full w-[110px] h-[20px] justify-center'>
                <Text className='font-inter font-normal text-[10px] text-lm-primary text-center'>
                  Edit cover
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
        <TouchableOpacity className='rounded-xl px-3 py-[10px] border border-gray-2 bg-dm-primary mx-4 mt-5 h-[120px]'>
          <Text className='text-gray-20 font-inter font-normal text-[15px]'>
            Write a caption
          </Text>
        </TouchableOpacity>
        <View className='mt-[36px] mx-4'>
          <Text className='font-inter font-normal text-[13px] text-gray-22'>
            REEL OPTIONS
          </Text>
          <TouchableOpacity className='mt-[14px] rounded-t-xl border-b border-gray-2 py-[22px] px-4 flex-row items-center justify-between bg-dm-primary'>
            <View className='flex-row items-center'>
              <MarkerIcon width={20} height={20} color='white' />
              <Text className='font-inter font-normal text-[16px] text-lm-primary ml-3'>
                Add location
              </Text>
            </View>
            <ArrowRightIcon width={20} height={20} color='#ffffff66' />
          </TouchableOpacity>
          <TouchableOpacity className='border-b border-gray-2 py-[22px] px-4 flex-row items-center justify-between bg-dm-primary'>
            <View className='flex-row items-center'>
              <StatsReelsIcon />
              <Text className='font-inter font-normal text-[16px] text-lm-primary ml-3'>
                Add poll
              </Text>
            </View>
            <ArrowRightIcon width={20} height={20} color='#ffffff66' />
          </TouchableOpacity>
          <TouchableOpacity className='border-b border-gray-2 py-[22px] px-4 flex-row items-center justify-between bg-dm-primary'>
            <View className='flex-row items-center'>
              <GroupPeopleIcon width={20} height={20} color='white' />
              <Text className='font-inter font-normal text-[16px] text-lm-primary ml-3'>
                Add people
              </Text>
            </View>
            <ArrowRightIcon width={20} height={20} color='#ffffff66' />
          </TouchableOpacity>
          <TouchableOpacity className='border-b border-gray-2 py-[22px] px-4 flex-row items-center justify-between bg-dm-primary'>
            <View className='flex-row items-center'>
              <ClockIcon width={20} height={20} color='white' />
              <View className='ml-3 '>
                <Text className='font-inter font-normal text-[16px] text-lm-primary mb-[2px]'>
                  Publishing time
                </Text>
                <Text className='font-inter font-normal text-[13px] text-gray-20 '>
                  Now
                </Text>
              </View>
            </View>
            <ArrowRightIcon width={20} height={20} color='#ffffff66' />
          </TouchableOpacity>
          <TouchableOpacity className='rounded-b-xl py-[22px] px-4 flex-row items-center justify-between bg-dm-primary'>
            <View className='flex-row items-center'>
              <EyeIcon width={20} height={20} color='white' />
              <View className='ml-3 '>
                <Text className='font-inter font-normal text-[16px] text-lm-primary mb-[2px]'>
                  Who can see this reel
                </Text>
                <Text className='font-inter font-normal text-[13px] text-gray-20 '>
                  Everyone
                </Text>
              </View>
            </View>
            <ArrowRightIcon width={20} height={20} color='#ffffff66' />
          </TouchableOpacity>
        </View>
        <View className='mt-[36px] mx-4'>
          <Text className='font-inter font-normal text-[13px] text-gray-22'>
            PUBLISHING SETTINGS
          </Text>
          <View className='mt-[14px] flex-col'>
            {publishingSettingsBtns.map((item, index) => (
              <View
                key={index}
                className={`flex-row items-center justify-between bg-dm-primary py-[10px] px-4 border-b border-gray-2 ${
                  index === 0 && 'rounded-t-xl'
                } ${
                  index === publishingSettingsBtns.length - 1 &&
                  'rounded-b-xl border-transparent'
                }`}>
                <View className='flex-row items-center flex-1 max-w-[75%]'>
                  {item.icon}
                  <View className='ml-3'>
                    <Text className='font-inter font-normal text-[16px] text-lm-primary mb-[2px]'>
                      {item.title}
                    </Text>
                    <Text className='font-inter font-normal text-[13px] text-gray-20'>
                      {item.descr}
                    </Text>
                  </View>
                </View>
                <ToggleSwitchReel
                  value={item.status}
                  index={index}
                  onToggle={togglePublishingSetting}
                />
              </View>
            ))}
          </View>
        </View>
        <View className='mt-[36px] mx-4'>
          <Text className='font-inter font-normal text-[13px] text-gray-22'>
            ACCESSIBILITY AND TRANSLATION
          </Text>
          <View className='mt-[14px] flex-col'>
            {accessibilityBtns.map((item, index) => (
              <View
                key={index}
                className={`flex-row items-center justify-between bg-dm-primary py-[10px] px-4 border-b border-gray-2 ${
                  index === 0 && 'rounded-t-xl'
                } ${
                  index === accessibilityBtns.length - 1 &&
                  'rounded-b-xl border-transparent'
                }`}>
                <View className='flex-row items-center flex-1 max-w-[75%]'>
                  {item.icon}
                  <View className='ml-3'>
                    <Text className='font-inter font-normal text-[16px] text-lm-primary mb-[2px]'>
                      {item.title}
                    </Text>
                    <Text className='font-inter font-normal text-[13px] text-gray-20'>
                      {item.descr}
                    </Text>
                  </View>
                </View>
                <ToggleSwitchReel
                  value={item.status}
                  index={index}
                  onToggle={toggleAccessibility}
                />
              </View>
            ))}
          </View>
        </View>
        <View className='mt-[132px] flex-row items-center px-4'>
          <TouchableOpacity className='w-1/2 flex-1 py-3 rounded-xl bg-gray-2'>
            <Text className='text-center font-inter font-normal text-[15px] text-lm-primary'>
              Save to draft
            </Text>
          </TouchableOpacity>
          <TouchableOpacity className='w-1/2 flex-1 py-3 rounded-xl bg-red-11 ml-3'>
            <Text className='text-center font-inter font-normal text-[15px] text-lm-primary'>
              Publish
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
}

export default PublishingReel;
