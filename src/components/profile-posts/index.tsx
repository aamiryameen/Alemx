import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Dimensions,
  Image,
  Modal,
  StyleSheet,
  Text,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View
} from 'react-native';
import Video from 'react-native-video';
import { BlurView } from '@react-native-community/blur';
import { BottomSheetModal } from '@gorhom/bottom-sheet';
import ReanimatedCarousel from 'react-native-reanimated-carousel';
import { useNavigation } from '@react-navigation/native';

import { MyProfileStackScreenProps } from 'types/navigation';
import { PostData } from 'types/services/posts';

import UserAvatar from 'components/avatar/user';
import PostControllers from 'components/post-controllers';
import PopupButtons, { PopupButtonsData } from 'components/popup-buttons';
import NoticeModal from 'components/NoticeModal';
import ActionSheet from 'components/bottom-sheets/action-sheet';
import TogglePrice from 'components/toggle-price';
import ImageWithFilters from 'components/photo-filters';
import SelectPinSections from 'components/select-pin-sections';
import SharePostActionSheet from 'components/share-post-action-sheet';

import { deletePost } from 'services/posts/delete-post';
import { savePost } from 'services/posts/save-post';
import { unSavePost } from 'services/posts/unsave-post';

import { IS_ANDROID } from 'lib/constants/platform';
import { timeAgo } from 'lib/utils/date';

import { MediaFile } from 'navigation/screens/add-post';

import PointsIcon from 'assets/svgs/points.svg';
import DocumentIcon from 'assets/svgs/document.svg';
import PinIcon from 'assets/svgs/pin.svg';
import UnPinIcon from 'assets/svgs/unpin.svg';
import TrashIcon from 'assets/svgs/trash.svg';
import MoneyIcon from 'assets/svgs/money.svg';
import ShareIcon from 'assets/svgs/share-story.svg';
import ArchiveIcon from 'assets/svgs/archive.svg';
import DownloadIcon from 'assets/svgs/download.svg';
import EditIcon from 'assets/svgs/edit.svg';
import LocationIcon from 'assets/svgs/location.svg';
import SaveIcon from 'assets/svgs/saved.svg';
import GroupPeopleIcon from 'assets/svgs/group-people.svg';
import FollowIcon from 'assets/svgs/follow.svg';
import useReactionsPost, {
  ReactionPostItem
} from 'services/posts/get-reactions-post';
import { smileData } from 'components/post-controllers/smile-data';
import { addReactionToPost } from 'services/posts/add-reaction-to-post';
import { deleteReactionFromPost } from 'services/posts/delete-reaction-from-post';
import useUser from 'store/user';
import { deleteFeedPost } from 'services/posts/delete-feed-post';
import useFollow from 'services/user/use-follow';
import { showErrorToast, showSuccessToast } from 'lib/utils/toast';

