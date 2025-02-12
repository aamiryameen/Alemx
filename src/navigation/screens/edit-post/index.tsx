import React, { useCallback, useEffect, useRef, useState } from 'react';

import {
  Dimensions,
  ScrollView,
  Text,
  TouchableOpacity,
  View
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Toast from 'react-native-toast-message';
import { launchCamera, launchImageLibrary } from 'react-native-image-picker';

import { useRoute } from '@react-navigation/native';
import { BottomSheetModal } from '@gorhom/bottom-sheet';
import * as DocumentPicker from 'react-native-document-picker';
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

import { RootStackScreenProps, StoriesStackParamList } from 'types/navigation';
import { MediaFile, PostFileData } from '../add-post';

import CameraIcon from 'assets/svgs/camera.svg';
import GalleryIcon from 'assets/svgs/gallery.svg';
import CloseIcon from 'assets/svgs/close.svg';
import AttachIcon from 'assets/svgs/attachment.svg';

import { IS_ANDROID } from 'lib/constants/platform';
import { requestCameraPermission } from 'lib/utils/camera';
import { showErrorToast, showSuccessToast } from 'lib/utils/toast';
import { fetchLocationData, LocationDataResponce } from 'services/location';
import { getOnePost } from 'services/posts/get-one-post';
import { getAccessToken } from 'lib/utils/user';
import { generateUniqueId } from 'lib/utils/generateUniqueId';
import { PostConfig } from 'services/posts/config';
import useUserPosts from 'services/posts/get-user-posts';
import useRefetchPhotosPosts from 'services/posts/get-photos-posts';
import useRefetchVideosPosts from 'services/posts/get-videos-posts';

import { BASE_URL } from '@env';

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
  // file: PostFileData[];
  post_images: MediaFile[];
}

