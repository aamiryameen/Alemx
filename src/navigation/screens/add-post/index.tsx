import { useCallback, useEffect, useRef, useState } from 'react';

import {
  Text,
  View,
  TouchableOpacity,
  ScrollView,
  Dimensions,
  PermissionsAndroid,
  Permission
} from 'react-native';
import {
  CameraOptions,
  launchCamera,
  launchImageLibrary
} from 'react-native-image-picker';
import { SafeAreaView } from 'react-native-safe-area-context';
import Toast from 'react-native-toast-message';
import * as DocumentPicker from '@react-native-documents/picker';
import { check, request, PERMISSIONS, RESULTS } from 'react-native-permissions';
import { BottomSheetModal } from '@gorhom/bottom-sheet';
import { useNavigation } from '@react-navigation/native';

import DescriptionPost from 'components/description-post';
import GalleryViewer from 'components/gallery-viewer';
import HashtagsPost from 'components/hashtags-post';
import ScreenHeader from 'components/screen-header';
import ToggleSwitch from 'components/toggle-switch';
import PostMediaBtns from 'components/post-media-btns';
import TogglePrice from 'components/toggle-price';
import PostGallery from 'components/post-gallery';
import AddPostLocation from 'components/add-post-location';
import LoadingModal from 'components/modals/loading';
import ActionSheet from 'components/bottom-sheets/action-sheet';
import TextPrimary from 'components/typography/text-primary';
import Caption from 'components/typography/caption';
import IconButton from 'components/icon-button';
import DropdownTagUsers from 'components/dropdown-tag-users';

import { LocationDataResponse } from 'types/form/adv-form';
import type { AddPostSendData } from 'types/services/post';

import { getAccessToken } from 'lib/utils/user';
import { showErrorToast, showSuccessToast } from 'lib/utils/toast';
import { fetchLocationData } from 'services/location';
import { requestCameraPermission } from 'lib/utils/camera';
import { IS_ANDROID, IS_IOS } from 'lib/constants/platform';
import { bytesToKB } from 'lib/utils/bytes-to-kb';
import { generateUniqueId } from 'lib/utils/generateUniqueId';
import useCompression from 'hooks/useCompression';
import { uploadWithCompression } from 'services/compression/compressedUpload';

import { uploadPostImage } from 'services/posts/upload-image';
import { addPost } from 'services/posts/add-post';
import useUser from 'store/user';

import CameraIcon from 'assets/svgs/camera.svg';
import GalleryIcon from 'assets/svgs/gallery.svg';
import CloseIcon from 'assets/svgs/close.svg';
import AttachIcon from 'assets/svgs/attachment.svg';
import LocationIcon from 'assets/svgs/location.svg';
import { RootStackScreenProps } from 'types/navigation';
import uploadMedia from 'services/upload/uploadMedia';
import StyledSheetView from 'components/styled/bootom-view';

export interface MediaFile {
  id: string;

  uri: string;
  fileName?: string;
  fileSize?: number;
  height: number;
  width: number;
  type?: string;

  brightness?: number;
  contrast?: number;
  saturation?: number;
  sharpness?: number;
  blur?: number;
  rotation?: number;
  shadow?: number;
  colorHue?: number;
}

export interface PostFileData {
  id: string;
  uri: string;
  fileName: string;
  fileSize: number;
  width: number;
  height: number;
  type: string;
}

interface FreeContentData {
  descr: string;
  hashtags: string[];
  allowComments: boolean;
  media: MediaFile[];
  file: PostFileData[];
  display_mode: 'grid' | 'carousel';
}

export interface PaidContentData {
  descr: string;
  media: MediaFile[];
  price: number;
  file: PostFileData[];
  display_mode: 'grid' | 'carousel';
}

const fileMargin = 12;
const screenHorizontalPadding = 20;
const width = Dimensions.get('screen').width;
const fileWidth = (width - screenHorizontalPadding * 2 - fileMargin) / 2;
const MAX_FILE_SIZE_MB = 10;
const MAX_FILE_SIZE_BYTES = MAX_FILE_SIZE_MB * 1024 * 1024;