const ProfilePosts = ({
  item,
  refetch,
  isSave = false,
  isPin = false,
  isFeed = false,
  handleUnPinPost,
  sectionId,
  isPublic = false,
  toggleFeedLike
}: {
  item: PostData;
  refetch: () => void;
  isSave?: boolean;
  isPin?: boolean;
  isFeed?: boolean;
  handleUnPinPost?: (postId: number, section_id: number) => void;
  sectionId?: number;
  isPublic?: boolean;
  toggleFeedLike?: (value: number) => void;
}) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [activeFreeSlide, setActiveFreeSlide] = useState<number>(0);
  const [activePaidSlide, setActivePaidSlide] = useState<number>(0);
  const quantity = 80;
  const { width } = Dimensions.get('window');
  const itemWidth = width * 0.875;
  const truncatedText =
    item.caption.length > quantity
      ? item.caption.substring(0, quantity) + '...'
      : item.caption;
  const [isModalVisible, setIsModalVisible] = useState<boolean>(false);
  const [isVisibleNotice, setIsVisibleNotice] = useState<boolean>(false);
  const [titleNotice, setTitleNotice] = useState<string>('');
  const [btnNotice, setBtnNotice] = useState<string>('');
  const sheetRef = useRef<BottomSheetModal>(null);
  const pinRef = useRef<BottomSheetModal>(null);
  const shareRef = useRef<BottomSheetModal>(null);
  const [price, setPrice] = useState<number>(0);
  const isBuy = false;
  const navigation = useNavigation();
  const [postShareId, setPostShareId] = useState<number | null>(null);
  const [isOpenShare, setIsOpenShare] = useState(false);
  const { data: dataReactions, refetch: refetchReactions } = useReactionsPost(
    item.id
  );
  const user = useUser(state => state.user);
  const { mutate: follow } = useFollow();
  const [activeMenuId, setActiveMenuId] = useState<number | null>(null);

  const isVideo = (item: string) => {
    const isVideoExtension = item
      ? ['.mp4', '.mov', '.avi', '.mkv', '.webm', '.flv'].some(ext =>
          item.endsWith(ext)
        )
      : false;

    return isVideoExtension;
  };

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
      <View
        className={`${
          IS_ANDROID ? 'ml-[0px] mr-[53px]' : 'ml-[27px] mr-[32px]'
        } min-h-[236px] rounded-full`}>
        {isVideo(item.images.image_url) ? (
          <Video
            source={{ uri: item.images.image_url }}
            style={{
              width: itemWidth,
              height: '100%'
            }}
            resizeMode='cover'
            repeat
            controls={false}
            className='rounded-2xl overflow-hidden'
            volume={0}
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
      </View>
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
            className={`h-[236px] rounded-2xl`}
            resizeMode='cover'
            style={{
              width: itemWidth
            }}
            blurRadius={8}
          />
        ) : (
          <Image
            source={{ uri: item.images.image_url }}
            style={{
              width: itemWidth
            }}
            className={`h-[236px] rounded-2xl`}
            resizeMode='cover'
            blurRadius={50}
          />
        )}
      </View>
    );
  };

  const [postBtns, setPostBtns] = useState<PopupButtonsData[]>([]);

  function handleFollow() {
    // follow(userId, {
    //   onSuccess: async () => {
    //     showSuccessToast(`Now you are following ${username}`)
    //     const res = await getProfile();
    //     if (res?.success && res?.data) {
    //       setUser(res.data);
    //     }
    //   },
    //   onError: error => {
    //     // @ts-ignore
    //     const errorMessage = error?.response?.data?.error;
    //     showErrorToast(errorMessage);
    //   },
    // });
  }

  useEffect(() => {
    let newBtns: PopupButtonsData[] = [];

    if (isSave) {
      newBtns = [
        {
          icon: <TrashIcon color='rgba(113, 113, 113, 1)' />,
          text: 'Remove post',
          handleClick: () => handleUnSavePost()
        }
      ];
    } else if (isPin) {
      newBtns = [
        {
          icon: <UnPinIcon color='rgba(113, 113, 113, 1)' />,
          text: 'Unpin post',
          handleClick: () =>
            handleUnPinPost && handleUnPinPost(item.id, sectionId as number)
        }
      ];
    } else if (isFeed) {
      if (user?.nickname === item?.profile_data?.nickname) {
        newBtns = [
          {
            icon: <SaveIcon color='rgba(113, 113, 113, 1)' />,
            text: 'Save post',
            handleClick: () => handleSavePost()
          },
          {
            icon: <PinIcon color='rgba(113, 113, 113, 1)' />,
            text: 'Pin post',
            handleClick: () => handleOpenPinSheet()
          }
        ];
      } else {
        newBtns = [
          // {
          //   icon: <GroupPeopleIcon color='rgba(113, 113, 113, 1)' />,
          //   text: 'Add to my network',
          //   handleClick: () => {}
          // },
          {
            icon: <FollowIcon color='rgba(113, 113, 113, 1)' />,
            text: 'Follow',
            handleClick: () => {}
          },
          {
            icon: <SaveIcon color='rgba(113, 113, 113, 1)' />,
            text: 'Save post',
            handleClick: () => handleSavePost()
          },
          {
            icon: <PinIcon color='rgba(113, 113, 113, 1)' />,
            text: 'Pin post',
            handleClick: () => handleOpenPinSheet()
          }
          // {
          //   icon: <DownloadIcon color='rgba(113, 113, 113, 1)' />,
          //   text: 'Download',
          //   handleClick: () => {}
          // }
        ];
      }
    } else if (isPublic) {
      newBtns = [
        {
          icon: <SaveIcon color='rgba(113, 113, 113, 1)' />,
          text: 'Save post',
          handleClick: () => handleSavePost()
        }
      ];
    } else {
      if (user?.nickname === item?.profile_data?.nickname) {
        newBtns = [
          {
            icon: <EditIcon color='rgba(113, 113, 113, 1)' width={24} />,
            text: 'Edit',
            handleClick: () => {
              setActiveMenuId(null);
              //@ts-ignore
              navigation.navigate('EditPostScreen', {
                postId: item.id,
                refetch
              });
            }
          },
          {
            icon: <PinIcon color='rgba(113, 113, 113, 1)' />,
            text: 'Pin post',
            handleClick: () => handleOpenPinSheet()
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
            handleClick: () => handleClickDeletePost()
          },
          // {
          //   icon: <MoneyIcon color='#717171' />,
          //   text: 'Set price',
          //   handleClick: () => handleOpenSheet()
          // },
          {
            icon: <SaveIcon />,
            text: 'Save post',
            handleClick: () => handleSavePost()
          }
        ];
      } else {
        newBtns = [
          {
            icon: <PinIcon color='rgba(113, 113, 113, 1)' />,
            text: 'Pin post',
            handleClick: () => handleOpenPinSheet()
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
            handleClick: () => handleClickDeletePost()
          },
          {
            icon: <SaveIcon />,
            text: 'Save post',
            handleClick: () => handleSavePost()
          }
        ];
      }
    }

    setPostBtns(newBtns);
  }, [isSave, isPin, isFeed, item]);

  const handleClickDeletePost = () => {
    setTitleNotice('You are going to delete your post. Are you sure?');
    setBtnNotice('DELETE');
    setActiveMenuId(null);
    setIsVisibleNotice(true);
  };

  const handleOpenSheet = useCallback(() => {
    sheetRef.current?.present();
    setActiveMenuId(null);
  }, []);

  const handleOpenPinSheet = useCallback(() => {
    pinRef.current?.present();
    setActiveMenuId(null);
  }, []);

  const handleOpenShareSheet = useCallback((id: number) => {
    setPostShareId(id);
    setIsOpenShare(true);
    shareRef.current?.present();
    setActiveMenuId(null);
  }, []);

  const handleCloseSheet = useCallback(() => {
    sheetRef.current?.dismiss();
  }, []);

  const handleChangePrice = (newValue: string) => {
    const numericValue = parseFloat(newValue.replace(/[^0-9.]/g, ''));
    if (!isNaN(numericValue)) {
      setPrice(numericValue);
    } else {
      setPrice(0);
    }
  };

  const handlePlusOrMinus = (operation: '+' | '-') => {
    setPrice(
      operation === '+'
        ? price + 5
        : operation === '-' && price > 5
        ? price - 5
        : price
    );
  };

  const isMedia = (url: string) => {
    const imageExtensions = /\.(jpg|jpeg|png|gif|bmp|webp)$/i;
    const videoExtensions = /\.(mp4|mov|avi|wmv|flv|mkv|webm|ogg)$/i;

    return imageExtensions.test(url) || videoExtensions.test(url);
    // const imageExtensions = /\.(jpg|jpeg|png|gif|bmp|webp)$/i;
    // return imageExtensions.test(url);
  };

  const isFile = (url: string) => {
    const fileExtensions = /\.(pdf|docx|xlsx|txt)$/i;
    return fileExtensions.test(url);
  };

  const handleActiveMenu = (id: number) => {
    setActiveMenuId(id === activeMenuId ? null : id);
  };

  const handleDeletePost = async () => {
    try {
      const response = await deletePost(item.id);
      setTitleNotice('');
      setBtnNotice('');
      setActiveMenuId(null);
      setIsVisibleNotice(false);
      refetch();
    } catch (error) {
      console.error('Error deleting post:', error);
    }
  };

  async function handleDeleteNotMyPost() {
    try {
      await deleteFeedPost(item.id);
      setTitleNotice('');
      setBtnNotice('');
      setActiveMenuId(null);
      setIsVisibleNotice(false);
      await refetch();
    } catch (error) {
      console.error('Error deleting post:', error);
    }
  }

  const handleSavePost = async () => {
    try {
      await savePost(item.id);
      setActiveMenuId(null);
      refetch();
    } catch (error) {
      console.error('Error save post:', error);
    }
  };

  const handleUnSavePost = async () => {
    try {
      await unSavePost(item.id);

      setActiveMenuId(null);
      refetch && refetch();
    } catch (error) {
      console.error('Error remove post:', error);
    }
  };

  const parseFilters = (filterString: string | null) => {
    if (!filterString) {
      return {
        brightness: 1,
        contrast: 1,
        saturation: 1,
        sharpness: 0,
        rotation: 0,
        colorHue: 0
      };
    }

    try {
      const validJsonString = filterString.replace(/'/g, '"');
      const filters = JSON.parse(validJsonString);

      return {
        brightness: filters.brightness ?? 1,
        contrast: filters.contrast ?? 1,
        saturation: filters.saturation ?? 1,
        sharpness: filters.sharpness ?? 0,
        rotation: filters.rotation ?? 0,
        colorHue: filters.colorHue ?? 0
      };
    } catch (error) {
      console.error('Failed to parse filters:', filterString, error);
      return {
        brightness: 1,
        contrast: 1,
        saturation: 1,
        sharpness: 0,
        rotation: 0,
        colorHue: 0
      };
    }
  };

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
    //@ts-ignore
    if (dataReactions && clickSmile === dataReactions.my_reaction) {
      handleDeleteReactionToPost();
    } else {
      handleAddReactionToPost(clickSmile);
    }
  }

  return (
    <TouchableOpacity activeOpacity={1} onPress={() => setActiveMenuId(null)}>
      <View className='relative py-4 bg-dm-primary border border-brdr-primary-dm rounded-2xl overflow-hidden my-2'>
        <View className='flex flex-row items-center justify-between px-3'>
          <View className='flex flex-row items-center'>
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
                {item?.profile_data?.username}
              </Text>
              <Text className='font-inter text-xs font-normal text-gray-6 mt-2'>
                {timeAgo(item.updated)}
              </Text>
            </View>
          </View>
          <View className='relative flex flex-row items-center'>
            {item.location && (
              <View className='flex-row items-center max-w-[155px]'>
                <LocationIcon color='rgba(113, 113, 113, 1)' />
                <Text className='font-inter text-xs font-normal text-gray-6 pr-4 whitespace-normal'>
                  {item?.location?.city}
                </Text>
              </View>
            )}
            <TouchableOpacity onPress={() => handleActiveMenu(item.id)}>
              <PointsIcon color='rgba(205, 208, 219, 0.5)' />
            </TouchableOpacity>
          </View>
        </View>
        <TouchableOpacity
          onPress={() => setIsExpanded(!isExpanded)}
          disabled={item.caption.length <= quantity}
          className={`mt-5 px-3 ${
            item.caption && (IS_ANDROID ? 'mb-3' : 'mb-5')
          }`}>
          <Text className='items-center font-inter text-sm font-normal text-txt-dm-primary'>
            {isExpanded || item.caption.length <= quantity
              ? item.caption
              : truncatedText}
            {item.caption.length > quantity && (
              <Text className='items-center font-inter text-sm font-normal text-blue-4 whitespace-nowrap'>
                {isExpanded ? ' Hide Text' : ' Read More'}
              </Text>
            )}
          </Text>
        </TouchableOpacity>
        <View
          style={{
            minHeight:
              item.post_images.filter(
                image =>
                  !image.images.is_paid &&
                  image?.images?.payment_data?.price === null
              ).length > 0
                ? 236
                : 'auto'
          }}>
          {IS_ANDROID ? (
            <View className='flex-1 relative overflow-hidden rounded-2xl mx-[10px]'>
              {item.post_images.filter(
                image =>
                  !image.images.is_paid &&
                  image?.images?.payment_data?.price === null
              ).length > 0 && (
                <ReanimatedCarousel
                  data={item.post_images
                    .filter(
                      image =>
                        !image.images.is_paid &&
                        image?.images?.payment_data?.price === null &&
                        isMedia(image.images.image_url)
                    )
                    .map(image => image)}
                  renderItem={renderItem}
                  width={width}
                  height={236}
                  onSnapToItem={index => setActiveFreeSlide(index)}
                  scrollAnimationDuration={250}
                  loop={false}
                />
              )}
              {item.post_images.filter(
                image =>
                  !image.images.is_paid &&
                  image?.images?.payment_data?.price === null &&
                  isMedia(image.images.image_url)
              ).length > 1 && (
                <View className='w-[50px] h-[30px] bg-dm-secondary border border-blue-5 rounded-3xl absolute top-[14px] left-[14px] justify-center items-center'>
                  <Text className='text-sm font-bold text-txt-dm-primary pb-[3px]'>
                    {activeFreeSlide + 1}/
                    {
                      item.post_images.filter(
                        image =>
                          !image.images.is_paid &&
                          image?.images?.payment_data?.price === null &&
                          isMedia(image.images.image_url)
                      ).length
                    }
                  </Text>
                </View>
              )}
            </View>
          ) : (
            <View className='flex-1 ml-[-15px] relative'>
              {item.post_images.filter(
                image =>
                  !image.images.is_paid &&
                  image?.images?.payment_data?.price === null
              ).length > 0 && (
                <ReanimatedCarousel
                  data={item.post_images
                    .filter(
                      image =>
                        !image.images.is_paid &&
                        image?.images?.payment_data?.price === null &&
                        isMedia(image.images.image_url)
                    )
                    .map(image => image)}
                  renderItem={renderItem}
                  width={width}
                  height={236}
                  onSnapToItem={index => setActiveFreeSlide(index)}
                  scrollAnimationDuration={250}
                  loop={false}
                />
              )}
              {item.post_images.filter(
                image =>
                  !image.images.is_paid &&
                  image?.images?.payment_data?.price === null &&
                  isMedia(image.images.image_url)
              ).length > 1 && (
                <View className='w-[50px] h-[30px] bg-dm-secondary border border-blue-5 rounded-3xl absolute top-[14px] left-[43px] justify-center items-center'>
                  <Text className='text-sm font-bold text-txt-dm-primary pb-[3px]'>
                    {activeFreeSlide + 1}/
                    {
                      item.post_images.filter(
                        image =>
                          !image.images.is_paid &&
                          image?.images?.payment_data?.price === null &&
                          isMedia(image.images.image_url)
                      ).length
                    }
                  </Text>
                </View>
              )}
            </View>
          )}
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
              <View
                key={index}
                className='flex flex-row items-center mt-6 ml-4'>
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
        <View>
          {IS_ANDROID ? (
            <TouchableOpacity
              onPress={() => (isBuy ? {} : setIsModalVisible(true))}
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
          ) : (
            <TouchableOpacity
              onPress={() => (isBuy ? {} : setIsModalVisible(true))}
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
          )}
        </View>
        <View>
          {IS_ANDROID ? (
            <TouchableOpacity
              onPress={() => (isBuy ? {} : setIsModalVisible(true))}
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
                    : 'auto'
              }}>
              <View className='flex-1 relative overflow-hidden rounded-2xl mx-[10px]'>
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
          ) : (
            <TouchableOpacity
              onPress={() => (isBuy ? {} : setIsModalVisible(true))}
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
                    : 'auto'
              }}>
              <View className='flex-1 ml-[-15px] relative'>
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
          )}
        </View>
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
                  onPress={() => (isBuy ? {} : setIsModalVisible(true))}>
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
        <PostControllers
          st='mt-5'
          post={item}
          isFeed={isFeed}
          handleAddReactionToPost={handleAddReactionToPost}
          handleShare={handleOpenShareSheet}
          refetch={refetch}
          toggleFeedLike={toggleFeedLike}
        />
        <PopupButtons
          isOpen={activeMenuId === item.id}
          st={`top-[30px] right-[50px] w-[182px] h-auto z-10`}
          data={postBtns}
          styles={{ rowGap: 8 }}
        />
        <View
          className='flex-row items-center mt-3 mx-4 flex-wrap'
          style={{
            gap: 8
          }}>
          {dataReactions &&
            //@ts-ignore
            dataReactions?.reactions?.map((item: ReactionPostItem, index) => (
              <TouchableOpacity
                key={index}
                className={`p-1 rounded-md ${
                  //@ts-ignore
                  dataReactions?.my_reaction &&
                  //@ts-ignore
                  smileData.includes(dataReactions.my_reaction) &&
                  //@ts-ignore
                  item.reaction === dataReactions.my_reaction &&
                  'bg-gray-3'
                }`}
                onPress={() => handleClickReaction(item.reaction)}>
                <Text className='font-inter text-sm font-normal text-lm-primary'>
                  {item?.reaction} {item?.reaction_count}
                </Text>
              </TouchableOpacity>
            ))}
        </View>
      </View>
      {isModalVisible && (
        <Modal
          visible={isModalVisible}
          animationType='none'
          transparent={true}
          onRequestClose={() => setIsModalVisible(false)}>
          <TouchableWithoutFeedback onPress={() => setIsModalVisible(false)}>
            <View className='flex-1'>
              <BlurView
                style={{
                  flex: 1,
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  width: '100%',
                  height: '100%'
                }}
                blurType='dark'
                blurAmount={24}
                reducedTransparencyFallbackColor='black'
              />
              <View className='flex-1 justify-center items-center bg-black-1'>
                <TouchableWithoutFeedback>
                  <View className='bg-blue-1 px-[34px] py-6 rounded-lg w-[262px] h-[232px] border border-blue-2 flex flex-col justify-between'>
                    <View>
                      <Text className='font-inter text-base font-normal text-center text-lm-primary'>
                        To view or download this document you have to pay
                      </Text>
                      <Text className='font-inter text-2xl font-semibold text-center text-lm-primary mt-3'>
                        $10.00
                      </Text>
                    </View>
                    <View className='items-center'>
                      <TouchableOpacity className='h-8 w-[164px] bg-red-1 justify-center rounded-lg'>
                        <Text className='text-lm-primary text-center font-inter text-sm font-semibold'>
                          SEND
                        </Text>
                      </TouchableOpacity>
                      <TouchableOpacity
                        className='h-8 w-[164px] mt-1 justify-center'
                        onPress={() => setIsModalVisible(false)}>
                        <Text className='text-lm-primary font-inter text-sm font-medium text-center'>
                          Cancel
                        </Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                </TouchableWithoutFeedback>
              </View>
            </View>
          </TouchableWithoutFeedback>
        </Modal>
      )}
      <NoticeModal
        isOpen={isVisibleNotice}
        setIsOpen={setIsVisibleNotice}
        title={titleNotice}
        btnText={btnNotice}
        // handleBtnClick={handleDeletePost}
        handleBtnClick={
          item?.profile_data?.nickname === user?.nickname
            ? handleDeletePost
            : handleDeleteNotMyPost
        }
        type='bad'
      />
      <ActionSheet ref={sheetRef} height={250} isLine>
        <View className='flex-row items-center justify-between pt-6 px-4'>
          <View>
            <Text className='font-inter text-base font-normal text-lm-primary'>
              Set price
            </Text>
            <Text className='font-inter text-xs font-normal text-gray-1'>
              Set a price to view your content
            </Text>
          </View>
          <TogglePrice
            value={price}
            handleChange={handleChangePrice}
            handlePlusOrMinus={handlePlusOrMinus}
          />
        </View>
        <TouchableOpacity className='bg-red-1 rounded-lg justify-center items-center h-[49px] mx-4 mt-[65px]'>
          <Text className='font-inter text-sm font-semibold text-lm-primary'>
            APPLY
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          className='rounded-lg justify-center items-center h-[49px] mx-4 mt-2'
          onPress={handleCloseSheet}>
          <Text className='font-inter text-sm font-semibold text-lm-primary'>
            Cancel
          </Text>
        </TouchableOpacity>
      </ActionSheet>
      <SelectPinSections pinRef={pinRef} postId={item?.id} />
      <SharePostActionSheet
        sheetRef={shareRef}
        id={postShareId}
        isOpen={isOpenShare}
        isFeed={isFeed}
      />
    </TouchableOpacity>
  );
};

export default ProfilePosts;
