import ScreenHeader from 'components/screen-header';
import {
  Permission,
  PermissionsAndroid,
  ScrollView,
  Text,
  TouchableOpacity,
  View
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useCallback, useEffect, useRef, useState } from 'react';
import { BottomSheetModal } from '@gorhom/bottom-sheet';
import DatePicker from 'react-native-date-picker';

import Video from 'react-native-video';
import FastImage from 'react-native-fast-image';
import { getOneReel } from 'services/reels/get-one-reel';
import { allowCommentsReel } from 'services/reels/allow-comments-reel';
import { allowDownloadReel } from 'services/reels/allow-download-reel';
import { showLikesReel } from 'services/reels/show-likes-reel';
import { showSharesReel } from 'services/reels/show-shares-reel';
import { fetchLocationData } from 'services/location';

import { showErrorToast, showSuccessToast } from 'lib/utils/toast';
import { IS_ANDROID } from 'lib/constants/platform';
import { formatReelPublishDate } from 'lib/utils/date';
import { formatWhoCanSeeReel } from 'lib/utils/format-types-reels';

import ToggleSwitchReel from 'components/toggle-switch-reel';
import CaptionWithHashtags from 'components/caption-hashtags';
import CaptionReel from 'components/caption-reel';
import LoadingModal from 'components/modals/loading';
import PollReel from 'components/poll-reel';
import IconButton from 'components/icon-button';
import WhoCanSeeReel from 'components/who-can-see-reel';
import AddPeopleReel from 'components/add-people-reel';

import type { LocationDataResponse } from 'types/form/adv-form';
import type { ReelCreateData } from '../add-reel';
import type { RootStackScreenProps } from 'types/navigation';

import FullScreenIcon from 'assets/svgs/full-screen.svg';
import SettingsReelsIcon from 'assets/svgs/settings-reel.svg';
import ArrowRightIcon from 'assets/svgs/arrow-right.svg';
import HeartReelsIcon from 'assets/svgs/heart-reels.svg';
import DownloadReelsIcon from 'assets/svgs/download-reels.svg';
import ChatReelsIcon from 'assets/svgs/chats-reels.svg';
import MarkerIcon from 'assets/svgs/location.svg';
import CloseIcon from 'assets/svgs/close-reels.svg';
import StatsReelsIcon from 'assets/svgs/stats-reels.svg';
import GroupPeopleIcon from 'assets/svgs/group-people-2.svg';
import ClockIcon from 'assets/svgs/clock-reels.svg';
import EyeIcon from 'assets/svgs/eye-reels.svg';
import KeyboardIcon from 'assets/svgs/keyboard.svg';
import TranslateReelIcon from 'assets/svgs/translate-reel.svg';
import { AddReelSendData } from 'components/publishing-reel';
import { editReel } from 'services/reels/edit-reel';
import { launchImageLibrary } from 'react-native-image-picker';
import { generateUniqueId } from 'lib/utils/generateUniqueId';
import { uploadContentReel } from 'services/reels/upload-content-reel';

