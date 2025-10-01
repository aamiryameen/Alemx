import React, { useCallback, useEffect, useRef, useState } from 'react';

import {
  Dimensions,
  Permission,
  PermissionsAndroid,
  ScrollView,
  Text,
  TouchableOpacity,
  View
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Toast from 'react-native-toast-message';
import {
  CameraOptions,
  launchCamera,
  launchImageLibrary
} from 'react-native-image-picker';

import { BottomSheetModal } from '@gorhom/bottom-sheet';
import * as DocumentPicker from '@react-native-documents/picker';
import axios from 'axios';

import ActionSheet from 'components/bottom-sheets/action-sheet';
import AddPostLocation from 'components/add-post-location';
import DescriptionPost from 'components/description-post';
import GalleryViewer from 'components/gallery-viewer';
import HashtagsPost from 'components/hashtags-post';
import LoadingModal from 'components/modals/loading';
import PostMediaBtns from 'components/post-media-btns';
import PostGallery from 'components/post-gallery';
import ScreenHeader from 'components/screen-header';
import ToggleSwitch from 'components/toggle-switch';
import TextPrimary from 'components/typography/text-primary';
import Caption from 'components/typography/caption';
import IconButton from 'components/icon-button';
import DropdownTagUsers from 'components/dropdown-tag-users';

import type { RootStackScreenProps } from 'types/navigation';
import type { LocationDataResponse } from 'types/form/adv-form';
import type { EditPostDataSend } from 'types/services/post';
import type { MediaFile } from '../add-post';

import { IS_ANDROID } from 'lib/constants/platform';
import { requestCameraPermission } from 'lib/utils/camera';
import { showErrorToast, showSuccessToast } from 'lib/utils/toast';
import { getAccessToken } from 'lib/utils/user';
import { generateUniqueId } from 'lib/utils/generateUniqueId';
import { isMedia } from 'lib/utils/is-media';
import { isFile } from 'lib/utils/is-file';

import { fetchLocationData } from 'services/location';
import { getOnePost } from 'services/posts/get-one-post';
import useUserPosts from 'services/posts/get-user-posts';
import useRefetchPhotosPosts from 'services/posts/get-photos-posts';
import useRefetchVideosPosts from 'services/posts/get-videos-posts';
import { uploadPostImage } from 'services/posts/upload-image';
import { editPost } from 'services/posts/edit-post';

import CameraIcon from 'assets/svgs/camera.svg';
import GalleryIcon from 'assets/svgs/gallery.svg';
import CloseIcon from 'assets/svgs/close.svg';
import AttachIcon from 'assets/svgs/attachment.svg';
import LocationIcon from 'assets/svgs/location.svg';

interface PostData {
  caption: string;
  allow_comments: boolean;
  hashtags: string[];
  post_images: {
    id: number;
    image_id: number;
    post_id: number;
    images: {
      id: number;
      is_paid?: boolean;
      filter?: string | null;
      image_url?: string;
      payment_data?: {
        price: number | null;
        asset: string | null;
      };
    };
  }[];
}

interface PostCustomData {
  caption: string;
  allow_comments: boolean;
  hashtags: string[];
  post_images: MediaFile[];
}

const fileMargin = 12;
const screenHorizontalPadding = 20;
const width = Dimensions.get('screen').width;
const fileWidth = (width - screenHorizontalPadding * 2 - fileMargin) / 2;

function EdiePostScreen({
  navigation,
  route
}: RootStackScreenProps<'EditPost'>) {
  const postId = route?.params?.postId;
  const [isLoading, setIsLoading] = useState(true);
  const [activePhoto, setActivePhoto] = useState<MediaFile | null>(null);
  const ref = useRef<BottomSheetModal>(null);
  const [location, setLocation] = useState<LocationDataResponse | null>(null);
  const [isFilters, setIsFilters] = useState(false);
  const uploadedImageIdsRef = useRef<number[]>([]);
  const [post, setPost] = useState<PostData>();
  const postIDS: number[] =
    post?.post_images.map(postImage => postImage.id) || [];

  const { refetchUserPosts } = useUserPosts();
  const { refetchPhotosPosts } = useRefetchPhotosPosts(1, 1);
  const { refetchVideosPosts } = useRefetchVideosPosts(1, 1);

  const [postData, setPostData] = useState<PostCustomData>({
    caption: '',
    allow_comments: true,
    hashtags: [],
    // file: [],
    post_images: []
  });

  const handleChangeDescr = (value: string) => {
    if (postData) {
      setPostData({
        ...postData,
        caption: value
      });
    }
  };

  const handleAddHashtag = (value: string) => {
    setPostData(prevContent => ({
      ...prevContent,
      hashtags: [...postData.hashtags, value]
    }));
  };

  const removeHashtagByIndex = (index: number) => {
    setPostData(prevContent => {
      const updatedHashtags = prevContent.hashtags.filter(
        (_, idx) => idx !== index
      );
      return { ...prevContent, hashtags: updatedHashtags };
    });
  };

  const toggleAllowComments = () => {
    setPostData(prevState => ({
      ...prevState,
      allow_comments: !prevState.allow_comments
    }));
  };

  const handleSheetPresent = useCallback(() => {
    ref.current?.present();
  }, []);

  const handleSheetDismiss = useCallback(() => {
    ref.current?.dismiss();
  }, []);

  // const handlePickImages = () => {
  //   launchImageLibrary(
  //     {
  //       mediaType: 'photo',
  //       selectionLimit: 0
  //     },
  //     response => {
  //       if (response.didCancel) {
  //         console.log('User cancelled image picker');
  //       } else if (response.errorCode) {
  //         console.error('Image picker error: ', response.errorMessage);
  //       } else {
  //         const selectedFiles = response.assets
  //           ? response.assets.map(asset => ({
  //               id: generateUniqueId(),
  //               uri: asset.uri,
  //               fileName: asset.fileName,
  //               fileSize: asset.fileSize,
  //               type: asset.type,
  //               width: asset.width,
  //               height: asset.height,
  //               brightness: 1,
  //               contrast: 1,
  //               saturation: 1,
  //               sharpness: 0,
  //               rotation: 0,
  //               colorHue: 0
  //             }))
  //           : [];

  //         if (postData.post_images.length < 10) {
  //           setPostData(prevContent => ({
  //             ...prevContent,
  //             post_images: [
  //               ...prevContent.post_images,
  //               ...(selectedFiles.map(file => ({
  //                 ...file,
  //                 height: file.height ?? 0,
  //                 width: file.width ?? 0
  //               })) as MediaFile[])
  //             ]
  //           }));
  //         } else {
  //           showErrorToast(
  //             'You have already selected the maximum amount of media content'
  //           );
  //         }
  //       }
  //     }
  //   );
  // };

  const handlePickImages = () => {
    launchImageLibrary(
      {
        mediaType: 'photo',
        selectionLimit: 0
      },
      response => {
        if (response.didCancel) {
          console.log('User cancelled image picker');
          return;
        }

        if (response.errorCode) {
          console.error('Image picker error: ', response.errorMessage);
          return;
        }

        const allowedImageTypes = [
          'image/jpeg',
          'image/jpg',
          'image/png',
          'image/gif',
          'image/webp'
        ];

        const validAssets = (response.assets ?? []).filter(asset => {
          const fileSizeMB = (asset.fileSize ?? 0) / (1024 * 1024);

          if (!allowedImageTypes.includes(asset.type ?? '')) {
            showErrorToast(`Unsupported image type: ${asset.type}`);
            return false;
          }

          if (fileSizeMB > 30) {
            showErrorToast('Maximum photo size — 30MB');
            return false;
          }

          return true;
        });

        if (validAssets.length === 0) return;

        const selectedFiles = validAssets.map(asset => ({
          id: generateUniqueId(),
          uri: asset.uri,
          fileName: asset.fileName,
          fileSize: asset.fileSize,
          type: asset.type,
          width: asset.width ?? 0,
          height: asset.height ?? 0,
          brightness: 1,
          contrast: 1,
          saturation: 1,
          sharpness: 0,
          rotation: 0,
          colorHue: 0
        }));

        const totalImages = postData.post_images.length + selectedFiles.length;

        if (totalImages <= 10) {
          setPostData(prevContent => ({
            ...prevContent,
            post_images: [
              ...prevContent.post_images,
              ...(selectedFiles as MediaFile[])
            ]
          }));
        } else {
          showErrorToast(
            'You have already selected the maximum amount of media content'
          );
        }
      }
    );
  };

  const handleChooseCamera = useCallback(async (type: 'photo' | 'video') => {
    if (IS_ANDROID) {
      await requestCameraPermission();
    }

    try {
      const options = {
        mediaType: type === 'photo' ? 'photo' : 'video',
        presentationStyle: 'fullScreen'
      };

      const result = await launchCamera(options as CameraOptions);
      const selectedFiles = result?.assets
        ? result.assets.map(asset => ({
            id: generateUniqueId(),
            uri: asset.uri,
            fileName: asset.fileName,
            fileSize: asset.fileSize,
            type: asset.type,
            width: asset.width,
            height: asset.height,
            brightness: 1,
            contrast: 1,
            saturation: 1,
            sharpness: 0,
            rotation: 0,
            colorHue: 0
          }))
        : [];

      if (selectedFiles.length > 0) {
        setPostData(prevContent => ({
          ...prevContent,
          post_images: [
            ...prevContent.post_images,
            ...(selectedFiles.map(file => ({
              ...file,
              height: file.height ?? 0,
              width: file.width ?? 0
            })) as MediaFile[])
          ]
        }));
      } else {
        if (!result.didCancel) {
          showErrorToast(
            type === 'photo'
              ? 'This photo cannot be selected'
              : 'This video cannot be selected'
          );
        }
      }

      if (result.errorCode) {
        Toast.show({
          type: 'error',
          text1: 'Camera cannot be used on this device'
        });
      }
    } catch (err) {
      console.warn(err);
    }
  }, []);

  function handleSheetItemPress(type: 'photo' | 'gallery' | 'video') {
    handleSheetDismiss();

    type === 'gallery' && handlePickImages();
    type === 'photo' && handleChooseCamera('photo');
    type === 'video' && handleChooseCamera('video');
  }

  const handlePhotoCLick = (value: MediaFile) => {
    if (value) {
      if (value.id === activePhoto?.id) {
        setActivePhoto(null);
      } else {
        setActivePhoto(value);
      }
    }
  };

  const handlePickFiles = async (isFree: boolean) => {
    try {
      const response = await DocumentPicker.pick({
        type: [DocumentPicker.types.allFiles],
        allowMultiSelection: true
      });

      const fileData = response.map(
        (file: DocumentPicker.DocumentPickerResponse) => ({
          id: generateUniqueId(),
          fileSize: file.size,
          fileName: file.name,
          type: file.type,
          uri: file.uri,
          height: 0,
          width: 0,

          brightness: 1,
          contrast: 1,
          saturation: 1,
          sharpness: 0,
          rotation: 0,
          colorHue: 0
        })
      );

      if (postData.post_images.length < 10) {
        setPostData(prevContent => ({
          ...prevContent,
          post_images: [
            ...((prevContent.post_images ?? []) as MediaFile[]),
            ...(fileData as MediaFile[])
          ]
        }));
      } else {
        showErrorToast(
          'You have already selected the maximum amount of media content'
        );
      }
    } catch (err) {
      if (DocumentPicker.isCancel(err)) {
        console.log('User cancelled file picker');
      } else {
        console.error('File picker error: ', err);
      }
    }
  };

  const addLocationToPost = async (latitude: number, longitude: number) => {
    try {
      const data = await fetchLocationData(latitude, longitude);
      setLocation(data);

      navigation.goBack();

      showSuccessToast('Location added successfully');
    } catch (error) {
      showErrorToast('Failed to fetch location data');
    }
  };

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
      handleSaveLocation: addLocationToPost,
      location: location
    });
  }

  const updatePhoto = (updatedPhoto: MediaFile) => {
    setPostData(prev => ({
      ...prev,
      post_images: prev.post_images.map(item =>
        item.id === updatedPhoto.id ? updatedPhoto : item
      )
    }));
    setActivePhoto(updatedPhoto);
    setIsFilters(false);
  };

  const handleRemoveImage = (id: string) => {
    setPostData(prevData => ({
      ...prevData,
      post_images: prevData.post_images.filter(image => image.id !== id)
    }));
  };

  const handleRemoveFiles = (id: string) => {
    setPostData(prevData => ({
      ...prevData,
      post_images: prevData.post_images.filter(file => file.id !== id)
    }));
  };

  async function handleEditPost() {
    const newImages: MediaFile[] = [];

    const postImages = postData.post_images.map(postImage => {
      const matchingImage =
        post &&
        post.post_images.find(
          tempImage => tempImage.id === parseFloat(postImage.id)
        );

      if (matchingImage) {
        return {
          id: matchingImage.id,
          image_id: matchingImage.image_id,
          post_id: matchingImage.post_id,
          images: {
            id: matchingImage.images.id,
            is_paid: matchingImage.images.is_paid ?? false,
            filter: matchingImage.images.filter ?? null,
            image_url: matchingImage.images.image_url ?? '',
            payment_data: {
              price: matchingImage.images.payment_data?.price ?? null,
              asset: matchingImage.images.payment_data?.asset ?? null
            }
          }
        };
      } else {
        newImages.push({
          id: postImage.id,
          uri: postImage.uri,
          fileName: postImage.fileName,
          fileSize: postImage.fileSize,
          height: postImage.height,
          width: postImage.width,
          type: postImage.type,
          brightness: postImage.brightness,
          contrast: postImage.contrast,
          saturation: postImage.saturation,
          sharpness: postImage.sharpness,
          blur: postImage.blur,
          rotation: postImage.rotation,
          shadow: postImage.shadow,
          colorHue: postImage.colorHue
        });

        return {
          images: {
            id: postImage.id
          }
        };
      }
    });

    const finalPost = {
      caption: postData.caption,
      allow_comments: postData.allow_comments,
      post_images: postImages,
      hashtags: postData.hashtags,
      location: location
        ? {
            name: location?.name,
            city: location?.address?.city,
            state: location?.address?.state,
            country: location?.address?.country,
            latitude: parseFloat(location?.lat as string),
            longitude: parseFloat(location?.lon as string)
          }
        : null,
      is_paid: false
    };

    try {
      setIsLoading(true);
      const token = getAccessToken();

      const uploadImage = async (
        image: MediaFile,
        isPaid: boolean,
        additionalData = {}
      ) => {
        const wallpaperFile = {
          uri: image.uri,
          fileName: image.fileName,
          fileSize: image.fileSize,
          type: image.type,
          height: image.height,
          width: image.width
        };

        const filters = {
          brightness: image.brightness ?? 1,
          contrast: image.contrast ?? 1,
          saturation: image.saturation ?? 1,
          sharpness: image.sharpness ?? 0,
          rotation: image.rotation ?? 0,
          colorHue: image.colorHue ?? 0
        };

        const formData = new FormData();
        formData.append(
          'data',
          JSON.stringify({ is_paid: isPaid, ...additionalData })
        );

        const fileWithName = {
          ...wallpaperFile,
          name: wallpaperFile.fileName
        };

        formData.append('image', fileWithName);

        formData.append('filters', JSON.stringify(filters));

        const response = await uploadPostImage(formData);

        if (response.data.success) {
          uploadedImageIdsRef.current.push(response.data.data.id);
        }
      };

      if (newImages.length > 0) {
        for (const image of newImages) {
          await uploadImage(image, false);
        }
      }

      finalPost.post_images = finalPost.post_images.map(postImage => {
        if (
          postImage.images &&
          newImages.find(image => image.id === postImage.images.id)
        ) {
          const newImageId = uploadedImageIdsRef.current.shift();
          postImage.images.id = newImageId as number;
        }
        return postImage;
      });

      const response = await editPost(finalPost as EditPostDataSend, postId);

      if (response.data.success) {
        navigation.goBack();
      }

      await refetchUserPosts();
      await refetchPhotosPosts();
      await refetchVideosPosts();
      showSuccessToast('The post is successfully edited');
    } catch (error) {
      showErrorToast(`Error when uploading images or creating post`);
      console.log('error123: ' + JSON.stringify(error, null, 2));
    } finally {
      setIsLoading(false);
    }
  }

  function handleUserSelect(user: string) {
    if (postData) {
      setPostData(prevContent => ({
        ...prevContent!,
        caption: prevContent?.caption?.replace(/@\w*$/, '') + `@${user} `
      }));
    }
  }

  useEffect(() => {
    const fetchPost = async () => {
      try {
        const response = await getOnePost(postId);

        if (response?.data?.post) {
          const post = response.data.post;

          const transformedPost: PostCustomData = {
            caption: post.caption || '',
            allow_comments: post.allow_comments,
            hashtags: post.hashtags,
            post_images:
              post.post_images?.map(image => {
                const isImage = isFile(image.images?.image_url);
                const fileType = image.images.image_url
                  .split('.')
                  .pop()
                  ?.toUpperCase();
                const fileName = `${
                  image.images.image_url.split('/').pop()?.split('.')[0]
                }.${fileType?.toLowerCase()}`;

                return {
                  id: image.id.toString(),
                  uri: image.images?.image_url || '',
                  fileName: isImage ? fileName : '',
                  fileSize: 0,
                  type:
                    isImage && fileType
                      ? `image/${fileType.toLowerCase()}`
                      : '',
                  width: 0,
                  height: 0,
                  brightness: 1,
                  contrast: 1,
                  saturation: 1,
                  sharpness: 0,
                  rotation: 0,
                  colorHue: 0
                };
              }) || []
          };

          setPostData(transformedPost);
          setPost(post);
          if (response?.data?.post?.location) {
            setLocation({
              lat: response?.data?.post?.location?.latitude.toString(),
              lon: response?.data?.post?.location?.longitude.toString(),
              name: response?.data?.post?.location?.name,
              address: {
                city: response?.data?.post?.location?.city,
                state: response?.data?.post?.location?.state,
                country: response?.data?.post?.location?.country
              }
            });
          }
        } else {
          console.error('Incorrect response structure:', response);
        }
      } catch (error) {
        console.error('Error loading the post:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchPost();
  }, [postId]);

  return isLoading ? (
    <LoadingModal />
  ) : (
    <>
      {!isFilters ? (
        <SafeAreaView className='flex-1' edges={['bottom']}>
          <ScreenHeader title='Edit post' />
          <ScrollView>
            <View className='relative z-10'>
              <DescriptionPost
                value={postData?.caption}
                handleChange={handleChangeDescr}
                st={'mt-2'}
                isFree
              />
              <DropdownTagUsers
                st='top-[-80px] left-4 z-10 pr-8'
                valueSearch={postData?.caption}
                onSelectUser={handleUserSelect}
                direction='down'
              />
            </View>
            <HashtagsPost
              st='mt-6'
              value={postData?.hashtags || []}
              handleAddHashtag={handleAddHashtag}
              removeHashtagByIndex={removeHashtagByIndex}
            />
            <View className='flex flex-row items-center justify-between my-6 mx-4 border-t border-b border-blue-2 py-5 px-4'>
              <Text className='text-sm font-inter font-normal text-gray-5'>
                Allow comments
              </Text>
              <ToggleSwitch
                value={postData?.allow_comments}
                onToggle={toggleAllowComments}
              />
            </View>
            <GalleryViewer
              // media={postData?.post_images as MediaFile[]}
              media={(postData?.post_images as MediaFile[]).filter(image =>
                isMedia(image.uri)
              )}
              st='mb-3'
              handle={handlePhotoCLick}
              activePhoto={activePhoto}
              notTouchIds={postIDS}
              handleDelete={handleRemoveImage}
            />
            <View className='flex-row flex-wrap mx-4'>
              {postData.post_images
                .filter(image => isFile(image.uri))
                .map((file, index) => (
                  <TouchableOpacity
                    key={file.uri}
                    style={{
                      width: fileWidth,
                      marginLeft: index === 1 ? fileMargin / 2 : 0,
                      marginRight: index === 0 ? fileMargin / 2 : 0
                    }}
                    onPress={() => {}}
                    className='h-12 flex-row items-center px-2 mb-4 border rounded-md border-brdr-primary-lm'>
                    <AttachIcon width={20} height={20} />
                    <View className='flex-1 px-1 pl-[10px]'>
                      <TextPrimary numberOfLines={1} className='text-xs'>
                        {file.fileName}
                      </TextPrimary>
                      <Caption className='uppercase text-[11px]'>
                        {file.type?.split('/')?.[1]}
                      </Caption>
                    </View>
                    <IconButton onPress={() => handleRemoveFiles(file.id)}>
                      <CloseIcon width={16} height={16} />
                    </IconButton>
                  </TouchableOpacity>
                ))}
            </View>
            <PostMediaBtns
              handlePickImages={handleSheetPresent}
              handlePickFile={handlePickFiles}
              isFree={false}
              handlePressLocation={handleOpenSheet}
              st='mb-8'
            />
            {location && (
              <View className='flex-row items-center mx-4 mt-4'>
                <LocationIcon color='white' />
                <View className='flex-col ml-3 mr-[50px]'>
                  <Text
                    className='font-sans font-normal text-base text-lm-primary'
                    numberOfLines={1}
                    ellipsizeMode='tail'>
                    {location.address.city
                      ? `${location.address.city}, ${location.address.country}`
                      : location.address.country}
                  </Text>
                  {location.display_name && (
                    <Text
                      numberOfLines={1}
                      ellipsizeMode='tail'
                      className='font-sans font-normal text-sm text-gray-21'>
                      {location.display_name}
                    </Text>
                  )}
                </View>
                <IconButton
                  onPress={() => setLocation(null)}
                  className='absolute right-0'>
                  <CloseIcon />
                </IconButton>
              </View>
            )}
          </ScrollView>
          <View className='flex flex-row w-full px-4'>
            <TouchableOpacity
              className={`flex-1 justify-center items-center h-23 mr-4 rounded ${
                activePhoto && 'border border-red-2'
              }`}
              onPress={() => {
                setIsFilters(true);
                handleSheetDismiss();
              }}
              disabled={!activePhoto}>
              <Text className='font-inter text-sm font-normal text-lm-primary'>
                EDIT PHOTO
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              className={`flex-1 justify-center items-center h-12 bg-red-1 rounded`}
              onPress={handleEditPost}
              // disabled={isLoading}>
            >
              <Text className='font-inter text-sm font-normal text-lm-primary'>
                NEXT
              </Text>
            </TouchableOpacity>
          </View>
          <ActionSheet ref={ref} height={250} title='Choose'>
            <TouchableOpacity
              className='flex-row items-center mt-5'
              onPress={() => {
                handleSheetItemPress('gallery');
              }}>
              <GalleryIcon width={20} height={20} />
              <TextPrimary className='ml-3'>Choose from gallery</TextPrimary>
            </TouchableOpacity>
            <TouchableOpacity
              className='flex-row items-center mt-6'
              onPress={() => handleSheetItemPress('photo')}>
              <CameraIcon width={20} height={20} />
              <TextPrimary className='ml-3'>Take a shot</TextPrimary>
            </TouchableOpacity>
            <TouchableOpacity
              className='flex-row items-center mt-6'
              onPress={() => handleSheetItemPress('video')}>
              <CameraIcon width={20} height={20} />
              <TextPrimary className='ml-3'>Capture Video</TextPrimary>
            </TouchableOpacity>
          </ActionSheet>
        </SafeAreaView>
      ) : (
        <SafeAreaView className='flex-1' edges={['bottom', 'left', 'right']}>
          <ScreenHeader
            title='Edit photo'
            customHandle={() => setIsFilters(false)}
          />
          <PostGallery photo={activePhoto} onSave={updatePhoto} />
        </SafeAreaView>
      )}
    </>
  );
}

export default EdiePostScreen;
