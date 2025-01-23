import DescriptionPost from 'components/description-post';
import GalleryViewer from 'components/gallery-viewer';
import HashtagsPost from 'components/hashtags-post';
import ScreenHeader from 'components/screen-header';
import ToggleSwitch from 'components/toggle-switch';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Text,
  View,
  TouchableOpacity,
  ScrollView,
  Dimensions,
} from 'react-native';
import { launchCamera, launchImageLibrary } from 'react-native-image-picker';
import { SafeAreaView } from 'react-native-safe-area-context';
import PostMediaBtns from 'components/post-media-btns';
import TogglePrice from 'components/toggle-price';
import { BottomSheetModal } from '@gorhom/bottom-sheet';
import PostGallery from 'components/post-gallery';
import AddPostLocation from 'components/add-post-location';
import * as DocumentPicker from 'react-native-document-picker';
import axios from 'axios';
import { getAccessToken } from 'lib/utils/user';
import { BASE_URL } from '@env';
import { UserConfig } from 'services/user/config';
import LoadingModal from 'components/modals/loading';
import { showErrorToast, showSuccessToast } from 'lib/utils/toast';
import Toast from 'react-native-toast-message';
import { fetchLocationData, LocationDataResponce } from 'services/location';
import { useNavigation } from '@react-navigation/native';
import { requestCameraPermission } from 'lib/utils/camera';
import { IS_ANDROID } from 'lib/constants/platform';
import ActionSheet from 'components/bottom-sheets/action-sheet';
import TextPrimary from 'components/typography/text-primary';

import CameraIcon from 'assets/svgs/camera.svg';
import GalleryIcon from 'assets/svgs/gallery.svg';
import Caption from 'components/typography/caption';
import IconButton from 'components/icon-button';
import CloseIcon from 'assets/svgs/close.svg';
import AttachIcon from 'assets/svgs/attachment.svg';
import { bytesToKB } from 'lib/utils/bytes-to-kb';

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
}

export interface PaidContentData {
  descr: string;
  media: MediaFile[];
  price: number;
  file: PostFileData[];
}

