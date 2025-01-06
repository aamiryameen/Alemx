import DescriptionPost from 'components/description-post';
import GalleryViewer from 'components/gallery-viewer';
import HashtagsPost from 'components/hashtags-post';
import ScreenHeader from 'components/screen-header';
import ToggleSwitch from 'components/toggle-switch';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Text, View, TouchableOpacity, ScrollView } from 'react-native';
import { launchImageLibrary } from 'react-native-image-picker';
import { SafeAreaView } from 'react-native-safe-area-context';
import PostMediaBtns from 'components/post-media-btns';
import TogglePrice from 'components/toggle-price';
import { BottomSheetModal } from '@gorhom/bottom-sheet';
import PostGallery from 'components/post-gallery';
import AddPostLocation from 'components/add-post-location';
import * as DocumentPicker from 'react-native-document-picker';

export interface MediaFile {
  id: string;
  uri: string;
  fileName?: string;
  fileSize?: number;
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
  fileCopyUri: any;
  size: number;
  name: string;
  type: string;
  uri: string;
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
    hashtags: ['facilisis1', '2facilisis', 'facilisis3'],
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
  const [activePhoto, setActivePhoto] = useState<MediaFile | null>(null);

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
                brightness: 1,
                contrast: 1,
                saturation: 1,
                sharpness: 0,
                rotation: 0,
                colorHue: 0,
              }))
            : [];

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

  const handlePickFiles = (isFree: boolean) => {
    const handleFileSelection = async () => {
      try {
        const response = await DocumentPicker.pick({
          type: [DocumentPicker.types.allFiles],
          allowMultiSelection: true,
        });

        const fileData = response.map(
          (file: DocumentPicker.DocumentPickerResponse) => ({
            fileCopyUri: file.fileCopyUri,
            size: file.size,
            name: file.name,
            type: file.type,
            uri: file.uri,
          }),
        );

        if (isFree) {
          setFreeContent((prevContent: any) => ({
            ...prevContent,
            file: [...(prevContent.file ?? []), ...fileData],
          }));
        } else {
          setPaidContent((prevContent: any) => ({
            ...prevContent,
            file: [...(prevContent.file ?? []), ...fileData],
          }));
        }
      } catch (err) {
        if (DocumentPicker.isCancel(err)) {
          console.log('User cancelled file picker');
        } else {
          console.error('File picker error: ', err);
        }
      }
    };

    handleFileSelection();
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

  return !isFilters ? (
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
      <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
        {activePlan === 'paid' && (
          <View className="mt-6 mx-4">
            <Text className="text-sm font-inter font-normal text-lm-primary">
              Available for everyone
            </Text>
            <Text className="text-sm font-inter font-normal text-gray-5 mt-3">
              Content you populate in this block will be available for all users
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
        />
        <PostMediaBtns
          handlePickImages={handlePickImages}
          handlePickFile={handlePickFiles}
          isFree
          handlePressLocation={handleOpenSheet}
        />
        {activePlan === 'paid' && (
          <View>
            <View className="mt-14 mx-4">
              <Text className="text-sm font-inter font-normal text-lm-primary">
                Private content
              </Text>
              <Text className="text-sm font-inter font-normal text-gray-5 mt-3">
                Content you populate in this block will be available for users
                who paid for it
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
            />
            <PostMediaBtns
              handlePickImages={handlePickImages}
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
            <View className="flex flex-row items-center justify-between mb-8 mx-4 border-t border-b border-blue-2 py-5 px-4">
              <Text className="text-sm font-inter font-normal text-gray-5">
                Set price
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
          className={`flex-1 justify-center items-center h-23 `}
          onPress={() => setIsFilters(true)}
          disabled={!activePhoto}>
          <Text className="font-inter text-sm font-normal text-lm-primary">
            EDIT PHOTO
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          className={`flex-1 justify-center items-center h-12 bg-red-1 rounded`}>
          <Text className="font-inter text-sm font-normal text-lm-primary">
            NEXT
          </Text>
        </TouchableOpacity>
      </View>
      <AddPostLocation sheetRef={sheetRef} />
    </SafeAreaView>
  ) : (
    <SafeAreaView className="flex-1" edges={['bottom', 'left', 'right']}>
      <ScreenHeader
        title="Edit photo"
        customHandle={() => setIsFilters(false)}
      />
      <PostGallery photo={activePhoto} onSave={updatePhoto} />
    </SafeAreaView>
  );
}

export default AddPostScreen;