function EdiePostScreen({ navigation }: RootStackScreenProps<'MyProfile'>) {
  const route = useRoute();
  //@ts-ignore
  const { postId } = route.params;
  const [isLoading, setIsLoading] = useState(true);
  const [activePhoto, setActivePhoto] = useState<MediaFile | null>(null);
  const ref = useRef<BottomSheetModal>(null);
  const sheetRef = useRef<BottomSheetModal>(null);
  const [location, setLocation] = useState<LocationDataResponce | null>(null);
  const [isFilters, setIsFilters] = useState<boolean>(false);
  const uploadedImageIdsRef = useRef<number[]>([]);
  const [post, setPost] = useState<PostData>();
  const postIDS: number[] =
    post?.post_images.map(postImage => postImage.id) || [];
  const fileMargin = 12;
  const screenHorizontalPadding = 20;
  const width = Dimensions.get('screen').width;
  const fileWidth = (width - screenHorizontalPadding * 2 - fileMargin) / 2;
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

  useEffect(() => {
    const fetchPost = async () => {
      try {
        const response = await getOnePost(postId);

        if (response?.data?.post) {
          const post = response.data.post;

          const transformedPost: PostCustomData = {
            caption: post.caption || '',
            allow_comments: post.allow_comments || true,
            hashtags: [],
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
          //@ts-ignore
          setPost(post);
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

  const handlePickImages = () => {
    launchImageLibrary(
      {
        mediaType: 'photo',
        selectionLimit: 0
      },
      response => {
        if (response.didCancel) {
          console.log('User cancelled image picker');
        } else if (response.errorCode) {
          console.error('Image picker error: ', response.errorMessage);
        } else {
          const selectedFiles = response.assets
            ? response.assets.map(asset => ({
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

          if (postData.post_images.length < 10) {
            setPostData((prevContent: any) => ({
              ...prevContent,
              post_images: [...prevContent.post_images, ...selectedFiles]
            }));
          } else {
            showErrorToast(
              'You have already selected the maximum amount of media content'
            );
          }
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

      const result = await launchCamera(options as any);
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
        setPostData((prevContent: any) => ({
          ...prevContent,
          post_images: [...prevContent.post_images, ...selectedFiles]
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
        setPostData((prevContent: any) => ({
          ...prevContent,
          post_images: [...(prevContent.post_images ?? []), ...fileData]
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

  const handleOpenSheet = useCallback(() => {
    sheetRef.current?.present();
  }, []);

  const addLocationToPost = async (latitude: number, longitude: number) => {
    try {
      const data = await fetchLocationData(latitude, longitude);
      setLocation(data);

      if (sheetRef.current) {
        sheetRef.current.dismiss();
      }

      showSuccessToast('Location added successfully');
    } catch (error) {
      //@ts-ignore
      showErrorToast(error.message || 'Failed to fetch location data');
    }
  };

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

  async function editPost() {
    const newImages: MediaFile[] = [];

    const postImages = postData.post_images.map(postImage => {
      //@ts-ignore
      const matchingImage = post.post_images.find(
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
      post_images: postImages
    };

    try {
      setIsLoading(true);
      const token = getAccessToken();

      const uploadImage = async (
        image: any,
        isPaid: boolean,
        additionalData: any = {}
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

        const response = await axios.post(
          `${BASE_URL}${PostConfig.uploadImage}`,
          formData,
          {
            headers: {
              'Content-Type': 'multipart/form-data',
              'x-token': token
            }
          }
        );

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

      if (finalPost.post_images.length === 0) {
        showErrorToast('Cannot edit post without images');
        setIsLoading(false);
        return;
      }

      const response = await axios.patch(
        `${BASE_URL}/posts/${postId}`,
        JSON.stringify(finalPost),
        {
          headers: {
            'Content-Type': 'application/json',
            'x-token': token
          }
        }
      );

      console.log('finalPost: ' + JSON.stringify(finalPost, null, 2));

      if (response.data.success) {
        navigation.goBack();
      }

      await refetchUserPosts();
      await refetchPhotosPosts();
      await refetchVideosPosts();
      showSuccessToast('The post is successfully edited');
    } catch (error: any) {
      showErrorToast(`Error when uploading images or creating post`);
      console.log('error123: ' + JSON.stringify(error, null, 2));
    } finally {
      setIsLoading(false);
    }
  }

  // async function editPost() {
  //   const newImages: MediaFile[] = [];

  //   const postImages = postData.post_images.map(postImage => {
  //     //@ts-ignore
  //     const matchingImage = post.post_images.find(
  //       tempImage => tempImage.id === parseFloat(postImage.id)
  //     );

  //     if (matchingImage) {
  //       return {
  //         id: matchingImage.id,
  //         image_id: matchingImage.image_id,
  //         post_id: matchingImage.post_id,
  //         images: {
  //           id: matchingImage.images.id,
  //           is_paid: matchingImage.images.is_paid ?? false,
  //           filter: matchingImage.images.filter ?? null,
  //           image_url: matchingImage.images.image_url ?? '',
  //           payment_data: {
  //             price: matchingImage.images.payment_data?.price ?? null,
  //             asset: matchingImage.images.payment_data?.asset ?? null
  //           }
  //         }
  //       };
  //     } else {
  //       newImages.push({
  //         id: postImage.id,
  //         uri: postImage.uri,
  //         fileName: postImage.fileName,
  //         fileSize: postImage.fileSize,
  //         height: postImage.height,
  //         width: postImage.width,
  //         type: postImage.type,
  //         brightness: postImage.brightness,
  //         contrast: postImage.contrast,
  //         saturation: postImage.saturation,
  //         sharpness: postImage.sharpness,
  //         blur: postImage.blur,
  //         rotation: postImage.rotation,
  //         shadow: postImage.shadow,
  //         colorHue: postImage.colorHue
  //       });

  //       return {
  //         images: {
  //           id: postImage.id
  //         }
  //       };
  //     }
  //   });

  //   const finalPost = {
  //     caption: postData.caption,
  //     allow_comments: postData.allow_comments,
  //     post_images: postImages
  //   };
  //   const token = getAccessToken();

  //   const uploadImage = async (
  //     image: any,
  //     isPaid: boolean,
  //     additionalData: any = {}
  //   ) => {
  //     const wallpaperFile = {
  //       uri: image.uri,
  //       fileName: image.fileName,
  //       fileSize: image.fileSize,
  //       type: image.type,
  //       height: image.height,
  //       width: image.width
  //     };

  //     const filters = {
  //       brightness: image.brightness ?? 1,
  //       contrast: image.contrast ?? 1,
  //       saturation: image.saturation ?? 1,
  //       sharpness: image.sharpness ?? 0,
  //       rotation: image.rotation ?? 0,
  //       colorHue: image.colorHue ?? 0
  //     };

  //     const formData = new FormData();
  //     formData.append(
  //       'data',
  //       JSON.stringify({ is_paid: isPaid, ...additionalData })
  //     );

  //     const fileWithName = {
  //       ...wallpaperFile,
  //       name: wallpaperFile.fileName
  //     };

  //     formData.append('image', fileWithName);

  //     formData.append('filters', JSON.stringify(filters));

  //     const response = await axios.post(
  //       `${BASE_URL}${PostConfig.uploadImage}`,
  //       formData,
  //       {
  //         headers: {
  //           'Content-Type': 'multipart/form-data',
  //           'x-token': token
  //         }
  //       }
  //     );

  //     if (response.data.success) {
  //       uploadedImageIdsRef.current.push(response.data.data.id);
  //     }
  //   };

  //   try {
  //     setIsLoading(true);

  //     // if (newImages.length > 0) {
  //     //   for (const image of newImages) {
  //     //     await uploadImage(image, false);
  //     //   }
  //     // }

  //     console.log('finalPost: ' + JSON.stringify(finalPost, null, 2));

  //     // await refetchUserPosts();
  //     showSuccessToast('The post is successfully edited');
  //   } catch (error: any) {
  //     showErrorToast(`Error when uploading images or creating post`);
  //     console.log('error123: ' + JSON.stringify(error, null, 2));
  //   } finally {
  //     setIsLoading(false);
  //   }
  // }

  const isFile = (url: string) => {
    const fileExtensions = /\.(pdf|docx|xlsx|txt)$/i;
    return fileExtensions.test(url);
  };

  const isMedia = (url: string) => {
    const imageExtensions = /\.(jpg|jpeg|png|gif|bmp|webp)$/i;
    const videoExtensions = /\.(mp4|mov|avi|wmv|flv|mkv|webm|ogg)$/i;

    return imageExtensions.test(url) || videoExtensions.test(url);
    // const imageExtensions = /\.(jpg|jpeg|png|gif|bmp|webp)$/i;
    // return imageExtensions.test(url);
  };

  return isLoading ? (
    <LoadingModal />
  ) : (
    <>
      {!isFilters ? (
        <SafeAreaView className='flex-1' edges={['bottom']}>
          <ScreenHeader title='Edit post' />
          <ScrollView>
            <DescriptionPost
              value={postData?.caption}
              handleChange={handleChangeDescr}
              st={'mt-2'}
              isFree
            />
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
              onPress={editPost}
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
          <AddPostLocation
            sheetRef={sheetRef}
            isStory
            handleSaveLocation={addLocationToPost}
          />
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