function AddPostScreen() {
  const [activePlan, setActivePlan] = useState<'free' | 'paid'>('free');
  const [isFilters, setIsFilters] = useState<boolean>(false);
  const sheetRef = useRef<BottomSheetModal>(null);
  const [freeContent, setFreeContent] = useState<FreeContentData>({
    descr: '',
    hashtags: [],
    allowComments: true,
    media: [],
    file: [],
  });
  const [paidContent, setPaidContent] = useState<PaidContentData>({
    descr: '',
    media: [],
    price: 0,
    file: [],
  });
  const [location, setLocation] = useState<LocationDataResponce | null>(null);
  const [activePhoto, setActivePhoto] = useState<MediaFile | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const uploadedImageIdsRef = useRef<number[]>([]);
  const navigation = useNavigation();
  const ref = useRef<BottomSheetModal>(null);
  const fileMargin = 12;
  const screenHorizontalPadding = 20;
  const width = Dimensions.get('screen').width;
  const fileWidth = (width - screenHorizontalPadding * 2 - fileMargin) / 2;

  const handleChangeDescr = (newValue: string, isFree: boolean) => {
    if (isFree) {
      setFreeContent(prevContent => ({
        ...prevContent,
        descr: newValue,
      }));
    } else {
      setPaidContent(prevContent => ({
        ...prevContent,
        descr: newValue,
      }));
    }
  };

  const handleAddHashtag = (value: string) => {
    setFreeContent(prevContent => ({
      ...prevContent,
      hashtags: [...freeContent.hashtags, value],
    }));
  };

  const removeHashtagByIndex = (index: number) => {
    setFreeContent(prevContent => {
      const updatedHashtags = prevContent.hashtags.filter(
        (_, idx) => idx !== index,
      );
      return { ...prevContent, hashtags: updatedHashtags };
    });
  };

  const toggleAllowComments = () => {
    setFreeContent(prevState => ({
      ...prevState,
      allowComments: !prevState.allowComments,
    }));
  };

  const handlePickImages = (isFree: boolean) => {
    launchImageLibrary(
      {
        mediaType: 'photo',
        selectionLimit: 0,
      },
      response => {
        if (response.didCancel) {
          console.log('User cancelled image picker');
        } else if (response.errorCode) {
          console.error('Image picker error: ', response.errorMessage);
        } else {
          const generateUniqueId = () =>
            Date.now().toString() + Math.random().toString(36).substring(2, 10);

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
                colorHue: 0,
              }))
            : [];

          if (isFree) {
            if (freeContent.media.length + freeContent.file.length + 1 <= 10) {
              setFreeContent((prevContent: any) => ({
                ...prevContent,
                media: [...prevContent.media, ...selectedFiles],
              }));
            } else {
              showErrorToast(
                'You have already selected the maximum amount of media in free content',
              );
            }
          } else {
            if (paidContent.media.length + paidContent.file.length + 1 <= 10) {
              setPaidContent((prevContent: any) => ({
                ...prevContent,
                media: [...prevContent.media, ...selectedFiles],
              }));
            } else {
              showErrorToast(
                'You have already selected the maximum amount of media in paid content',
              );
            }
          }
        }
      },
    );
  };

  const handleChangePrice = (newValue: string) => {
    const numericValue = parseFloat(newValue.replace(/[^0-9.]/g, ''));
    if (!isNaN(numericValue)) {
      setPaidContent(prevContent => ({
        ...prevContent,
        price: numericValue,
      }));
    } else {
      setPaidContent(prevContent => ({
        ...prevContent,
        price: 0,
      }));
    }
  };

  const handlePlusOrMinus = (operation: '+' | '-') => {
    setPaidContent(prevContent => ({
      ...prevContent,
      price:
        operation === '+'
          ? prevContent.price + 5
          : operation === '-' && prevContent.price > 5
          ? prevContent.price - 5
          : prevContent.price,
    }));
  };

  const handleOpenSheet = useCallback(() => {
    sheetRef.current?.present();
  }, []);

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
        allowMultiSelection: true,
      });

      const generateUniqueId = () =>
        Date.now().toString() + Math.random().toString(36).substring(2, 10);

      const fileData = response.map(
        (file: DocumentPicker.DocumentPickerResponse) => ({
          id: generateUniqueId(),
          fileSize: file.size,
          fileName: file.name,
          type: file.type,
          uri: file.uri,
          height: 0,
          width: 0,
        }),
      );

      if (isFree) {
        if (freeContent.media.length + freeContent.file.length + 1 <= 10) {
          setFreeContent((prevContent: any) => ({
            ...prevContent,
            file: [...(prevContent.file ?? []), ...fileData],
          }));
        } else {
          showErrorToast(
            'You have already selected the maximum amount of media in free content',
          );
        }
      } else {
        if (paidContent.media.length + paidContent.file.length + 1 <= 10) {
          setPaidContent((prevContent: any) => ({
            ...prevContent,
            file: [...(prevContent.file ?? []), ...fileData],
          }));
        } else {
          showErrorToast(
            'You have already selected the maximum amount of media in free content',
          );
        }
      }
    } catch (err) {
      if (DocumentPicker.isCancel(err)) {
        console.log('User cancelled file picker');
      } else {
        console.error('File picker error: ', err);
      }
    }
  };

  const updatePhoto = (updatedPhoto: MediaFile) => {
    if (freeContent.media.some(item => item.id === updatedPhoto.id)) {
      setFreeContent(prev => ({
        ...prev,
        media: prev.media.map(item =>
          item.id === updatedPhoto.id ? updatedPhoto : item,
        ),
      }));
    } else if (paidContent.media.some(item => item.id === updatedPhoto.id)) {
      setPaidContent(prev => ({
        ...prev,
        media: prev.media.map(item =>
          item.id === updatedPhoto.id ? updatedPhoto : item,
        ),
      }));
    }
    setActivePhoto(updatedPhoto);
    setIsFilters(false);
  };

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

  const createPost = async () => {
    if (activePlan === 'paid' && paidContent.price === 0) {
      showErrorToast('Price for paid content is not specified');
    } else {
      try {
        setIsLoading(true);
        const token = getAccessToken();

        const uploadImage = async (
          image: any,
          isPaid: boolean,
          additionalData: any = {},
        ) => {
          const wallpaperFile = {
            uri: image.uri,
            fileName: image.fileName,
            fileSize: image.fileSize,
            type: image.type,
            height: image.height,
            width: image.width,
          };

          const filters = {
            brightness: image.brightness ?? 1,
            contrast: image.contrast ?? 1,
            saturation: image.saturation ?? 1,
            sharpness: image.sharpness ?? 0,
            rotation: image.rotation ?? 0,
            colorHue: image.colorHue ?? 0,
          };

          const formData = new FormData();
          formData.append(
            'data',
            JSON.stringify({ is_paid: isPaid, ...additionalData }),
          );

          const fileWithName = {
            ...wallpaperFile,
            name: wallpaperFile.fileName,
          };

          formData.append('image', fileWithName);

          formData.append('filters', JSON.stringify(filters));

          const response = await axios.post(
            `${BASE_URL}${UserConfig.uploadImage}`,
            formData,
            {
              headers: {
                'Content-Type': 'multipart/form-data',
                'x-token': token,
              },
            },
          );

          if (response.data.success) {
            uploadedImageIdsRef.current.push(response.data.data.id);
          }
        };

        // images
        if (freeContent.media.length > 0) {
          for (const image of freeContent.media) {
            await uploadImage(image, false);
          }
        }

        if (paidContent.media.length > 0) {
          for (const image of paidContent.media) {
            await uploadImage(image, true, {
              price: paidContent.price,
              asset: 'ALEM',
            });
          }
        }

        // files
        if (freeContent.file.length > 0) {
          for (const file of freeContent.file) {
            await uploadImage(file, false);
          }
        }

        if (paidContent.file.length > 0) {
          for (const file of paidContent.file) {
            await uploadImage(file, true, {
              price: paidContent.price,
              asset: 'ALEM',
            });
          }
        }

        if (uploadedImageIdsRef.current.length > 0) {
          const postData: any = {
            is_paid: paidContent.price > 0,
            images: uploadedImageIdsRef.current,
          };

          if (freeContent.descr) {
            postData.caption = freeContent.descr;
          } else {
            postData.caption = '';
          }

          if (freeContent.hashtags?.length > 0) {
            postData.hashtags = freeContent.hashtags;
          }

          if (location) {
            postData.location = {
              name: location.display_name || '',
              city: location.address?.city || '',
              state: location.address?.state || '',
              country: location.address?.country || '',
              latitude: location.lat || '',
              longitude: location.lon || '',
            };
          }

          if (paidContent.price > 0) {
            postData.price = paidContent.price;
            postData.asset = 'ALEM';
          }

          if (paidContent.descr) {
            postData.paid_caption = paidContent.descr;
          }

          const response = await axios.post(
            `https://api-dev.alemx.com/posts`,
            JSON.stringify(postData),
            {
              headers: {
                'Content-Type': 'application/json',
                'x-token': token,
              },
            },
          );

          if (response.data.success) {
            navigation.goBack();
          }
        } else {
          showErrorToast(`The post should include a picture and a caption`);
          return;
        }

        showSuccessToast('The post is successfully creating');
      } catch (error: any) {
        console.log('error: ' + JSON.stringify(error, null, 2));
      } finally {
        setIsLoading(false);
      }
    }
  };

  const handleChooseCamera = useCallback(
    async (type: 'photo' | 'video', isFree: boolean) => {
      if (IS_ANDROID) {
        await requestCameraPermission();
      }

      try {
        const options = {
          mediaType: type === 'photo' ? 'photo' : 'video',
          presentationStyle: 'fullScreen',
        };

        const result = await launchCamera(options as any);
        const generateUniqueId = () =>
          Date.now().toString() + Math.random().toString(36).substring(2, 10);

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
              colorHue: 0,
            }))
          : [];

        if (selectedFiles.length > 0) {
          if (isFree) {
            setFreeContent((prevContent: any) => ({
              ...prevContent,
              media: [...prevContent.media, ...selectedFiles],
            }));
          } else {
            setPaidContent((prevContent: any) => ({
              ...prevContent,
              media: [...prevContent.media, ...selectedFiles],
            }));
          }
        } else {
          if (!result.didCancel) {
            showErrorToast(
              type === 'photo'
                ? 'This photo cannot be selected'
                : 'This video cannot be selected',
            );
          }
        }

        if (result.errorCode) {
          Toast.show({
            type: 'error',
            text1: 'Camera cannot be used on this device',
          });
        }
      } catch (err) {
        console.warn(err);
      }
    },
    [],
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

  const handleRemoveFreeImage = (id: string) => {
    setFreeContent(prevData => ({
      ...prevData,
      media: prevData.media.filter(image => image.id !== id),
    }));
  };

  const handleRemovePaidImage = (id: string) => {
    setPaidContent(prevData => ({
      ...prevData,
      media: prevData.media.filter(image => image.id !== id),
    }));
  };

  const handleRemoveFiles = (id: string, isFree: boolean) => {
    if (isFree) {
      setFreeContent(prevData => ({
        ...prevData,
        file: prevData.file.filter(file => file.id !== id),
      }));
    } else {
      setPaidContent(prevData => ({
        ...prevData,
        file: prevData.file.filter(file => file.id !== id),
      }));
    }
  };

  console.log('posts: ' + JSON.stringify(freeContent.media, null, 2));

  return (
    //@ts-ignore
    <>
      {isLoading && <LoadingModal />}
      {!isFilters ? (
        <SafeAreaView className="flex-1" edges={['bottom', 'left', 'right']}>
          <ScreenHeader title="Create post" />
          <View className="flex flex-row w-full px-4">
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
              onPress={() => setActivePlan('paid')}>
              <Text
                className={`text-xs font-normal ${
                  activePlan === 'paid' ? 'opacity-100' : 'opacity-30'
                } text-white`}>
                Paid content
              </Text>
            </TouchableOpacity>
          </View>
          <ScrollView contentContainerStyle={{ flexGrow: 1 }} className="mb-6">
            {activePlan === 'paid' && (
              <View className="mt-6 mx-4">
                <Text className="text-sm font-inter font-normal text-lm-primary">
                  Available for everyone
                </Text>
                <Text className="text-sm font-inter font-normal text-gray-5 mt-3">
                  Content you populate in this block will be available for all
                  users
                </Text>
              </View>
            )}
            <DescriptionPost
              value={freeContent.descr}
              handleChange={handleChangeDescr}
              st={activePlan === 'paid' ? 'mt-4' : 'mt-6'}
              isFree
            />
            <HashtagsPost
              st="mt-6"
              value={freeContent.hashtags}
              handleAddHashtag={handleAddHashtag}
              removeHashtagByIndex={removeHashtagByIndex}
            />
            {activePlan === 'free' && (
              <View className="flex flex-row items-center justify-between my-6 mx-4 border-t border-b border-blue-2 py-5 px-4">
                <Text className="text-sm font-inter font-normal text-gray-5">
                  Allow comments
                </Text>
                <ToggleSwitch
                  value={freeContent.allowComments}
                  onToggle={toggleAllowComments}
                />
              </View>
            )}
            <GalleryViewer
              media={freeContent.media}
              st={activePlan === 'paid' ? 'mt-6 mb-3' : 'mb-3'}
              handle={handlePhotoCLick}
              activePhoto={activePhoto}
              handleDelete={handleRemoveFreeImage}
            />
            <View className="flex-row flex-wrap mx-4">
              {freeContent.file.map((file, index) => (
                <TouchableOpacity
                  key={file.uri}
                  style={{
                    width: fileWidth,
                    marginLeft: index === 1 ? fileMargin / 2 : 0,
                    marginRight: index === 0 ? fileMargin / 2 : 0,
                  }}
                  onPress={() => {}}
                  className="h-12 flex-row items-center px-2 mb-4 border rounded-md border-brdr-primary-lm">
                  <AttachIcon width={20} height={20} />
                  <View className="flex-1 px-1 pl-[10px]">
                    <TextPrimary numberOfLines={1} className="text-xs">
                      {file.fileName}
                    </TextPrimary>
                    <Caption className="uppercase text-[11px]">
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
            {activePlan === 'paid' && (
              <View>
                <View className="mt-14 mx-4">
                  <Text className="text-sm font-inter font-normal text-lm-primary">
                    Private content
                  </Text>
                  <Text className="text-sm font-inter font-normal text-gray-5 mt-3">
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
                  st="mt-6 mb-1"
                  handle={handlePhotoCLick}
                  activePhoto={activePhoto}
                  handleDelete={handleRemovePaidImage}
                />
                <View className="flex-row flex-wrap mx-4">
                  {paidContent.file.map((file, index) => (
                    <TouchableOpacity
                      key={file.uri}
                      style={{
                        width: fileWidth,
                        marginLeft: index === 1 ? fileMargin / 2 : 0,
                        marginRight: index === 0 ? fileMargin / 2 : 0,
                      }}
                      onPress={() => {}}
                      className="h-12 flex-row items-center px-2 mb-4 border rounded-md border-brdr-primary-lm">
                      <AttachIcon width={20} height={20} />
                      <View className="flex-1 px-1 pl-[10px]">
                        <TextPrimary numberOfLines={1} className="text-xs">
                          {file.fileName}
                        </TextPrimary>
                        <Caption className="uppercase text-[11px]">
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
                <View className="flex flex-row items-center justify-between mt-6 mx-4 border-t border-b border-blue-2 py-3 px-4">
                  <Text className="text-sm font-inter font-normal text-gray-5">
                    Set price
                  </Text>
                  <TogglePrice
                    value={paidContent.price}
                    handleChange={handleChangePrice}
                    handlePlusOrMinus={handlePlusOrMinus}
                  />
                </View>
                <View className="flex flex-row items-center justify-between mb-8 mx-4 border-b border-blue-2 py-5 px-4">
                  <Text className="text-sm font-inter font-normal text-gray-5">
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
          <View className="flex flex-row w-full px-4">
            <TouchableOpacity
              className={`flex-1 justify-center items-center h-23 mr-4 rounded ${
                activePhoto && 'border border-red-2'
              }`}
              onPress={() => {
                setIsFilters(true);
                handleSheetDismiss();
              }}
              disabled={!activePhoto}>
              <Text className="font-inter text-sm font-normal text-lm-primary">
                EDIT PHOTO
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              className={`flex-1 justify-center items-center h-12 bg-red-1 rounded`}
              onPress={createPost}
              disabled={isLoading}>
              <Text className="font-inter text-sm font-normal text-lm-primary">
                NEXT
              </Text>
            </TouchableOpacity>
          </View>
          <AddPostLocation
            sheetRef={sheetRef}
            isStory
            handleSaveLocation={addLocationToPost}
          />
          <ActionSheet ref={ref} height={250} title="Choose">
            <TouchableOpacity
              className="flex-row items-center mt-5"
              onPress={() => {
                handleSheetItemPress('gallery');
              }}>
              <GalleryIcon width={20} height={20} />
              <TextPrimary className="ml-3">Choose from gallery</TextPrimary>
            </TouchableOpacity>
            <TouchableOpacity
              className="flex-row items-center mt-6"
              onPress={() => handleSheetItemPress('photo')}>
              <CameraIcon width={20} height={20} />
              <TextPrimary className="ml-3">Take a shot</TextPrimary>
            </TouchableOpacity>
            <TouchableOpacity
              className="flex-row items-center mt-6"
              onPress={() => handleSheetItemPress('video')}>
              <CameraIcon width={20} height={20} />
              <TextPrimary className="ml-3">Capture Video</TextPrimary>
            </TouchableOpacity>
          </ActionSheet>
        </SafeAreaView>
      ) : (
        <SafeAreaView className="flex-1" edges={['bottom', 'left', 'right']}>
          <ScreenHeader
            title="Edit photo"
            customHandle={() => setIsFilters(false)}
          />
          <PostGallery photo={activePhoto} onSave={updatePhoto} />
        </SafeAreaView>
      )}
    </>
  );
}

export default AddPostScreen;
