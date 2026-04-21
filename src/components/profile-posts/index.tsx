import React, { useRef, useState, useEffect, useCallback } from 'react';
import {
  Text,
  View,
  Image,
  Dimensions,
  TouchableOpacity,
  Linking,
  StyleSheet
} from 'react-native';
import Video from 'react-native-video';
import { BottomSheetModal } from '@gorhom/bottom-sheet';
import ReanimatedCarousel from 'react-native-reanimated-carousel';
import { useNavigation } from '@react-navigation/native';

import UserAvatar from 'components/avatar/user';
import PostControllers from 'components/post-controllers';
import NoticeModal from 'components/NoticeModal';
import ImageWithFilters from 'components/photo-filters';
import SharePostActionSheet from 'components/share-post-action-sheet';
import SetPostPrice from 'components/set-post-price';
import MenuSheet from 'components/bottom-sheets/menu-sheet';
import MenuSheetButton, {
  MenuSheetButtonProps
} from 'components/menu-sheet-button';

import { PostData } from 'types/services/posts';

import useReactionsPost from 'services/posts/get-reactions-post';
import { deletePost } from 'services/posts/delete-post';
import { savePost } from 'services/posts/save-post';
import { unSavePost } from 'services/posts/unsave-post';
import { deleteFeedPost } from 'services/posts/delete-feed-post';
import { getProfile } from 'services/user';
import useFollow from 'services/user/use-follow';
import { addReactionToPost } from 'services/posts/add-reaction-to-post';
import { deleteReactionFromPost } from 'services/posts/delete-reaction-from-post';
import useUser from 'store/user';
import useUnfollow from 'services/user/use-unfollow';
import { pinPost } from 'services/posts/pin-post';
import { unpinPost } from 'services/posts/unpin-post';
import { reportPost } from 'services/posts/report-post';

import { IS_ANDROID } from 'lib/constants/platform';
import { timeAgo } from 'lib/utils/date';
import { showErrorToast, showSuccessToast } from 'lib/utils/toast';
import { isVideo } from 'lib/utils/is-video';
import { isMedia } from 'lib/utils/is-media';
import { isFile } from 'lib/utils/is-file';
import { parseFilters } from 'lib/utils/parse-filters';

import { MediaFile } from 'navigation/screens/add-post';
import { smileData } from 'components/post-controllers/smile-data';
import PostTagText from 'components/post-pag-text';
import ReportActionSheet from 'components/report-action-sheet';
import ViewMediaPopup from 'components/view-media-popup';
import WhoLikesActionSheet from 'components/who-likes-action-sheet';

import PointsIcon from 'assets/svgs/points.svg';
import DocumentIcon from 'assets/svgs/document.svg';
import PinIcon from 'assets/svgs/pin.svg';
import UnPinIcon from 'assets/svgs/unpin.svg';
import TrashIcon from 'assets/svgs/trash.svg';
import EditIcon from 'assets/svgs/edit.svg';
import LocationIcon from 'assets/svgs/location.svg';
import SaveIcon from 'assets/svgs/saved.svg';
import SaveFullIcon from 'assets/svgs/saved-full.svg';
import FollowIcon from 'assets/svgs/follow.svg';
import FlagIcon from 'assets/svgs/flag.svg';
import CLockIcon from 'assets/svgs/clock-sec.svg';
import FullScreenIcon from 'assets/svgs/full-screen.svg';
import { User } from 'types/base/User';
import { fetchSharePostLink } from 'services/posts/get-share-link';

interface CustomError extends Error {
  response?: {
    data?: {
      error?: string;
    };
  };
}

interface ProfilePostProps {
  item: PostData;
  refetch: () => void;
  isSave?: boolean;
  isFeed?: boolean;
  isFull?: boolean;
  handleUnPinPost?: (postId: number, section_id: number) => void;
  sectionId?: number;
  isPublic?: boolean;
  toggleFeedLike?: (value: number) => void;
  toggleFeedSavePost?: (value: number) => void;
  toggleFeedFollow?: (value: number) => void;
  toggleFeedRepost?: (value: number) => void;
  toggleFeedComents?: (value: number) => void;
  handleScrollToIndex?: () => void;
}

const { width, height } = Dimensions.get('window');
const itemWidth = width * 0.855;
const isBuy = false;

