import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Dimensions,
  Linking,
  Permission,
  PermissionsAndroid,
  Platform,
  ScrollView,
  Text,
  TouchableOpacity,
  View
} from 'react-native';
import { useNavigation } from '@react-navigation/native';

import { BottomSheetModal, BottomSheetScrollView } from '@gorhom/bottom-sheet';
import { FlashList } from '@shopify/flash-list';
import Clipboard from '@react-native-clipboard/clipboard';
import Share from 'react-native-share';
import RNFS from 'react-native-fs';
import { CameraRoll } from '@react-native-camera-roll/camera-roll';

import ActionSheet from 'components/bottom-sheets/action-sheet';
import SearchReels from 'components/search-reels';
import SearchMessageReels from 'components/search-message-reels';
import UserAvatar from 'components/avatar/user';

import useSearchUsers from 'services/user/use-search-users';
import useSavedSearchResults from 'services/user/use-saved-search';
import { getProfileForChat } from 'services/user/get-profile-for-chat';
import { countShareReel } from 'services/reels/count-share-reel';

import { SAVED_SEARCH_USERS_LIMIT } from 'lib/constants/pagination';
import { IS_ANDROID, IS_IOS } from 'lib/constants/platform';
import { handleSendSharePost } from 'lib/mirrorfly-utils';
import { showErrorToast, showSuccessToast } from 'lib/utils/toast';
import useUser from 'store/user';

import type { SearchedUserType } from 'types/services/user';

import PersonIcon from 'assets/svgs/person.svg';
import AddCircleIcon from 'assets/svgs/add-circle.svg';
import ClipIcon from 'assets/svgs/clip-reels.svg';
import DownloadIcon from 'assets/svgs/download.svg';
import ShareIcon from 'assets/svgs/share.svg';
import SuccessIcon from 'assets/svgs/success-reels.svg';
import WhatsApp from 'assets/svgs/whatsApp.svg';
import Facebook from 'assets/svgs/facebook.svg';
import Instagram from 'assets/svgs/instagram.svg';
import Discord from 'assets/svgs/discord.svg';
import Viber from 'assets/svgs/viber.svg';
import {
  fetchShareReelLink,
  fetchShareReelLinkToStory
} from 'services/reels/fetch-share-link';

const screenHeight = Dimensions.get('window').height;
const sheetHeight = screenHeight * 0.85;

interface ShareReelsProps {
  sheetRef: React.RefObject<BottomSheetModal> | null;
  isOpen: boolean;
  photoLink: string;
  reelId: string;
  toggleShareReel: (value: string) => void;
}