function AddPostScreen({ route }: RootStackScreenProps<'AddPost'>) {
  const [activePlan, setActivePlan] = useState<'free' | 'paid'>('free');
  const [isFilters, setIsFilters] = useState(false);
  const [freeContent, setFreeContent] = useState<FreeContentData>({
    descr: '',
    hashtags: [],
    allowComments: true,
    media: [],
    file: [],
    display_mode: 'grid'
  });
  const [paidContent, setPaidContent] = useState<PaidContentData>({
    descr: '',
    media: [],
    price: 0,
    file: [],
    display_mode: 'grid'
  });
  const [location, setLocation] = useState<LocationDataResponse | null>(null);
  const [activePhoto, setActivePhoto] = useState<MediaFile | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const uploadedImageIdsRef = useRef<number[]>([]);

  // Use compression hook
  const {
    isCompressing,
    compressionProgress,
    compressionStatus,
    compressMedia,
    compressMultipleMedia
  } = useCompression();
  const navigation = useNavigation();
  const ref = useRef<BottomSheetModal>(null);
  const setUser = useUser(state => state.setUser);
  const user = useUser(state => state.user);
  const locationParams = (route?.params as any)?.location;


  useEffect(() => {
    if (locationParams) {
      const fetchLocation = async () => {
        const data = await fetchLocationData(
          locationParams.latitude,
          locationParams.longitude
        );
        console.log('data', JSON.stringify(data, null, 2));
        setLocation(data);
      };
      fetchLocation();
    }
  }, [locationParams]);

  function handleChangeDescr(newValue: string, isFree: boolean) {
    if (newValue.length > 2200) return;

    if (isFree) {
      setFreeContent(prevContent => ({
        ...prevContent,
        descr: newValue
      }));
    } else {
      setPaidContent(prevContent => ({
        ...prevContent,
        descr: newValue
      }));
    }
  }

  function handleAddHashtag(value: string) {
    setFreeContent(prevContent => ({
      ...prevContent,
      hashtags: [...freeContent.hashtags, value]
    }));
  }

  function removeHashtagByIndex(index: number) {
    setFreeContent(prevContent => {
      const updatedHashtags = prevContent.hashtags.filter(
        (_, idx) => idx !== index
      );
      return { ...prevContent, hashtags: updatedHashtags };
    });
  }

  function toggleAllowComments() {
    setFreeContent(prevState => ({
      ...prevState,
      allowComments: !prevState.allowComments
    }));
  }

  function toggleViewImage(mode: 'grid' | 'carousel') {
    setFreeContent(prevState => ({
      ...prevState,
      display_mode: mode
    }));
  }
  // function handlePickImages(isFree: boolean) {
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

  //         if (isFree) {
  //           if (freeContent.media.length + freeContent.file.length + 1 <= 10) {
  //             setFreeContent(prevContent => ({
  //               ...prevContent,
  //               media: [...prevContent.media, ...(selectedFiles as MediaFile[])]
  //             }));
  //           } else {
  //             showErrorToast(
  //               'You have already selected the maximum amount of media in free content'
  //             );
  //           }
  //         } else {
  //           if (paidContent.media.length + paidContent.file.length + 1 <= 10) {
  //             setPaidContent(prevContent => ({
  //               ...prevContent,
  //               media: [...prevContent.media, ...(selectedFiles as MediaFile[])]
  //             }));
  //           } else {
  //             showErrorToast(
  //               'You have already selected the maximum amount of media in paid content'
  //             );
  //           }
  //         }
  //       }
  //     }
  //   );
  // }

  function handlePickImages(isFree: boolean) {
    launchImageLibrary(
      {
        mediaType: 'mixed',
        selectionLimit: 0
      },
      async response => {
        if (response.didCancel) {
          console.log('User cancelled image picker');
        } else if (response.errorCode) {
          console.error('Image picker error: ', response.errorMessage);
        } else {
          // Process each selected media with compression using hook
          const mediaFiles = (response.assets || []).map(asset => ({
            uri: asset.uri ?? '',
            fileName: asset.fileName ?? '',
            fileSize: asset.fileSize ?? 0,
            type: asset.type ?? '',
            width: asset.width,
            height: asset.height,
            duration: asset.duration
          }));

          const compressedMediaFiles = await compressMultipleMedia(mediaFiles, {
            thresholdMB: 2,
            mediaType: 'post'
          });

          let selectedFiles = compressedMediaFiles.map(compressedMedia => ({
            id: generateUniqueId(),
            uri: compressedMedia.uri,
            fileName: compressedMedia.fileName,
            fileSize: compressedMedia.compressedSize,
            type: compressedMedia.type,
            width: compressedMedia.width,
            height: compressedMedia.height,
            duration: compressedMedia.duration,
            brightness: 1,
            contrast: 1,
            saturation: 1,
            sharpness: 0,
            rotation: 0,
            colorHue: 0
          }));

          const MAX_VIDEO_SIZE_MB = 200;
          const MAX_VIDEO_DURATION_SEC = 5 * 60;
          const MAX_VIDEO_SIZE_BYTES = MAX_VIDEO_SIZE_MB * 1024 * 1024;

          const invalidVideos = selectedFiles.filter(
            file =>
              file.type?.startsWith('video') &&
              ((file.fileSize && file.fileSize > MAX_VIDEO_SIZE_BYTES) ||
                (file.duration && file.duration > MAX_VIDEO_DURATION_SEC))
          );

          if (invalidVideos.length > 0) {
            showErrorToast(
              `Some videos exceed the 200MB size or 5-minute duration limit and were not added.`
            );
            selectedFiles = selectedFiles.filter(
              file =>
                !(
                  file.type?.startsWith('video') &&
                  ((file.fileSize && file.fileSize > MAX_VIDEO_SIZE_BYTES) ||
                    (file.duration && file.duration > MAX_VIDEO_DURATION_SEC))
                )
            );
          }

          if (selectedFiles.length === 0) return;

          if (isFree) {
            if (
              freeContent.media.length +
                freeContent.file.length +
                selectedFiles.length <=
              10
            ) {
              setFreeContent(prevContent => ({
                ...prevContent,
                media: [...prevContent.media, ...(selectedFiles as MediaFile[])]
              }));
            } else {
              showErrorToast(
                'You have already selected the maximum amount of media in free content'
              );
            }
          } else {
            if (
              paidContent.media.length +
                paidContent.file.length +
                selectedFiles.length <=
              10
            ) {
              setPaidContent(prevContent => ({
                ...prevContent,
                media: [...prevContent.media, ...(selectedFiles as MediaFile[])]
              }));
            } else {
              showErrorToast(
                'You have already selected the maximum amount of media in paid content'
              );
            }
          }
        }
      }
    );
  }

  function handleChangePrice(newValue: string) {
    const numericValue = parseFloat(newValue.replace(/[^0-9.]/g, ''));
    if (!isNaN(numericValue)) {
      setPaidContent(prevContent => ({
        ...prevContent,
        price: numericValue
      }));
    } else {
      setPaidContent(prevContent => ({
        ...prevContent,
        price: 0
      }));
    }
  }

  function handlePlusOrMinus(operation: '+' | '-') {
    setPaidContent(prevContent => ({
      ...prevContent,
      price:
        operation === '+'
          ? prevContent.price + 5
          : operation === '-' && prevContent.price > 0
          ? prevContent.price - 5
          : prevContent.price
    }));
  }

  function handlePhotoCLick(value: MediaFile) {
    if (value) {
      if (value.id === activePhoto?.id) {
        setActivePhoto(null);
      } else {
        setActivePhoto(value);
      }
    }
  }

  async function handlePickFiles(isFree: boolean) {
    try {
      const response = await DocumentPicker.pick({
        type: [
          DocumentPicker.types.doc,
          DocumentPicker.types.pdf,
          DocumentPicker.types.xls,
          DocumentPicker.types.ppt
        ],
        allowMultiSelection: true
      });

      const oversizedFile = response.find(
        file => file.size && file.size > MAX_FILE_SIZE_BYTES
      );
      if (oversizedFile) {
        showErrorToast(`File "${oversizedFile.name}" exceeds the 10MB limit`);
        return;
      }

      const fileData = response.map(
        (file: DocumentPicker.DocumentPickerResponse) => ({
          id: generateUniqueId(),
          fileSize: file.size,
          fileName: file.name,
          type: file.type,
          uri: file.uri,
          height: 0,
          width: 0
        })
      );

      const isUnderLimit =
        (isFree
          ? freeContent.media.length + freeContent.file.length + 1
          : paidContent.media.length + paidContent.file.length + 1) <= 10;

      if (!isUnderLimit) {
        showErrorToast(
          `You have already selected the maximum amount of media in ${
            isFree ? 'free' : 'paid'
          } content`
        );
        return;
      }

      if (isFree) {
        setFreeContent(prevContent => ({
          ...prevContent,
          file: [...(prevContent.file ?? []), ...(fileData as PostFileData[])]
        }));
      } else {
        setPaidContent(prevContent => ({
          ...prevContent,
          file: [...(prevContent.file ?? []), ...(fileData as PostFileData[])]
        }));
      }
    } catch (err) {
        console.error('File picker error: ', err);
    }
  }

  function updatePhoto(updatedPhoto: MediaFile) {
    if (freeContent.media.some(item => item.id === updatedPhoto.id)) {
      setFreeContent(prev => ({
        ...prev,
        media: prev.media.map(item =>
          item.id === updatedPhoto.id ? updatedPhoto : item
        )
      }));
    } else if (paidContent.media.some(item => item.id === updatedPhoto.id)) {
      setPaidContent(prev => ({
        ...prev,
        media: prev.media.map(item =>
          item.id === updatedPhoto.id ? updatedPhoto : item
        )
      }));
    }
    setActivePhoto(updatedPhoto);
    setIsFilters(false);
  }

  async function addLocationToPost(latitude: number, longitude: number) {
    try {
      const data = await fetchLocationData(latitude, longitude);
      console.log(
        'data sdjhciufshvidfhbvifhbvivbefihb',
        JSON.stringify(data, null, 2)
      );
      setLocation(data);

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
      handleSaveLocation: addLocationToPost,
      location: location,
      screen: 'AddPost'
    });
  }

  async function createPost() {
    if (activePlan === 'paid' && paidContent.price === 0) {
      showErrorToast('Price for paid content is not specified');
    } else {
      if (
        (freeContent.descr && freeContent.descr.trim() !== '') ||
        freeContent.media.length > 0
      ) {
        try {
          setIsLoading(true);
          const postData: AddPostSendData = {
            is_paid: paidContent.price > 0,
            images: uploadedImageIdsRef.current,
            allow_comments: freeContent.allowComments,
            display_mode: freeContent.display_mode
          };

          if (freeContent.descr) {
            postData.caption = freeContent.descr;
          } else {
            postData.caption = '';
          }

          if (freeContent.hashtags?.length > 0) {
            postData.hashtags = freeContent.hashtags;
          }

          if (location?.display_name && location?.lat && location?.lon) {
            postData.location = {
              name: location.display_name || '',
              city: location.address?.city || '',
              state: location.address?.state || '',
              country: location.address?.country || '',
              latitude: parseFloat(location.lat) || 0,
              longitude: parseFloat(location.lon) || 0
            };
          }

          if (paidContent.price > 0) {
            postData.price = paidContent.price;
            postData.asset = 'ALEM';
          }

          if (paidContent.descr) {
            postData.paid_caption = paidContent.descr;
          }

          if (freeContent.display_mode === 'carousel') {
            // Handle multiple images
            if (freeContent.media.length > 0) {
              const uploadedImageIds = [];

              for (const image of freeContent.media) {
                const imageResponse = await uploadMedia(image, 'posts', false);
                console.log('Image Response Id:', imageResponse);
                if (imageResponse?.id) {
                  uploadedImageIds.push(imageResponse.id);
                }
              }

              postData.images = uploadedImageIds;
            }
          } else {
            // Handle single image (using same loop but stop after first)
            if (freeContent.media.length > 0) {
              const uploadedImageIds = [];

              for (const image of freeContent.media) {
                const imageResponse = await uploadMedia(image, 'posts', false);
                console.log('Single Image Response Id:', imageResponse);
                if (imageResponse?.id) {
                  uploadedImageIds.push(imageResponse.id);
                }
                break; // ✅ Stop after uploading the first image
              }

              postData.images = uploadedImageIds;
            }
          }

          if (paidContent.display_mode === 'carousel') {
            // Handle multiple images
            if (paidContent.media.length > 0) {
              const uploadedImageIds = [];

              for (const image of paidContent.media) {
                const imageResponse = await uploadMedia(image, 'posts', true, {
                  price: paidContent.price,
                  asset: 'ALEM'
                });
                console.log('Paid Image Response Id:', imageResponse);
                if (imageResponse?.id) {
                  uploadedImageIds.push(imageResponse.id);
                }
              }

              postData.images = uploadedImageIds;
            }
          } else {
            // Handle single image (using same loop but stop after first)
            if (paidContent.media.length > 0) {
              const uploadedImageIds = [];

              for (const image of paidContent.media) {
                const imageResponse = await uploadMedia(image, 'posts', true, {
                  price: paidContent.price,
                  asset: 'ALEM'
                });
                console.log('Paid Single Image Response Id:', imageResponse);
                if (imageResponse?.id) {
                  uploadedImageIds.push(imageResponse.id);
                }
                break; // ✅ Stop after uploading the first image
              }

              postData.images = uploadedImageIds;
            }
          }

          if (freeContent.file.length > 0) {
            for (const file of freeContent.file) {
              const fileResponse = await uploadMedia(file, 'posts', false);
              postData.images = fileResponse?.id ? [fileResponse?.id] : [];
            }
          }

          if (paidContent.file.length > 0) {
            for (const file of paidContent.file) {
              const fileResponse = await uploadMedia(file, 'posts', true, {
                price: paidContent.price,
                asset: 'ALEM'
              });
              postData.images = fileResponse?.id ? [fileResponse?.id] : [];
            }
          }

          console.log('postData______: ' + JSON.stringify(postData, null, 2));
          const response = await addPost(postData as AddPostSendData);

          if (response.data.success) {
            navigation.goBack();

            if (user) {
              setUser({
                ...user,
                total_posts: user.total_posts + 1
              });
            }
          }

          showSuccessToast('The post is successfully creating');
        } catch (error) {
          console.log('error: ' + JSON.stringify(error, null, 2));
        } finally {
          setIsLoading(false);
        }
      } else {
        showErrorToast('The post should contain a description or picture');
      }
    }
  }

  const handleChooseCamera = useCallback(
    async (type: 'photo' | 'video', isFree: boolean) => {
      if (IS_ANDROID) {
        await requestCameraPermission();
      }

      try {
        const options = {
          mediaType: type === 'photo' ? 'photo' : 'video',
          presentationStyle: 'fullScreen'
        };

        const result = await launchCamera(options as CameraOptions);

        const allowedImageTypes = [
          'image/jpeg',
          'image/jpg',
          'image/png',
          'image/gif',
          'image/webp'
        ];

        // Process camera capture with compression using hook
        const mediaFiles = result?.assets?.map(asset => {
          const isImage = asset.type?.startsWith('image');
          const isVideo = asset.type?.startsWith('video');
          const fileSizeMB = (asset.fileSize ?? 0) / (1024 * 1024);
          const duration = asset.duration ?? 0;

          if (isImage) {
            if (!allowedImageTypes.includes(asset.type ?? '')) {
              showErrorToast(
                'Unsupported image type. Allowed: JPG, PNG, GIF, WEBP'
              );
              return null;
            }
            if (fileSizeMB > 30) {
              showErrorToast('Maximum photo size — 30MB');
              return null;
            }
          }

          if (isVideo) {
            if (fileSizeMB > 4096) {
              showErrorToast('Maximum video size — 4GB');
              return null;
            }
            if (duration > 60) {
              showErrorToast('Maximum video duration — 60 seconds');
              return null;
            }
          }

          return {
            uri: asset.uri ?? '',
            fileName: asset.fileName ?? '',
            fileSize: asset.fileSize ?? 0,
            type: asset.type ?? '',
            width: asset.width,
            height: asset.height,
            duration: asset.duration
          };
        }).filter(Boolean) || [];

        const validMediaFiles = mediaFiles.filter(file => file !== null);
        const compressedMediaFiles = await compressMultipleMedia(validMediaFiles, {
          thresholdMB: 2,
          mediaType: 'post'
        });

        const selectedFiles = compressedMediaFiles.map(compressedMedia => ({
          id: generateUniqueId(),
          uri: compressedMedia.uri,
          fileName: compressedMedia.fileName,
          fileSize: compressedMedia.compressedSize,
          type: compressedMedia.type,
          width: compressedMedia.width,
          height: compressedMedia.height,
          brightness: 1,
          contrast: 1,
          saturation: 1,
          sharpness: 0,
          rotation: 0,
          colorHue: 0
        }));

        if (selectedFiles.length > 0) {
          if (isFree) {
            setFreeContent(prevContent => ({
              ...prevContent,
              media: [...prevContent.media, ...(selectedFiles as MediaFile[])]
            }));
          } else {
            setPaidContent(prevContent => ({
              ...prevContent,
              media: [...prevContent.media, ...(selectedFiles as MediaFile[])]
            }));
          }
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
    },
    []
  );

  const handleSheetPresent = useCallback(() => {
    ref.current?.present();
  }, []);

  const handleSheetDismiss = useCallback(() => {
    ref.current?.dismiss();
  }, []);

  function handleSheetItemPress(type: 'photo' | 'gallery' | 'video') {
    handleSheetDismiss();

    type === 'gallery' && handlePickImages(activePlan === 'free');
    type === 'photo' && handleChooseCamera('photo', activePlan === 'free');
    type === 'video' && handleChooseCamera('video', activePlan === 'free');
  }

  function handleRemoveFreeImage(id: string) {
    setFreeContent(prevData => ({
      ...prevData,
      media: prevData.media.filter(image => image.id !== id)
    }));

    if (id === activePhoto?.id) {
      setActivePhoto(null);
    }
  }

  function handleRemovePaidImage(id: string) {
    setPaidContent(prevData => ({
      ...prevData,
      media: prevData.media.filter(image => image.id !== id)
    }));

    if (id === activePhoto?.id) {
      setActivePhoto(null);
    }
  }

  function handleRemoveFiles(id: string, isFree: boolean) {
    if (isFree) {
      setFreeContent(prevData => ({
        ...prevData,
        file: prevData.file.filter(file => file.id !== id)
      }));
    } else {
      setPaidContent(prevData => ({
        ...prevData,
        file: prevData.file.filter(file => file.id !== id)
      }));
    }
  }

  function handleClickPaidContent() {
    if (!freeContent.allowComments) {
      toggleAllowComments();
    }

    setActivePlan('paid');
  }

  // function handleUserSelect(user: string) {
  //   setFreeContent(prevContent => ({
  //     ...prevContent,
  //     descr: prevContent.descr.replace(/@\w*$/, `@${user} `)
  //   }));
  // }

  function handleUserSelect(user: string) {
    const currentMentions = [...freeContent.descr.matchAll(/@(\w+)/g)].map(
      match => match[1]
    );
    const uniqueMentions = Array.from(new Set(currentMentions));

    if (uniqueMentions.length >= 21) {
      showErrorToast('You can mention up to 20 users only.');
      return;
    }

    setFreeContent(prevContent => ({
      ...prevContent,
      descr: prevContent.descr.replace(/@\w*$/, `@${user} `)
    }));
  }

  return (
    <View className='flex-1'>
      {isLoading && <LoadingModal />}
      {isCompressing && (
        <View className='absolute inset-0 bg-black bg-opacity-80 justify-center items-center z-50'>
          <View className='bg-gray-2 rounded-xl p-6 mx-8 items-center max-w-sm'>
            <Text className='font-inter font-medium text-white text-lg mb-4 text-center'>
              {compressionStatus}
            </Text>
            <View className='w-48 h-2 bg-gray-3 rounded-full mb-4'>
              <View 
                className='h-full bg-lm-primary rounded-full transition-all duration-300'
                style={{ width: `${compressionProgress}%` }}
              />
            </View>
            <Text className='font-inter font-normal text-gray-20 text-sm text-center'>
              Optimizing media for faster upload and better performance
            </Text>
          </View>
        </View>
      )}
      {!isFilters ? (
        <SafeAreaView className='flex-1' edges={['bottom', 'left', 'right']}>
          <ScreenHeader title='Create post' />
          {/* <View className='flex flex-row w-full px-4'>
            <TouchableOpacity
              className={`flex-1 justify-center items-center border-b h-8 ${
                activePlan === 'free' ? 'border-red-1' : 'border-transparent'
              }`}
              onPress={() => setActivePlan('free')}>
              <Text
                className={`text-xs font-normal  ${
                  activePlan === 'free' ? 'opacity-100' : 'opacity-30'
                } text-white`}>
                Free content
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              className={`flex-1 justify-center items-center border-b h-8 ${
                activePlan === 'paid' ? 'border-red-1' : 'border-transparent'
              }`}
              onPress={handleClickPaidContent}>
              <Text
                className={`text-xs font-normal ${
                  activePlan === 'paid' ? 'opacity-100' : 'opacity-30'
                } text-white`}>
                Paid content
              </Text>
            </TouchableOpacity>
          </View> */}
          <ScrollView contentContainerStyle={{ flexGrow: 1 }} className='mb-6'>
            {activePlan === 'paid' && (
              <View className='mt-6 mx-4'>
                <Text className='text-sm font-inter font-normal text-lm-primary'>
                  Available for everyone
                </Text>
                <Text className='text-sm font-inter font-normal text-gray-5 mt-3'>
                  Content you populate in this block will be available for all
                  users
                </Text>
              </View>
            )}
            <View className='relative z-10'>
              <DescriptionPost
                value={freeContent.descr}
                handleChange={handleChangeDescr}
                st={activePlan === 'paid' ? 'mt-4' : 'mt-6'}
                isFree
              />
              <DropdownTagUsers
                st='top-[-65px] left-4 z-10 pr-8'
                valueSearch={freeContent.descr}
                onSelectUser={handleUserSelect}
                direction='down'
              />
            </View>

            <HashtagsPost
              st='mt-6'
              value={freeContent.hashtags}
              handleAddHashtag={handleAddHashtag}
              removeHashtagByIndex={removeHashtagByIndex}
            />
            {activePlan === 'free' && (
              <View className='flex gap-4 my-6 mx-4 border-t border-b border-blue-2 pb-5 px-4'>
                <View className='flex flex-row items-center justify-between'>
                  <Text className='text-sm font-inter font-normal text-gray-5'>
                    Allow comments
                  </Text>
                  <ToggleSwitch
                    value={freeContent.allowComments}
                    onToggle={toggleAllowComments}
                  />
                </View>
                <View className='flex flex-row items-center justify-between'>
                  <Text className='text-sm font-inter font-normal text-gray-5'>
                    {`Display mode ${freeContent.display_mode}`}
                  </Text>
                  <ToggleSwitch
                    value={freeContent.display_mode === 'carousel'}
                    onToggle={() =>
                      toggleViewImage(
                        freeContent.display_mode === 'grid'
                          ? 'carousel'
                          : 'grid'
                      )
                    }
                  />
                </View>
              </View>
            )}

            <GalleryViewer
              media={freeContent.media}
              st={activePlan === 'paid' ? 'mt-6 mb-3' : 'mb-3'}
              handle={handlePhotoCLick}
              activePhoto={activePhoto}
              handleDelete={handleRemoveFreeImage}
            />
            <View className='flex-row flex-wrap mx-4'>
              {freeContent.file.map((file, index) => (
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
                      {`, ${bytesToKB(file.fileSize!)} KB`}
                    </Caption>
                  </View>
                  <IconButton onPress={() => handleRemoveFiles(file.id, true)}>
                    <CloseIcon width={16} height={16} />
                  </IconButton>
                </TouchableOpacity>
              ))}
            </View>
            <PostMediaBtns
              handlePickImages={handleSheetPresent}
              handlePickFile={handlePickFiles}
              isFree
              handlePressLocation={handleOpenSheet}
              hiddenLoc={activePlan === 'paid'}
            />
            {location && (
              <View className='flex-row items-center mx-4 mt-4'>
                <LocationIcon color='white' />
                <View className='flex-col ml-3 mr-[50px]'>
                  <Text
                    className='font-sans font-normal text-base text-lm-primary'
                    numberOfLines={1}
                    ellipsizeMode='tail'>
                    {location?.address?.city
                      ? `${location?.address?.city}, ${location?.address?.country}`
                      : location?.address?.country}
                  </Text>
                  {location?.display_name && (
                    <Text
                      numberOfLines={1}
                      ellipsizeMode='tail'
                      className='font-sans font-normal text-sm text-gray-21'>
                      {location?.display_name}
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
            {activePlan === 'paid' && (
              <View>
                <View className='mt-14 mx-4'>
                  <Text className='text-sm font-inter font-normal text-lm-primary'>
                    Private content
                  </Text>
                  <Text className='text-sm font-inter font-normal text-gray-5 mt-3'>
                    Content you populate in this block will be available for
                    users who paid for it
                  </Text>
                </View>
                <DescriptionPost
                  value={paidContent.descr}
                  handleChange={handleChangeDescr}
                  st={activePlan === 'paid' ? 'mt-4' : 'mt-6'}
                  isFree={false}
                />
                <GalleryViewer
                  media={paidContent.media}
                  st='mt-6 mb-1'
                  handle={handlePhotoCLick}
                  activePhoto={activePhoto}
                  handleDelete={handleRemovePaidImage}
                />
                <View className='flex-row flex-wrap mx-4'>
                  {paidContent.file.map((file, index) => (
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
                          {`, ${bytesToKB(file.fileSize!)} KB`}
                        </Caption>
                      </View>
                      <IconButton
                        onPress={() => handleRemoveFiles(file.id, false)}>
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
                />
                <View className='flex flex-row items-center justify-between mt-6 mx-4 border-t border-b border-blue-2 py-3 px-4'>
                  <Text className='text-sm font-inter font-normal text-gray-5'>
                    Set price
                  </Text>
                  <TogglePrice
                    value={paidContent.price}
                    handleChange={handleChangePrice}
                    handlePlusOrMinus={handlePlusOrMinus}
                  />
                </View>
                <View className='flex flex-row items-center justify-between mb-8 mx-4 border-b border-blue-2 py-5 px-4'>
                  <Text className='text-sm font-inter font-normal text-gray-5'>
                    Allow comments
                  </Text>
                  <ToggleSwitch
                    value={freeContent.allowComments}
                    onToggle={() => {}}
                  />
                </View>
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
              onPress={createPost}
              disabled={isLoading}>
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
    </View>
  );
}

export default AddPostScreen;