function EditReelScreen({
  navigation,
  route
}: RootStackScreenProps<'EditReel'>) {
  const reelId = route.params?.reelId;
  const refetch = route.params?.refetch;
  const videoPlayerRef = useRef<any>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingUpload, setIsLoadingUpload] = useState(false);
  const [reel, setReel] = useState<ReelCreateData | null>(null);
  const isVideo =
    reel?.content?.content?.uri?.endsWith('.mp4') ||
    reel?.content?.content?.uri?.endsWith('.mov') ||
    reel?.content?.content?.uri?.endsWith('.avi');
  const uri = reel?.content?.content?.uri?.startsWith('/')
    ? `file://${reel?.content?.content?.uri}`
    : reel?.content?.content?.uri;
  const [duration, setDuration] = useState(0);
  const [step, setStep] = useState(1);
  const [settingsBtns, setSettingsBtns] = useState([
    {
      icon: <ChatReelsIcon width={20} height={20} color='white' />,
      title: 'Allow comments',
      status: false
    },
    {
      icon: <DownloadReelsIcon width={20} height={20} color='white' />,
      title: 'Allow reel downloads',
      status: false
    },
    {
      icon: <HeartReelsIcon width={20} height={20} color='white' />,
      title: 'Show likes',
      status: false
    },
    {
      icon: <DownloadReelsIcon width={20} height={20} color='white' />,
      title: 'Show shares',
      status: false
    }
  ]);
  const [isOpenDatePicker, setIsOpenDatePicker] = useState(false);
  const sheetRef = useRef<BottomSheetModal>(null);
  const pollRef = useRef<BottomSheetModal>(null);
  const addPeopleRef = useRef<BottomSheetModal>(null);
  const whoCanSeeRef = useRef<BottomSheetModal>(null);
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
  const [tempCover, setTempCover] = useState<{
    id: string;
    uri: string;
    height: number;
    width: number;
    fileName: string;
    fileSize: number;
    type: string;
  } | null>(null);
  const uploadedCoverIdRef = useRef<number | null>(null);
  const [tempCoverId, setTempCoverId] = useState<string>();

  function renderReelContent(width: number, height: number) {
    if (!reel || !reel.content || !reel.content.content) return null;

    return isVideo ? (
      <Video
        ref={videoPlayerRef}
        source={{ uri }}
        resizeMode='cover'
        repeat={false}
        style={{
          width: width,
          height: height
        }}
        onError={error => console.error('Video error:', error)}
        onLoad={({ duration }) => setDuration(duration)}
      />
    ) : (
      <FastImage
        className='object-cover'
        style={{
          width: width,
          height: height
        }}
        source={{
          uri: uri,
          priority: FastImage.priority.normal
        }}
        resizeMode={FastImage.resizeMode.cover}
      />
    );
  }

  const mapReelToReelCreateData = (reel: any): ReelCreateData => {
    const image = reel.reel_images?.[0]?.images;
    const imageId = reel.reel_images?.[0]?.image_id;
    const coverId = reel.cover?.image_id;

    const getFileInfo = (
      url: string
    ): {
      fileName: string;
      fileSize: number;
      type: string;
      uri: string;
      height: number;
      width: number;
    } => {
      const fileName = url.split('/').pop() || 'video.mov';
      return {
        uri: url,
        fileName,
        fileSize: 0,
        type: 'video/mp4',
        height: 0,
        width: 0
      };
    };

    const fileInfo = image ? getFileInfo(image.image_url) : null;

    return {
      id: reel.reel_id,
      content: {
        content: {
          ...fileInfo!,
          id: imageId,
          duration: 0
        },
        type: 'upload',
        stickers: [],
        texts: [],
        filter: image?.filters || null,
        intensity: null
      },
      date: new Date(reel.created),
      location: reel.location || null,
      publishDate: null,
      caption: reel.caption,
      poll: reel.poll,
      people: reel.people || null,
      whoCanSee: 'EVERYONE',
      blockPeople: null,
      cover: image
        ? {
            id: coverId,
            ...fileInfo!
          }
        : null,
      music: null
    };
  };

  async function toggleSetting(index: number) {
    const setting = settingsBtns[index];
    if (setting) {
      const newStatus = !setting.status;

      setSettingsBtns(prevState =>
        prevState.map((item, i) =>
          i === index ? { ...item, status: newStatus } : item
        )
      );

      try {
        switch (setting.title) {
          case 'Allow comments':
            await allowCommentsReel(reelId, newStatus);
            break;
          case 'Allow reel downloads':
            await allowDownloadReel(reelId, newStatus);
            break;
          case 'Show likes':
            await showLikesReel(reelId, newStatus);
            break;
          case 'Show shares':
            await showSharesReel(reelId, newStatus);
            break;
          default:
            throw new Error('Unknown setting title');
        }
      } catch (error) {
        console.error(`Failed to update "${setting.title}":`, error);

        setSettingsBtns(prevState =>
          prevState.map((item, i) =>
            i === index ? { ...item, status: setting.status } : item
          )
        );
      }
    }
  }

  const fetchReelData = async () => {
    try {
      setIsLoading(true);
      const res = await getOneReel(reelId);

      if (res.success && res.data) {
        setSettingsBtns(prev =>
          prev.map(btn => {
            switch (btn.title) {
              case 'Allow comments':
                return { ...btn, status: !!res.data.allow_comments };
              case 'Allow reel downloads':
                return { ...btn, status: !!res.data.allow_download };
              case 'Show likes':
                return { ...btn, status: !!res.data.show_likes };
              case 'Show shares':
                return { ...btn, status: !!res.data.show_shares };
              default:
                return btn;
            }
          })
        );

        const mapped = mapReelToReelCreateData(res.data);
        setReel(mapped);
        setTempCoverId(mapped.cover?.id);
      }
    } catch (e) {
      console.log('Error fetch post: ' + e);
    } finally {
      setIsLoading(false);
    }
  };

  const handleOpenCaptionSheet = useCallback(() => {
    sheetRef.current?.present();
  }, []);

  async function addLocationToReel(latitude: number, longitude: number) {
    try {
      const data = await fetchLocationData(latitude, longitude);

      setReel({
        ...reel,
        location: data
      } as ReelCreateData);

      navigation.goBack();

      showSuccessToast('Location added successfully');
    } catch (error) {
      showErrorToast('Failed to fetch location data');
    }
  }

  async function handleOpenSheet() {
    let hasPermission = false;

    if (IS_ANDROID) {
      const granted = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION as Permission
      );

      hasPermission = granted === PermissionsAndroid.RESULTS.GRANTED;
    } else {
      hasPermission = true;
    }

    if (!hasPermission) {
      showErrorToast('Location permission not granted.');
      return;
    }

    navigation.navigate('AddLocation', {
      handleSaveLocation: addLocationToReel,
      location: reel?.location as LocationDataResponse
    });
  }

  const handleOpenPollSheet = useCallback(() => {
    pollRef.current?.present();
  }, []);

  const handleOpenPeopleSheet = useCallback(() => {
    addPeopleRef.current?.present();
  }, []);

  const handleOpenWhoCanSeeSheet = useCallback(() => {
    whoCanSeeRef.current?.present();
  }, []);

  function toggleAccessibility(index: number) {
    setAccessibilityBtns(prevState =>
      prevState.map((item, i) =>
        i === index ? { ...item, status: !item.status } : item
      )
    );
  }

  async function handleEditReel() {
    try {
      setIsLoadingUpload(true);

      const uploadCover = async (image: {
        id: string;
        uri: string;
        height: number;
        width: number;
        fileName: string;
        fileSize: number;
        type: string;
      }) => {
        const wallpaperFile = {
          uri: image.uri,
          fileName: image.fileName,
          fileSize: image.fileSize,
          type: image.type,
          height: image.height,
          width: image.width
        };

        const formData = new FormData();

        const fileWithName = {
          ...wallpaperFile,
          name: wallpaperFile.fileName
        };

        formData.append('content', fileWithName);
        formData.append('filters', null);
        formData.append('data', JSON.stringify({ texts: [], stickers: [] }));

        const response = await uploadContentReel(formData);

        if (response.data.success) {
          uploadedCoverIdRef.current = response.data.data.id;
        }
      };

      if (reel?.cover?.id !== tempCoverId) {
        await uploadCover(
          tempCover as {
            id: string;
            uri: string;
            height: number;
            width: number;
            fileName: string;
            fileSize: number;
            type: string;
          }
        );
      }

      if (reel?.content.content) {
        const reelData: AddReelSendData = {
          contents: [reel.content.content.id],
          cover:
            uploadedCoverIdRef.current !== null
              ? String(uploadedCoverIdRef.current)
              : null,
          location: reel.location
            ? {
                name: reel.location.display_name || '',
                city: reel.location.address?.city || '',
                state: reel.location.address?.state || '',
                country: reel.location.address?.country || '',
                latitude: parseFloat(reel.location.lat as string) || 0,
                longitude: parseFloat(reel.location.lon as string) || 0
              }
            : null,
          caption: reel.caption ? reel.caption : '',
          privacy: reel.whoCanSee || 'EVERYONE',
          block_people: reel.blockPeople
            ? reel.blockPeople.map(person => String(person.id))
            : null,
          people: reel.people
            ? reel.people.map(person => String(person.id))
            : null,
          schedule_publish: reel.publishDate ? reel.publishDate : null,
          poll: reel.poll
            ? {
                question: reel.poll.question,
                answers: reel.poll.variants,
                anonymous: reel.poll.anonymousPoll,
                multiple_choice: reel.poll.multipleAnswers,
                vote_change: reel.poll.disableVoteChange
              }
            : null
        };

        const formData = new FormData();

        formData.append('data', JSON.stringify(reelData));

        const response = await editReel(reelId, formData);

        if (response.data.success) {
          navigation.goBack();
          refetch();
        }
      }

      showSuccessToast('The reel is successfully creating');
    } catch (error) {
      console.log('error: ' + error);
    } finally {
      setIsLoadingUpload(false);
    }
  }

  async function openGallery() {
    try {
      const result = await launchImageLibrary({
        mediaType: 'photo',
        selectionLimit: 1
      });

      if (result.assets && result.assets.length > 0) {
        const selectedMedia = result.assets[0];
        if (!selectedMedia) return;

        const contentData = {
          id: generateUniqueId(),
          uri: selectedMedia.uri ?? '',
          height: selectedMedia.height ?? 0,
          width: selectedMedia.width ?? 0,
          fileName: selectedMedia.fileName ?? '',
          fileSize: selectedMedia.fileSize ?? 0,
          type: selectedMedia.type ?? ''
        };

        setTempCover(contentData);
      }
    } catch (error) {
      console.error('Error opening gallery:', error);
      showErrorToast('Failed to open gallery.');
    }
  }

  function handleSaveCover() {
    if (tempCover) {
      setReel({
        ...reel,
        cover: tempCover
      } as ReelCreateData);
      setStep(1);
    }
  }

  useEffect(() => {
    fetchReelData();
  }, [reelId]);

  useEffect(() => {
    if (reel?.cover) {
      setTempCover(reel.cover);
      uploadedCoverIdRef.current = reel?.cover?.id as unknown as number;
    }
  }, [reel]);

  return isLoading || isLoadingUpload || !reel ? (
    <LoadingModal />
  ) : (
    <SafeAreaView className='flex-1' edges={['left', 'right', 'bottom']}>
      <ScreenHeader
        title='Publishing'
        customHandle={() => (step !== 1 ? setStep(1) : navigation.goBack())}
        rightElement={
          step === 2 ? (
            <TouchableOpacity>
              <Text
                className='font-inter font-normal text-[17px] text-lm-primary'
                onPress={handleSaveCover}>
                Done
              </Text>
            </TouchableOpacity>
          ) : (
            <View className='mr-[35px]' />
          )
        }
        st='flex-row justify-between'
        textStyles='text-center'
      />
      {step === 1 && (
        <ScrollView>
          <View className='mt-5 items-center justify-center w-full'>
            <View className='rounded-xl overflow-hidden relative'>
              {renderReelContent(130, 232)}
              <IconButton
                className='absolute top-[10px] right-[10px] bg-[#6a6f7d] rounded-full w-6 h-6'
                onPress={() =>
                  navigation.navigate('PreviewPublishReels', {
                    reel: reel as ReelCreateData
                  })
                }>
                <FullScreenIcon width={12} height={12} color='white' />
              </IconButton>
              <View className='absolute left-0 bottom-[10px] px-[10px] flex-1'>
                <TouchableOpacity
                  className='bg-[#6a6f7d] rounded-full w-[110px] h-[20px] justify-center'
                  onPress={() => setStep(2)}>
                  <Text className='font-inter font-normal text-[10px] text-lm-primary text-center'>
                    Edit cover
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
          <View className='mt-[36px] mx-4'>
            <Text className='font-inter font-normal text-[13px] text-gray-22'>
              REEL OPTIONS
            </Text>
            <TouchableOpacity
              className='mt-[14px] rounded-t-xl border-b border-gray-2 py-[22px] px-4 flex-row items-center justify-between bg-dm-primary'
              onPress={() => setStep(3)}>
              <View className='flex-row items-center'>
                <SettingsReelsIcon width={20} height={20} color='white' />
                <Text className='font-inter font-normal text-[13px] text-lm-primary ml-3'>
                  Edit reel
                </Text>
              </View>
              <ArrowRightIcon width={20} height={20} color='#ffffff66' />
            </TouchableOpacity>
            {settingsBtns.map((item, index) => (
              <View
                className={`border-b border-gray-2 py-[22px] px-4 flex-row items-center justify-between bg-dm-primary ${
                  index === settingsBtns.length - 1 && 'border-b-0 rounded-b-xl'
                }`}
                key={index}>
                <View className='flex-row items-center'>
                  {item.icon}
                  <Text className='font-inter font-normal text-[13px] text-lm-primary ml-3'>
                    {item.title}
                  </Text>
                </View>
                <ToggleSwitchReel
                  value={item.status}
                  index={index}
                  onToggle={toggleSetting}
                />
              </View>
            ))}
          </View>
        </ScrollView>
      )}
      {step === 2 && (
        <View className='flex-1 flex-col justify-between mb-3 mt-2'>
          <View className='items-center mt-[45px]'>
            <View className='rounded-xl overflow-hidden'>
              <FastImage
                className='object-cover'
                style={{
                  width: 233,
                  height: 420
                }}
                source={{
                  uri: tempCover?.uri,
                  priority: FastImage.priority.normal
                }}
                resizeMode={FastImage.resizeMode.cover}
              />
            </View>
            {isVideo && (
              <Text className='mt-[46px] font-inter font-normal text-[15px] text-gray-22 mx-[100px] text-center'>
                Swipe along the clip to find and set a cover frame.
              </Text>
            )}
          </View>
          <TouchableOpacity
            className='py-[10px] bg-gray-2 mt-5 rounded-xl mx-4'
            onPress={openGallery}>
            <Text className='text-center font-inter font-normal text-[15px] text-lm-primary'>
              Choose from gallery
            </Text>
          </TouchableOpacity>
        </View>
      )}
      {step === 3 && (
        <ScrollView>
          <View className='mt-5 items-center justify-center w-full'>
            <View className='rounded-xl overflow-hidden relative'>
              {renderReelContent(130, 232)}
              <IconButton
                className='absolute top-[10px] right-[10px] bg-[#6a6f7d] rounded-full w-6 h-6'
                onPress={() =>
                  navigation.navigate('PreviewPublishReels', {
                    reel: reel as ReelCreateData
                  })
                }>
                <FullScreenIcon width={12} height={12} color='white' />
              </IconButton>
              <View className='absolute left-0 bottom-[10px] px-[10px] flex-1'>
                <TouchableOpacity
                  className='bg-[#6a6f7d] rounded-full w-[110px] h-[20px] justify-center'
                  onPress={() => setStep(2)}>
                  <Text className='font-inter font-normal text-[10px] text-lm-primary text-center'>
                    Edit cover
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
          <TouchableOpacity
            className='rounded-xl px-3 py-[10px] border border-gray-2 bg-dm-primary mx-4 mt-5 h-[120px]'
            onPress={handleOpenCaptionSheet}>
            <CaptionWithHashtags caption={reel?.caption as string} />
          </TouchableOpacity>
          <View className='mt-[36px] mx-4'>
            <Text className='font-inter font-normal text-[13px] text-gray-22'>
              REEL OPTIONS
            </Text>
            <TouchableOpacity
              className='mt-[14px] rounded-t-xl border-b border-gray-2 py-[22px] px-4 flex-row items-center justify-between bg-dm-primary'
              onPress={handleOpenSheet}>
              <View className='flex-row items-center'>
                <MarkerIcon width={20} height={20} color='white' />
                <View className='ml-3 '>
                  <Text className='font-inter font-normal text-[16px] text-lm-primary mb-[2px]'>
                    Add location
                  </Text>
                  {reel?.location && (
                    <Text className='font-inter font-normal text-[13px] text-gray-20 '>
                      {reel.location.address.city
                        ? `${reel.location.address.city}, ${reel.location.address.country}`
                        : reel.location.address.country}
                    </Text>
                  )}
                </View>
              </View>
              {reel?.location ? (
                <IconButton
                  onPress={() => {
                    setReel({
                      ...reel,
                      location: null
                    });
                  }}>
                  <CloseIcon width={20} height={20} />
                </IconButton>
              ) : (
                <ArrowRightIcon width={20} height={20} color='#ffffff66' />
              )}
            </TouchableOpacity>
            <TouchableOpacity
              className='border-b border-gray-2 py-[22px] px-4 flex-row items-center justify-between bg-dm-primary'
              onPress={handleOpenPollSheet}>
              <View className='flex-row items-center'>
                <StatsReelsIcon />
                <View className='ml-3'>
                  <Text className='font-inter font-normal text-[16px] text-lm-primary mb-[2px]'>
                    Add poll
                  </Text>
                  {reel?.poll && (
                    <Text className='font-inter font-normal text-[13px] text-gray-20 '>
                      {reel?.poll.question}
                    </Text>
                  )}
                </View>
              </View>
              {reel?.poll ? (
                <IconButton
                  onPress={() => {
                    setReel({
                      ...reel,
                      poll: null
                    });
                  }}>
                  <CloseIcon width={20} height={20} />
                </IconButton>
              ) : (
                <ArrowRightIcon width={20} height={20} color='#ffffff66' />
              )}
            </TouchableOpacity>
            <TouchableOpacity
              className='border-b border-gray-2 py-[22px] px-4 flex-row items-center justify-between bg-dm-primary'
              onPress={handleOpenPeopleSheet}>
              <View className='flex-row items-center'>
                <GroupPeopleIcon width={20} height={20} color='white' />
                <View className='ml-3'>
                  <Text className='font-inter font-normal text-[16px] text-lm-primary mb-[2px]'>
                    Add people
                  </Text>
                  {reel?.people && (
                    <Text className='font-inter font-normal text-[13px] text-gray-20 '>
                      {reel?.people.length === 1
                        ? `${reel?.people.length} friend`
                        : `${reel?.people.length} friends`}
                    </Text>
                  )}
                </View>
              </View>
              {reel?.people ? (
                <IconButton
                  onPress={() => {
                    setReel({
                      ...reel,
                      people: null
                    });
                  }}>
                  <CloseIcon width={20} height={20} />
                </IconButton>
              ) : (
                <ArrowRightIcon width={20} height={20} color='#ffffff66' />
              )}
            </TouchableOpacity>
            <TouchableOpacity
              className='border-b border-gray-2 py-[22px] px-4 flex-row items-center justify-between bg-dm-primary'
              onPress={() => setIsOpenDatePicker(true)}>
              <View className='flex-row items-center'>
                <ClockIcon width={20} height={20} color='white' />
                <View className='ml-3 '>
                  <Text className='font-inter font-normal text-[16px] text-lm-primary mb-[2px]'>
                    Publishing time
                  </Text>
                  <Text className='font-inter font-normal text-[13px] text-gray-20 '>
                    {reel?.publishDate
                      ? formatReelPublishDate(reel.publishDate)
                      : 'Now'}
                  </Text>
                </View>
              </View>
              {reel?.publishDate ? (
                <IconButton
                  onPress={() => {
                    setReel({
                      ...reel,
                      publishDate: null
                    });
                  }}>
                  <CloseIcon width={20} height={20} />
                </IconButton>
              ) : (
                <ArrowRightIcon width={20} height={20} color='#ffffff66' />
              )}
            </TouchableOpacity>
            <TouchableOpacity
              className='rounded-b-xl py-[22px] px-4 flex-row items-center justify-between bg-dm-primary'
              onPress={handleOpenWhoCanSeeSheet}>
              <View className='flex-row items-center'>
                <EyeIcon width={20} height={20} color='white' />
                <View className='ml-3 '>
                  <Text className='font-inter font-normal text-[16px] text-lm-primary mb-[2px]'>
                    Who can see this reel
                  </Text>
                  <Text className='font-inter font-normal text-[13px] text-gray-20 '>
                    {formatWhoCanSeeReel(reel?.whoCanSee as string) ||
                      'Everyone'}
                  </Text>
                </View>
              </View>
              <ArrowRightIcon width={20} height={20} color='#ffffff66' />
            </TouchableOpacity>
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
          <View className='mt-[60px] flex-row items-center px-4'>
            <TouchableOpacity className='w-1/2 flex-1 py-3 rounded-xl bg-gray-2'>
              <Text className='text-center font-inter font-normal text-[15px] text-lm-primary'>
                Save to draft
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              className='w-1/2 flex-1 py-3 rounded-xl bg-red-11 ml-3'
              onPress={handleEditReel}>
              <Text className='text-center font-inter font-normal text-[15px] text-lm-primary'>
                Publish
              </Text>
            </TouchableOpacity>
          </View>
          <CaptionReel
            sheetRef={sheetRef}
            reel={reel as ReelCreateData}
            setReel={setReel}
          />
          <PollReel
            sheetRef={pollRef}
            reel={reel as ReelCreateData}
            setReel={setReel}
          />
          <AddPeopleReel
            sheetRef={addPeopleRef}
            reel={reel as ReelCreateData}
            setReel={setReel}
          />
          <WhoCanSeeReel
            sheetRef={whoCanSeeRef}
            reel={reel as ReelCreateData}
            setReel={setReel}
          />
          <DatePicker
            modal
            open={isOpenDatePicker}
            date={reel?.publishDate || new Date()}
            mode='datetime'
            onConfirm={selectedDate => {
              setIsOpenDatePicker(false);
              setReel({
                ...(reel as ReelCreateData),
                publishDate: selectedDate
              });
            }}
            onCancel={() => setIsOpenDatePicker(false)}
          />
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

export default EditReelScreen;