function ShareReels({
  sheetRef,
  isOpen,
  photoLink,
  reelId,
  toggleShareReel
}: ShareReelsProps) {
  const navigation = useNavigation();
  const [searchValue, setSearchValue] = useState('');
  const { data: searchedUsersData, isLoading: usersLoading } =
    useSearchUsers(searchValue);
  const { data: savedUsersData, isLoading: savedUsersLoading } =
    useSavedSearchResults();
  const [isCopy, setIsCopy] = useState(false);
  const me = useUser(state => state.user);
  const links = [
    {
      icon: <AddCircleIcon />,
      title: 'Add to story',
      onPress: () => handleFetchShareLinkToStory(),
      bg: true
    },
    {
      icon: isCopy ? <SuccessIcon /> : <ClipIcon />,
      title: 'Copy link',
      onPress: () => handleCopy(),
      bg: true
    },
    {
      icon: <DownloadIcon color='white' width={30} height={30} />,
      title: 'Download',
      onPress: () => saveMediaToGallery(photoLink),
      bg: true
    },
    {
      icon: <ShareIcon />,
      title: 'Share',
      onPress: () => shareMoreLink(),
      bg: true
    },
    {
      icon: <WhatsApp width={55} height={55} />,
      title: 'WhatsApp',
      onPress: () =>
        openLink(`https://wa.me/?text=${encodeURIComponent(shareLink || '')}`),
      bg: false
    },
    {
      icon: <Facebook width={55} height={55} />,
      title: 'Facebook',
      onPress: () =>
        openLink(
          `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(
            shareLink || ''
          )}`
        ),
      bg: false
    },
    {
      icon: <Instagram width={55} height={55} />,
      title: 'Instagram',
      onPress: () =>
        openLink(
          `https://www.instagram.com/direct/new/?text=${encodeURIComponent(
            shareLink || ''
          )}`
        ),
      bg: false
    },
    {
      icon: <Discord width={55} height={55} />,
      title: 'Discord',
      onPress: () =>
        openLink(
          `https://discord.com/channels/@me?message=${encodeURIComponent(
            shareLink || ''
          )}`
        ),
      bg: false
    },
    {
      icon: <Viber width={55} height={55} />,
      title: 'Viber',
      onPress: () =>
        openLink(
          `https://invite.viber.com/?text=${encodeURIComponent(
            shareLink || ''
          )}`
        ),
      bg: false
    }
  ];
  const users = useMemo(() => {
    if (!isOpen) {
      return [];
    }
    if (!!searchValue) {
      return searchedUsersData?.pages?.map(i => i.data.users).flat();
    } else {
      return savedUsersData?.data.users.slice(0, SAVED_SEARCH_USERS_LIMIT);
    }
  }, [searchedUsersData, searchValue, isOpen]);
  const [activeUser, setActiveUser] = useState<SearchedUserType | null>(null);
  const [message, setMessage] = useState('');
  const [shareLink, setShareLink] = useState<string | null>(null);
  const [idStory, setIdStory] = useState<string | null>(null);
  async function hasAndroidPermission() {
    const checkPermissions = async () => {
      if ((Platform.Version as number) >= 33) {
        const [hasImages, hasVideo] = await Promise.all([
          PermissionsAndroid.check(
            PermissionsAndroid.PERMISSIONS.READ_MEDIA_IMAGES as Permission
          ),
          PermissionsAndroid.check(
            PermissionsAndroid.PERMISSIONS.READ_MEDIA_VIDEO as Permission
          )
        ]);
        return hasImages && hasVideo;
      } else {
        return await PermissionsAndroid.check(
          PermissionsAndroid.PERMISSIONS.READ_EXTERNAL_STORAGE as Permission
        );
      }
    };

    const hasPermission = await checkPermissions();
    if (hasPermission) return true;

    if ((Platform.Version as number) >= 33) {
      const statuses = await PermissionsAndroid.requestMultiple([
        PermissionsAndroid.PERMISSIONS.READ_MEDIA_IMAGES as Permission,
        PermissionsAndroid.PERMISSIONS.READ_MEDIA_VIDEO as Permission
      ]);
      return (
        statuses[
          PermissionsAndroid.PERMISSIONS.READ_MEDIA_IMAGES as Permission
        ] === PermissionsAndroid.RESULTS.GRANTED &&
        statuses[
          PermissionsAndroid.PERMISSIONS.READ_MEDIA_VIDEO as Permission
        ] === PermissionsAndroid.RESULTS.GRANTED
      );
    } else {
      const status = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.READ_EXTERNAL_STORAGE as Permission
      );
      return status === PermissionsAndroid.RESULTS.GRANTED;
    }
  }

  async function saveMediaToGallery(url: string) {
    try {
      if (IS_ANDROID && !(await hasAndroidPermission())) {
        return;
      }

      const fileName = url.split('/').pop() || 'tempfile';
      const extension = fileName.split('.').pop()?.toLowerCase();

      const videoExtensions = ['mov', 'mp4', 'avi', 'mkv', 'flv'];
      const photoExtensions = ['jpg', 'jpeg', 'png', 'webp', 'gif'];

      let mediaType: 'photo' | 'video' = 'photo';

      if (extension && videoExtensions.includes(extension)) {
        mediaType = 'video';
      } else if (extension && photoExtensions.includes(extension)) {
        mediaType = 'photo';
      }

      const localPath = `${RNFS.TemporaryDirectoryPath}/${fileName}`;

      const downloadResult = await RNFS.downloadFile({
        fromUrl: url,
        toFile: localPath
      }).promise;

      if (downloadResult.statusCode !== 200) {
        return;
      }

      const savedUri = await CameraRoll.save(localPath, {
        type: mediaType,
        album: 'Reels'
      });

      console.log('✅ Saved to gallery:', savedUri);
      showSuccessToast('Reel saved to gallery');
      handleCloseMenuSheet();
    } catch (error) {
      console.error('Error saving to gallery:', error);
    }
  }

  function handleSearch(value: string) {
    setSearchValue(value);
  }

  function openLink(url: string) {
    if (!shareLink) {
      showErrorToast('Referral link is missing!');
      return;
    }

    try {
      Linking.openURL(url);
      Clipboard.setString(shareLink);
    } catch (error) {
      console.error('Error opening link:', error);
      showErrorToast('Failed to open link. Please try again.');
    }
  }

  function renderButton() {
    return links.map((item, index) => (
      <View className='flex-col items-center mx-3'>
        <TouchableOpacity
          className={`rounded-full max-w-[60px] max-h-[60px] w-[60px] h-[60px] items-center justify-center ${
            item.bg && 'bg-gray-2 p-[18px]'
          }`}
          onPress={item.onPress}>
          {item.icon}
        </TouchableOpacity>
        <Text className='font-sans font-medium text-sm text-lm-primary mt-2'>
          {item.title}
        </Text>
      </View>
    ));
  }

  function handleCopy() {
    if (shareLink) {
      Clipboard.setString(shareLink);
      setIsCopy(true);
    }
  }

  async function shareMoreLink() {
    try {
      const shareOptions = {
        title: 'Share profile',
        url: shareLink || ''
      };
      await Share.open(shareOptions);
    } catch (error) {
      console.log('Error sharing:', error);
    }
  }

  const handleCloseMenuSheet = useCallback(() => {
    if (sheetRef?.current) {
      sheetRef.current.dismiss();
    }
  }, []);

  async function handleSendMessage(user: SearchedUserType, save: boolean) {
    try {
      const publicUser = await getProfileForChat({ id: user.id, save });

      const data = {
        iconReel: photoLink,
        reelId,
        message: message || ''
      };

      const chatUser = `${publicUser?.data?.user_id}@alemxlimited-xmpp.mirrorfly.com`;

      handleSendSharePost({
        message: `reel-share-link${JSON.stringify(data)}`,
        metadata: {
          images: `${me?.profile_photo}-p-${publicUser?.data?.profile_photo}`,
          nickNames: `${me?.nickname}-n-${publicUser?.data?.nickname}`,
          userIds: `${me?.user_id}-u-${publicUser?.data?.user_id}`
        },
        chatUser
      });

      handleCloseMenuSheet();
      await countShareReel(reelId);
      toggleShareReel && toggleShareReel(reelId);
      showSuccessToast(`You've successfully shared the reel`);
      setMessage('');
      setActiveUser(null);
    } catch (e) {
      console.error('Error get profile: ' + e);
    }
  }

  async function handleFetchShareLink() {
    try {
      const res = await fetchShareReelLink(reelId);

      if (res) {
        setShareLink(res.data.url);
      }
    } catch (e) {
      console.log('Error fetch share link: ' + e);
    }
  }

  async function handleFetchShareLinkToStory() {
    try {
      const res = await fetchShareReelLinkToStory(reelId);

      if (res && res.data) {
        const storyId = (res.data as any).story_id;
        setIdStory(storyId);
        handleCloseMenuSheet();
        navigation.goBack();
        setTimeout(() => {
          navigation.navigate('BottomTabs' as any, {
            screen: 'Home'
          });
        }, 100);
      }
    } catch (error) {
      console.log('Error fetch share link to story: ' + error);
      showErrorToast('Failed to create story link');
    }
  }

  useEffect(() => {
    if (isOpen) {
      handleFetchShareLink();
    }
  }, [isOpen]);

  useEffect(() => {
    if (isCopy) {
      setIsCopy(false);
    }
  }, [reelId]);

  return (
    <ActionSheet
      height={sheetHeight}
      ref={sheetRef}
      btnClose
      title='Share'
      bg='rgba(21, 22, 35, 1)'>
      <View className='w-full mt-[18px] flex-col justify-between flex-1'>
        <View className='flex-1'>
          <SearchReels value={searchValue} handleChange={handleSearch} />
          <View className='flex-1 mt-4'>
            <FlashList
              data={users}
              estimatedItemSize={200}
              keyExtractor={item => item.id.toString()}
              ListHeaderComponent={
                <View>
                  {users && users.length === 0 && (
                    <View className='flex-col justify-center items-center mt-[42px] px-[40px]'>
                      <PersonIcon />
                      <Text className='font-sans font-normal text-sm text-gray-20 mt-3'>
                        No contacts yet
                      </Text>
                      <Text className='font-sans font-normal text-sm text-gray-20 text-center mt-3'>
                        Your contacts will appear here. Find and add new people
                        to stay in touch!
                      </Text>
                    </View>
                  )}
                </View>
              }
              showsVerticalScrollIndicator={false}
              extraData={activeUser}
              renderItem={({ item }) => (
                <TouchableOpacity
                  className='flex-row items-center justify-between my-[9px]'
                  // onPress={() => toggleActiveUser(item.id.toString())}>
                  onPress={() =>
                    setActiveUser(activeUser === item ? null : item)
                  }>
                  <View className='flex-row items-center'>
                    <UserAvatar
                      category={'GRAY'}
                      className='w-10 h-10'
                      source={{ uri: item?.profile_photo as string }}
                    />
                    <Text className='font-sans font-normal text-base text-lm-primary ml-4'>
                      {item?.nickname}
                    </Text>
                  </View>
                  <View
                    className={`w-[26px] h-[26px] rounded-full p-[6px] border ${
                      activeUser?.id === item.id
                        ? 'border-red-8'
                        : 'border-gray-21'
                    }`}>
                    {activeUser?.id === item.id && (
                      <View className='w-full h-full bg-red-8 rounded-full' />
                    )}
                  </View>
                </TouchableOpacity>
              )}
              onEndReachedThreshold={0.5}
            />
          </View>
        </View>
        {activeUser ? (
          <View className='mx-[-20px] px-4 mb-2 border-t border-gray-2 pt-4'>
            <SearchMessageReels
              value={message}
              handleChange={setMessage}
              handleSendMessage={() => handleSendMessage(activeUser, true)}
            />
            {!message && (
              <TouchableOpacity
                className='bg-red-8 rounded-2xl justify-center items-center h-[42px] mt-3'
                onPress={() => handleSendMessage(activeUser, true)}>
                <Text className='font-inter text-sm font-semibold text-lm-primary'>
                  Send
                </Text>
              </TouchableOpacity>
            )}
          </View>
        ) : (
          <View className='mx-[-20px] px-2 mb-2 border-t border-gray-2 pt-4 flex-1 max-h-[120px]'>
            {IS_IOS ? (
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                {renderButton()}
              </ScrollView>
            ) : (
              <BottomSheetScrollView
                horizontal={true}
                showsHorizontalScrollIndicator={false}>
                {renderButton()}
              </BottomSheetScrollView>
            )}
          </View>
        )}
      </View>
    </ActionSheet>
  );
}

export default ShareReels;