const ProfilePosts = ({
  item,
  refetch,
  isSave = false,
  isFeed = false,
  isFull = false,
  handleUnPinPost,
  sectionId,
  isPublic = false,
  toggleFeedLike,
  toggleFeedSavePost,
  toggleFeedFollow,
  toggleFeedRepost,
  handleScrollToIndex,
  toggleFeedComents
}: ProfilePostProps) => {
  const [activeFreeSlide, setActiveFreeSlide] = useState(0);
  const [activePaidSlide, setActivePaidSlide] = useState(0);
  const [activeMedia, setActiveMedia] = useState<string | null>(null);
  const [isVisibleNotice, setIsVisibleNotice] = useState(false);
  const [titleNotice, setTitleNotice] = useState('');
  const [btnNotice, setBtnNotice] = useState('');
  const sheetRef = useRef<BottomSheetModal>(null);
  const shareRef = useRef<BottomSheetModal>(null);
  const navigation = useNavigation();
  const [postShareId, setPostShareId] = useState<number | null>(null);
  const [isOpenShare, setIsOpenShare] = useState(false);
  const { data: dataReactions, refetch: refetchReactions } = useReactionsPost(
    item.id
  );
  const user = useUser(state => state.user);
  const { mutate: follow } = useFollow();
  const { mutate: unfollow } = useUnfollow();
  const [postBtns, setPostBtns] = useState<MenuSheetButtonProps[]>([]);
  const setUser = useUser(state => state.setUser);
  const menuSheetRef = useRef<BottomSheetModal>(null);
  const [showMoreTags, setShowMoreTags] = useState(false);
  const [showMoreReactions, setShowMoreReactions] = useState(false);
  const [isVisibleMediaPopup, setIsVisibleMediaPopup] = useState(false);
  const reportRef = useRef<BottomSheetModal>(null);
  const whoLikesRef = useRef<BottomSheetModal>(null);
  const [isVisibleWhoLikes, setIsVisibleWhoLikes] = useState(false);
  const [shareLink, setShareLink] = useState<string | null>(null);

  const renderItem = ({ item }: { item: PostData['post_images'][0] }) => {
    const filters = parseFilters(item.images.filters);
    const photo: MediaFile = {
      id: item.id.toString(),
      uri: item.images.image_url,
      brightness: filters.brightness,
      contrast: filters.contrast,
      saturation: filters.saturation,
      sharpness: filters.sharpness,
      rotation: filters.rotation,
      colorHue: filters.colorHue,
      height: 0,
      width: 0
    };
    return (
      <TouchableOpacity
        className='mx-[10px] min-h-[236px] rounded-full'
        onPress={e => {
          e.stopPropagation();
          handleOpenMediaPopup(item.images.image_url);
        }}>
        {isVideo(item.images.image_url) ? (
          <Video
            source={{
              uri: item.images.image_url.startsWith('http') 
                ? item.images.image_url 
                : `https://dpgpxxmt6druy.cloudfront.net/${item.images.image_url}`
            }}
            style={{
              width: '100%',
              height: '100%'
            }}
            resizeMode='cover'
            repeat
            controls={false}
            className='rounded-2xl overflow-hidden'
            volume={1}
          />
        ) : (
          <ImageWithFilters
            photo={photo}
            brightness={filters.brightness}
            contrast={filters.contrast}
            saturation={filters.saturation}
            sharpness={filters.sharpness}
            rotation={filters.rotation}
            colorHue={filters.colorHue}
            height={236}
            minHeight={236}
          />
        )}
      </TouchableOpacity>
    );
  };

  const renderBlurItem = ({ item }: { item: PostData['post_images'][0] }) => {
    return (
      <View
        className={`${
          IS_ANDROID ? 'ml-[0px] mr-[53px]' : 'ml-[27px] mr-[32px]'
        } min-h-[236px] rounded-full relative`}>
        {isVideo(item.images.image_url) ? (
          <Image
            source={require('assets/images/pause-video.webp')}
            className='h-[236px] rounded-2xl'
            resizeMode='cover'
            style={{
              width: itemWidth
            }}
            blurRadius={8}
          />
        ) : (
          <Image
            source={{ 
              uri: item.images.image_url.startsWith('http') 
                ? item.images.image_url 
                : `https://dpgpxxmt6druy.cloudfront.net/${item.images.image_url}`
            }}
            style={{
              width: itemWidth
            }}
            className='h-[236px] rounded-2xl'
            resizeMode='cover'
            blurRadius={50}
          />
        )}
      </View>
    );
  };

  function handleFollow() {
    handleMenuClose();

    const isFollowed = item?.profile_data?.is_followed;
    const changeFollowFunc = isFollowed ? unfollow : follow;

    changeFollowFunc(item?.profile_data?.user_id, {
      onSuccess: async () => {
        showSuccessToast(
          isFollowed
            ? `${item?.profile_data?.username} unfollowed`
            : `Now you are following ${item?.profile_data?.username}`
        );
        const res = await getProfile();
        if (res?.success && res?.data) {
          setUser(res.data);
        }
      },
      onError: (error: CustomError) => {
        const errorMessage = error?.response?.data?.error;
        showErrorToast(errorMessage);
      }
    });
    toggleFeedFollow && toggleFeedFollow(item.id);
  }

  useEffect(() => {
    let newBtns = [];

    if (isSave) {
      newBtns = [
        {
          icon: <TrashIcon color='rgba(113, 113, 113, 1)' />,
          text: 'Remove post',
          onPress: () => handleSaveOrUnSavePost()
        }
      ];
    } else if (isFeed) {
      if (user?.nickname === item?.profile_data?.nickname) {
        if (isFull) {
          newBtns = [
            {
              icon: <EditIcon color='rgba(113, 113, 113, 1)' width={24} />,
              text: 'Edit',
              onPress: () => {
                handleMenuClose();
                navigation.navigate('EditPost', { postId: item.id });
              }
            },
            {
              icon: item?.is_pin ? (
                <UnPinIcon />
              ) : (
                <PinIcon color='rgba(113, 113, 113, 1)' />
              ),
              text: item?.is_pin ? 'Unpin post' : 'Pin post',
              onPress: () => handlePinPost()
            },
            {
              icon: (
                <TrashIcon
                  color='rgba(113, 113, 113, 1)'
                  width={22}
                  height={22}
                />
              ),
              text: 'Remove',
              onPress: () => handleClickDeletePost()
            },
            {
              icon: item?.is_saved ? <SaveFullIcon /> : <SaveIcon />,
              text: item?.is_saved ? 'Unsave post' : 'Save post',
              onPress: () => handleSaveOrUnSavePost()
            },
            {
              icon: <CLockIcon color='#717171' />,
              text: 'Likes',
              onPress: () => {
                handleOpenWhoLikesSheet();
                handleMenuClose();
              }
            }
          ];
        } else {
          newBtns = [
            {
              icon: item?.is_saved ? <SaveFullIcon /> : <SaveIcon />,
              text: item?.is_saved ? 'Unsave post' : 'Save post',
              onPress: () => handleSaveOrUnSavePost()
            },
            {
              icon: <CLockIcon color='#717171' />,
              text: 'Likes',
              onPress: () => {
                handleOpenWhoLikesSheet();
                handleMenuClose();
              }
            },
            {
              icon: <FullScreenIcon color='#717171' />,
              text: 'Open in full screen',
              onPress: () => {
                handleRedirectToViewPost();
                handleMenuClose();
              }
            }
          ];
        }
      } else if (!isFull && isFeed) {
        newBtns = [
          {
            icon: <FlagIcon />,
            text: 'Report',
            onPress: () => handleOpenReportSheet()
          },
          {
            icon: <FollowIcon color='rgba(113, 113, 113, 1)' />,
            text: item?.profile_data?.is_followed ? 'Unfollow' : 'Follow',
            onPress: () => handleFollow()
          },
          {
            icon: item?.is_saved ? <SaveFullIcon /> : <SaveIcon />,
            text: item?.is_saved ? 'Unsave post' : 'Save post',
            onPress: () => handleSaveOrUnSavePost()
          },
          {
            icon: <CLockIcon color='#717171' />,
            text: 'Likes',
            onPress: () => {
              handleOpenWhoLikesSheet();
              handleMenuClose();
            }
          },
          {
            icon: <FullScreenIcon color='#717171' />,
            text: 'Open in full screen',
            onPress: () => {
              handleRedirectToViewPost();
              handleMenuClose();
            }
          }
        ];
      } else {
        newBtns = [
          {
            icon: <FlagIcon />,
            text: 'Report',
            onPress: () => handleOpenReportSheet()
          },
          {
            icon: <FollowIcon color='rgba(113, 113, 113, 1)' />,
            text: item?.profile_data?.is_followed ? 'Unfollow' : 'Follow',
            onPress: () => handleFollow()
          },
          {
            icon: item?.is_saved ? <SaveFullIcon /> : <SaveIcon />,
            text: item?.is_saved ? 'Unsave post' : 'Save post',
            onPress: () => handleSaveOrUnSavePost()
          },
          {
            icon: <CLockIcon color='#717171' />,
            text: 'Likes',
            onPress: () => {
              handleOpenWhoLikesSheet();
              handleMenuClose();
            }
          }
        ];
      }
    } else if (isPublic) {
      newBtns = [
        {
          icon: item?.is_saved ? <SaveFullIcon /> : <SaveIcon />,
          text: item?.is_saved ? 'Unsave post' : 'Save post',
          onPress: () => handleSaveOrUnSavePost()
        },
        {
          icon: <CLockIcon color='#717171' />,
          text: 'Likes',
          onPress: () => {
            handleOpenWhoLikesSheet();
            handleMenuClose();
          }
        },
        {
          icon: <FlagIcon />,
          text: 'Report',
          onPress: () => handleOpenReportSheet()
        },
        {
          icon: <FullScreenIcon color='#717171' />,
          text: 'Open in full screen',
          onPress: () => {
            handleRedirectToViewPost();
            handleMenuClose();
          }
        }
      ];
    } else {
      if (user?.nickname === item?.profile_data?.nickname) {
        newBtns = [
          {
            icon: <EditIcon color='rgba(113, 113, 113, 1)' width={24} />,
            text: 'Edit',
            onPress: () => {
              handleMenuClose();
              navigation.navigate('EditPost', { postId: item.id });
            }
          },
          {
            icon: item?.is_pin ? (
              <UnPinIcon />
            ) : (
              <PinIcon color='rgba(113, 113, 113, 1)' />
            ),
            text: item?.is_pin ? 'Unpin post' : 'Pin post',
            onPress: () => handlePinPost()
          },
          {
            icon: (
              <TrashIcon
                color='rgba(113, 113, 113, 1)'
                width={22}
                height={22}
              />
            ),
            text: 'Remove',
            onPress: () => handleClickDeletePost()
          },
          {
            icon: item?.is_saved ? <SaveFullIcon /> : <SaveIcon />,
            text: item?.is_saved ? 'Unsave post' : 'Save post',
            onPress: () => handleSaveOrUnSavePost()
          },
          {
            icon: <CLockIcon color='#717171' />,
            text: 'Likes',
            onPress: () => {
              handleOpenWhoLikesSheet();
              handleMenuClose();
            }
          },
          {
            icon: <FullScreenIcon color='#717171' />,
            text: 'Open in full screen',
            onPress: () => {
              handleRedirectToViewPost();
              handleMenuClose();
            }
          }
        ];
      } else {
        newBtns = [
          {
            icon: (
              <TrashIcon
                color='rgba(113, 113, 113, 1)'
                width={22}
                height={22}
              />
            ),
            text: 'Remove',
            onPress: () => handleClickDeletePost()
          },
          {
            icon: <SaveIcon />,
            text: 'Save post',
            onPress: () => handleSaveOrUnSavePost()
          },
          {
            icon: <FlagIcon />,
            text: 'Report',
            onPress: () => handleOpenReportSheet()
          },
          {
            icon: <CLockIcon color='#717171' />,
            text: 'Likes',
            onPress: () => {
              handleOpenWhoLikesSheet();
              handleMenuClose();
            }
          },
          {
            icon: <FullScreenIcon color='#717171' />,
            text: 'Open in full screen',
            onPress: () => {
              handleRedirectToViewPost();
              handleMenuClose();
            }
          }
        ];
      }
    }

    setPostBtns(newBtns);
  }, [isSave, isFeed, item]);

  const handleClickDeletePost = () => {
    handleMenuClose();

    setTitleNotice('Do you want to delete this post?');
    setBtnNotice('DELETE');
    setIsVisibleNotice(true);
  };

  const handleOpenShareSheet = useCallback((id: number) => {
    setPostShareId(id);
    setIsOpenShare(true);
    shareRef.current?.present();
    handleFetchShareLink();
  }, []);

  async function handleFetchShareLink() {
    try {
      const res = await fetchSharePostLink(item.post_id);

      if (res) {
        setShareLink(res.data.url);
      }
    } catch (e) {
      console.log('Error fetch share link: ' + e);
    }
  }

  const handleMenuPress = useCallback(() => {
    menuSheetRef.current?.present();
  }, []);

  const handleMenuClose = useCallback(() => {
    menuSheetRef.current?.dismiss();
  }, []);

  const handleDeletePost = async () => {
    handleMenuClose();

    try {
      await deletePost(item.id);
      setTitleNotice('');
      setBtnNotice('');
      setIsVisibleNotice(false);
      refetch();
      // #602 Added notification of successful post deletion
      showSuccessToast('The post has been successfully deleted');

      if (user) {
        setUser({
          ...user,
          total_posts: user.total_posts - 1
        });
      }
    } catch (error) {
      console.error('Error deleting post:', error);
    }
  };

  async function handleDeleteNotMyPost() {
    handleMenuClose();
    try {
      await deleteFeedPost(item.post_id);
      setTitleNotice('');
      setBtnNotice('');
      setIsVisibleNotice(false);
      await refetch();

      showSuccessToast('The post has been successfully deleted');
    } catch (error) {
      console.error('Error deleting post:', error);
    }
  }

  async function handleSaveOrUnSavePost() {
    handleMenuClose();

    try {
      if (item?.is_saved) {
        await unSavePost(item.post_id);
        showSuccessToast('Post removed from saved');
      } else {
        await savePost(item.post_id);
        showSuccessToast('The post was successfully saved');
      }
      refetch && refetch();
      toggleFeedSavePost && toggleFeedSavePost(item.id);
    } catch (error) {
      console.error('Error save post:', error);
    }
  }

  async function handleAddReactionToPost(smile: string) {
    try {
      const data = {
        post_id: item.id,
        reaction: smile
      };
      await addReactionToPost(data);
      await refetchReactions();
    } catch (e) {
      console.error('Error add reaction: ' + e);
    }
  }

  async function handleDeleteReactionToPost() {
    try {
      await deleteReactionFromPost(item.id);
      await refetchReactions();
    } catch (e) {
      console.error('Error delete reaction: ' + e);
    }
  }

  function handleClickReaction(clickSmile: string) {
    if (dataReactions && clickSmile === dataReactions.my_reaction) {
      handleDeleteReactionToPost();
    } else {
      handleAddReactionToPost(clickSmile);
    }
  }

  const freeImages = item.post_images.filter(
    image =>
      !image.images.is_paid &&
      image?.images?.payment_data?.price === null &&
      isMedia(image.images.image_url)
  );

  function handleRedirectToProfile() {
    if (user?.user_id === item?.profile_data?.user_id) {
      navigation.navigate('MyProfile', {
        screen: 'Profile',
        params: { sentContactEmail: false }
      });
    } else {
      navigation.navigate('PublicProfile', {
        screen: 'Profile',
        params: {
          id: item?.profile_data?.user_id
        }
      });
    }
  }

  const handleOpenReportSheet = useCallback(() => {
    reportRef.current?.present();
  }, []);

  const handleCloseReportSheet = useCallback(() => {
    if (reportRef?.current) {
      reportRef.current.dismiss();
    }
  }, []);

  const handleOpenWhoLikesSheet = useCallback(() => {
    whoLikesRef.current?.present();
    setIsVisibleWhoLikes(!isVisibleWhoLikes);
  }, []);

  async function handleSendReport(reason: string) {
    if (reason && item?.id) {
      try {
        const data = {
          content_type: 'POST',
          content_id: item?.id,
          report: reason
        };
        await reportPost(data);
        showSuccessToast('Report successfully sent');
        handleMenuClose();
        handleCloseReportSheet();
      } catch (e) {
        console.log('Error send report: ' + e);
      }
    }
  }

  async function handlePinPost() {
    try {
      if (item?.is_pin) {
        await unpinPost(item?.post_id);
        showSuccessToast('The post has been successfully unpinned');
      } else {
        const res = await pinPost(item?.post_id);

        if (res?.status_code === 409 && res?.detail === 'ReachedPinLimit') {
          showErrorToast('You have reached the pin limit');
        } else {
          showSuccessToast('The post has been successfully pinned');
        }
      }

      handleMenuClose();
      refetch();
    } catch (e) {
      console.log(`Error ${item?.is_pin ? 'unpin' : 'pin'} post: ${e}`);
    }
  }

  function handleRedirectToProfileUser(user_id: string) {
    if (user?.user_id === user_id) {
      navigation.navigate('MyProfile', {
        screen: 'Profile',
        params: { sentContactEmail: false }
      });
    } else {
      navigation.navigate('PublicProfile', {
        screen: 'Profile',
        params: {
          id: user_id
        }
      });
    }
  }

  function handleClickHashtag(hashtag: string) {
    navigation.navigate('UsersSearch', { hashtag });
  }

  function handleRedirectToViewPost() {
    if (item?.post_id) {
      navigation.navigate('Post', { postId: item?.post_id as unknown as string });
    }
  }

  function handleOpenMediaPopup(url: string) {
    // Ensure the URL has the proper CloudFront prefix for consistency
    console.log('Original url from post data:', url);
    console.log('URL type:', typeof url);
    console.log('URL length:', url?.length);
    
    // Check if URL is valid
    if (!url || typeof url !== 'string' || url.trim() === '') {
      console.log('Invalid URL provided:', url);
      return;
    }
    
    let fullUrl = url.trim();
    
    // If URL doesn't start with http, add CloudFront prefix
    if (!fullUrl.startsWith('http')) {
      // Remove any leading slash if present
      const cleanUrl = fullUrl.startsWith('/') ? fullUrl.substring(1) : fullUrl;
      fullUrl = `https://dpgpxxmt6druy.cloudfront.net/${cleanUrl}`;
    }
    
    console.log('Constructed fullUrl for popup:', fullUrl);
    console.log('URL type check - starts with http:', fullUrl.startsWith('http'));
    console.log('URL length:', fullUrl.length);
    
    setActiveMedia(fullUrl);
    setIsVisibleMediaPopup(true);
  }

  function handleCloseMediaPopup() {
    setIsVisibleMediaPopup(false);
    setActiveMedia(null);
  }

  return (
    <View>
      <TouchableOpacity 
        className='relative py-4 bg-dm-primary border border-brdr-primary-dm rounded-2xl overflow-hidden my-2'
        onPress={() => {
          // Handle post click to show media popup
          console.log('Post clicked, item.post_images:', item.post_images);
          console.log('Post ID:', item.id);
          console.log('Post caption:', item.caption);
          
          if (item.post_images && item.post_images.length > 0) {
            const firstImage = item.post_images[0];
            console.log('First image:', firstImage);
            if (firstImage && firstImage.images && firstImage.images.image_url) {
              console.log('Image URL to pass:', firstImage.images.image_url);
              handleOpenMediaPopup(firstImage.images.image_url);
            } else {
              console.log('No valid image URL found in first image');
              console.log('First image structure:', JSON.stringify(firstImage, null, 2));
            }
          } else {
            console.log('No post images found for this post');
            console.log('Post structure:', JSON.stringify(item, null, 2));
          }
        }}
        activeOpacity={0.8}
      >
        <View className='flex flex-row items-center justify-between px-3'>
          <TouchableOpacity
            className='flex flex-row items-center'
            activeOpacity={1}
            onPress={(e) => {
              e.stopPropagation();
              handleRedirectToProfile();
            }}>
            {item?.profile_data?.profile_photo ? (
              <UserAvatar
                category={'GRAY'}
                className='w-11 h-11'
                source={{ uri: item?.profile_data?.profile_photo }}
              />
            ) : (
              <View className='w-11 h-11 rounded-full bg-gray-3'></View>
            )}
            <View className='ml-[10px]'>
              <Text className='font-inter text-sm font-normal text-txt-dm-primary'>
                {item?.profile_data?.nickname}
              </Text>
              <Text className='font-inter text-xs font-normal text-gray-6 mt-2'>
                {timeAgo(item.created)}
              </Text>
            </View>
          </TouchableOpacity>
          <View className='relative flex flex-row items-center'>
            <TouchableOpacity
              onPress={(e) => {
                e.stopPropagation();
                handleMenuPress();
              }}
              className={`${item.location && 'ml-2'}`}>
              <PointsIcon color='rgba(205, 208, 219, 0.5)' />
            </TouchableOpacity>
          </View>
        </View>
        <PostTagText
          item={item}
          handleRedirectToProfileUser={handleRedirectToProfileUser}
        />
        <View>
          {freeImages.length > 0 && (
            <View className='h-[236px]'>
              {freeImages.length === 1 ? (
                <View>{freeImages[0] && renderItem({ item: freeImages[0] })}</View>
              ) : (
                <ReanimatedCarousel
                  data={freeImages}
                  renderItem={renderItem}
                  width={width}
                  height={236}
                  onSnapToItem={index => setActiveFreeSlide(index)}
                  scrollAnimationDuration={250}
                  loop={false}
                  style={{ marginTop: 20 }}
                />
              )}
            </View>
          )}
          {/* {freeImages.length > 1 && (
            <View className='w-[50px] h-[30px] bg-dm-secondary border border-blue-5 rounded-3xl absolute top-[14px] left-[24px] justify-center items-center'>
              <Text className='text-sm font-bold text-txt-dm-primary pb-[3px]'>
                {activeFreeSlide + 1}/{freeImages.length}
              </Text>
            </View>
          )} */}
        </View>
        <View className='flex flex-col ml-0 mt-[-10px]'>
          {item.post_images
            .filter(
              image =>
                !image.images.is_paid &&
                image?.images?.payment_data?.price === null &&
                isFile(image.images.image_url)
            )
            .map((image, index) => (
              <TouchableOpacity
                key={index}
                className='flex flex-row items-center mt-6 ml-4'
                onPress={() => Linking.openURL(image.images.image_url)}>
                <DocumentIcon />
                <View className='ml-3'>
                  <Text className='font-inter text-sm font-normal text-txt-dm-primary'>
                    {`${
                      image.images.image_url.split('/').pop()?.split('.')[0]
                    }.${image.images.image_url.split('.').pop()}` ||
                      'Unknown File'}
                  </Text>
                  <Text className='font-inter text-xs font-normal text-gray-6 mt-1'>
                    {`${image.images.image_url
                      .split('.')
                      .pop()
                      ?.toUpperCase()} File`}
                  </Text>
                </View>
              </TouchableOpacity>
            ))}
        </View>
        {/* <View>
          <TouchableOpacity
            // onPress={() => (isBuy ? {} : setIsModalVisible(true))}
            disabled={isBuy}>
            {item.paid_caption && (
              <View className='px-4'>
                {isBuy ? (
                  <Text className='text-sm font-bold text-txt-dm-primary mt-3'>
                    {item.paid_caption}
                  </Text>
                ) : (
                  <Image
                    source={require('assets/images/paidText.png')}
                    className='w-full h-[50px] mt-3'
                  />
                )}
              </View>
            )}
          </TouchableOpacity>
        </View>
        <View>
          <TouchableOpacity
            // onPress={() => (isBuy ? {} : setIsModalVisible(true))}
            disabled={isBuy}
            activeOpacity={1}
            style={{
              minHeight:
                item.post_images.filter(
                  image =>
                    image.images.is_paid &&
                    image?.images.payment_data?.price !== null
                ).length > 0
                  ? 236
                  : 0
            }}>
            <View
              className={`flex-1 relative overflow-hidden rounded-2xl ${
                IS_ANDROID ? 'mx-[10px]' : 'ml-[-15px]'
              }`}>
              {item.post_images.filter(
                image =>
                  image.images.is_paid &&
                  image?.images.payment_data?.price !== null
              ).length > 0 && (
                <ReanimatedCarousel
                  data={item.post_images
                    .filter(
                      image =>
                        image.images.is_paid &&
                        image?.images.payment_data?.price !== null &&
                        isMedia(image.images.image_url)
                    )
                    .map(image => image)}
                  renderItem={renderBlurItem}
                  panGestureHandlerProps={{
                    activeOffsetX: [-10, 10]
                  }}
                  width={width}
                  height={236}
                  onSnapToItem={index => setActivePaidSlide(index)}
                  scrollAnimationDuration={250}
                  loop={false}
                  style={{
                    zIndex: -10,
                    marginTop: 20
                  }}
                />
              )}
            </View>
          </TouchableOpacity>
        </View> */}
        {isBuy ? (
          <View className='flex flex-col ml-0'>
            {item.post_images
              .filter(
                image =>
                  image.images.is_paid &&
                  image?.images.payment_data?.price !== null &&
                  isFile(image.images.image_url)
              )
              .map((image, index) => (
                <View key={index} className='flex flex-col mt-6 ml-4'>
                  <DocumentIcon />
                  <View className='ml-3'>
                    <Text className='font-inter text-sm font-normal text-txt-dm-primary'>
                      {`${
                        image.images.image_url.split('/').pop()?.split('.')[0]
                      }.${image.images.image_url.split('.').pop()}` ||
                        'Unknown File'}
                    </Text>
                    <Text className='font-inter text-xs font-normal text-gray-6 mt-1'>
                      {`${image.images.image_url
                        .split('.')
                        .pop()
                        ?.toUpperCase()} File`}
                    </Text>
                  </View>
                </View>
              ))}
          </View>
        ) : (
          <View className='flex flex-row items-center ml-0'>
            {item.post_images
              .filter(
                image =>
                  image.images.is_paid &&
                  image?.images.payment_data?.price !== null &&
                  isFile(image.images.image_url)
              )
              .map((_, index) => (
                <TouchableOpacity
                  className='flex flex-row items-center mt-2 ml-2'
                  key={index}
                  // onPress={() => (isBuy ? {} : setIsModalVisible(true))}
                >
                  <Image
                    source={require('assets/images/paid-file.png')}
                    className='w-[47px] h-[47px]'
                  />
                  <Image
                    source={require('assets/images/paid-text.png')}
                    className='w-[128px] h-[47px]'
                  />
                </TouchableOpacity>
              ))}
          </View>
        )}
        {item?.hashtags?.length > 0 && (
          <View className='flex-row items-center flex-wrap mx-4 mt-5'>
            {(showMoreTags ? item?.hashtags : item?.hashtags?.slice(0, 3))?.map(
              (hashtag, index) => (
                <TouchableOpacity
                  className='flex flex-row mr-1 rounded items-center'
                  key={index}
                  onPress={() => handleClickHashtag(hashtag)}>
                  <Text
                    key={index}
                    className='mr-1 text-sm font-int-medium font-normal text-blue-4'>
                    #{hashtag}
                  </Text>
                </TouchableOpacity>
              )
            )}
            {item?.hashtags?.length > 3 && (
              <TouchableOpacity
                onPress={() => {
                  setShowMoreTags(pre => !pre);

                  if (showMoreTags) {
                    handleScrollToIndex?.();
                  }
                }}
                className='flex flex-row rounded items-center bg-blue-9 px-2 py-0.5'>
                <Text className='text-[13px] font-int-medium font-normal text-txt-dm-primary'>
                  +{' '}
                  {showMoreTags
                    ? 'show less'
                    : `${item?.hashtags?.length - 3} more`}
                </Text>
              </TouchableOpacity>
            )}
          </View>
        )}
        {item.location && (
          <View
            className={`flex-row items-center px-3 ${
              freeImages.length > 0 ? 'mt-5' : 'mt-2'
            }`}>
            <View className='w-[30px] h-[30px] bg-gray-2 flex items-center justify-center rounded-lg'>
              <LocationIcon color='white' width={16} height={16} />
            </View>
            <View className='ml-2 flex-col items-start '>
              {item?.location?.country && item?.location?.city && (
                <Text
                  className='font-inter text-xs font-normal text-gray-6 pr-10 whitespace-normal'
                  numberOfLines={1}
                  ellipsizeMode='tail'>
                  {item?.location?.country && item?.location?.country}
                  {item?.location?.city && `, ${item?.location?.city}`}
                </Text>
              )}
              <Text
                className='font-inter text-xs font-normal text-gray-6 pr-10 whitespace-normal'
                numberOfLines={1}
                ellipsizeMode='tail'>
                {item?.location?.name && item?.location?.name}
              </Text>
            </View>
          </View>
        )}
        <PostControllers
          st='mt-5'
          post={item}
          isFeed={isFeed}
          handleAddReactionToPost={handleAddReactionToPost}
          handleShare={handleOpenShareSheet}
          toggleFeedLike={toggleFeedLike}
          toggleFeedComents={toggleFeedComents}
        />
        <View
          className='flex-row items-center mt-3 mx-4 flex-wrap'
          style={{
            gap: 8
          }}>
          {(showMoreReactions
            ? dataReactions?.reactions
            : dataReactions?.reactions?.slice(0, 4)
          )?.map((item, index) => (
            <TouchableOpacity
              key={index}
              className={`p-1 rounded-md ${
                dataReactions?.my_reaction &&
                smileData.includes(dataReactions.my_reaction) &&
                item.reaction === dataReactions.my_reaction &&
                'bg-gray-3'
              }`}
              onPress={() => handleClickReaction(item.reaction)}>
              <Text className='font-inter text-sm font-normal text-lm-primary'>
                {item?.reaction} {item?.reaction_count}
              </Text>
            </TouchableOpacity>
          ))}
          {dataReactions && dataReactions?.reactions?.length > 5 && (
            <TouchableOpacity
              onPress={() => {
                setShowMoreReactions(pre => !pre);

                if (showMoreReactions) {
                  handleScrollToIndex?.();
                }
              }}
              className='flex flex-row rounded items-center bg-blue-9 px-2 py-0.5'>
              <Text className='text-[13px] font-int-medium font-normal text-txt-dm-primary'>
                +{' '}
                {showMoreReactions
                  ? 'show less'
                  : `${
                      dataReactions && dataReactions?.reactions?.length - 5
                    } more`}
              </Text>
            </TouchableOpacity>
          )}
        </View>
      </TouchableOpacity>
      {/* <ModalWantByPost
        isModalVisible={isModalVisible}
        setIsModalVisible={setIsModalVisible}
      /> */}
      <NoticeModal
        isOpen={isVisibleNotice}
        setIsOpen={setIsVisibleNotice}
        title={titleNotice}
        btnText={btnNotice}
        handleBtnClick={
          item?.profile_data?.nickname === user?.nickname
            ? handleDeletePost
            : handleDeleteNotMyPost
        }
        type='bad'
      />
      <SetPostPrice sheetRef={sheetRef} />
      <SharePostActionSheet
        sheetRef={shareRef}
        id={postShareId}
        isOpen={isOpenShare}
        isFeed={isFeed}
        photoLink={item?.post_images[0]?.images?.image_url || ''}
        toggleFeedRepost={toggleFeedRepost}
        shareId={item.post_id}
        refetch={refetch}
        customLink={shareLink}
      />
      <MenuSheet ref={menuSheetRef} height={postBtns.length * 50}>
        {postBtns.map(btn => (
          <MenuSheetButton
            key={btn.text}
            icon={btn.icon}
            text={btn.text}
            onPress={btn.onPress}
          />
        ))}
      </MenuSheet>
      <ReportActionSheet
        sheetRef={reportRef}
        handleSendReport={handleSendReport}
      />
      {isVisibleMediaPopup && activeMedia && activeMedia.trim() !== '' && (
        <ViewMediaPopup
          isOpen={isVisibleMediaPopup}
          setIsOpen={handleCloseMediaPopup}
          media={activeMedia as string}
          user={item.profile_data as unknown as User}
          isPost
        />
      )}
      <WhoLikesActionSheet
        sheetRef={whoLikesRef}
        postId={item?.post_id}
        setIsVisibleWhoLikes={setIsVisibleWhoLikes}
        isVisibleWhoLikes={isVisibleWhoLikes}
      />
    </View>
  );
};

export default ProfilePosts;
