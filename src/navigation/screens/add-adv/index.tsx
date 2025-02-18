import DescriptionPost from 'components/description-post';
import ScreenHeader from 'components/screen-header';
import {
  Dimensions,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';
import { useForm } from 'react-hook-form';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MediaFile, PostFileData } from 'navigation/screens/add-post';
import { fetchLocationData } from 'services/location';
import { zodResolver } from '@hookform/resolvers/zod';
import { advSchema } from 'lib/validations/adv-data';
import HashtagsPost from 'components/hashtags-post';
import GalleryViewer from 'components/gallery-viewer';
import { useCallback, useRef, useState } from 'react';
import PostMediaBtns from 'components/post-media-btns';
import { BottomSheetModal } from '@gorhom/bottom-sheet';
import ActionSheet from 'components/bottom-sheets/action-sheet';
import TextPrimary from 'components/typography/text-primary';
import CameraIcon from 'assets/svgs/camera.svg';
import GalleryIcon from 'assets/svgs/gallery.svg';
import { launchCamera, launchImageLibrary } from 'react-native-image-picker';
import { generateUniqueId } from 'lib/utils/generateUniqueId';
import { showErrorToast, showSuccessToast } from 'lib/utils/toast';
import Caption from 'components/typography/caption';
import { bytesToKB } from 'lib/utils/bytes-to-kb';
import IconButton from 'components/icon-button';
import CloseIcon from 'assets/svgs/close.svg';
import AttachIcon from 'assets/svgs/attachment.svg';
import * as DocumentPicker from 'react-native-document-picker';
import AddPostLocation from 'components/add-post-location';
import { IS_ANDROID } from 'lib/constants/platform';
import { requestCameraPermission } from 'lib/utils/camera';
import AdvDropDown from 'components/adv-dropdown';
import MultiSlider from '@ptomasroos/react-native-multi-slider';
import { CustomMarker } from 'lib/constants/purchased-content-filter';
import { AdvData } from 'types/form/adv-form';

function AddAdvScreen() {
  const { setValue, watch } = useForm<AdvData>({
    resolver: zodResolver(advSchema)
  });
  const [activePhoto, setActivePhoto] = useState<MediaFile | null>(null);
  const ref = useRef<BottomSheetModal>(null);
  const fileMargin = 12;
  const screenHorizontalPadding = 20;
  const width = Dimensions.get('screen').width;
  const fileWidth = (width - screenHorizontalPadding * 2 - fileMargin) / 2;
  const sheetRef = useRef<BottomSheetModal>(null);
  const [priceRange, setPriceRange] = useState([0, 1000]);

  const interestsData = [
    'Tech',
    'Influencers',
    'Food',
    'Fashion',
    'Real Estate',
    'Travel',
    'Health',
    'Beauty',
    'Sport',
    'Education'
  ];

  function handleChangeName(name: string) {
    setValue('name', name);
  }

  function handleChangeDescr(descr: string) {
    setValue('descr', descr);
  }

  function handleAddHashtag(hashtag: string) {
    const currentHashtags = watch('hastags') || [];
    setValue('hastags', [...currentHashtags, hashtag]);
  }

  function handleRemoveHashtag(index: number) {
    const currentHashtags = watch('hastags') || [];
    const updatedHashtags = currentHashtags.filter((_, i) => i !== index);
    setValue('hastags', updatedHashtags as any);
  }

  const handleSheetDismiss = useCallback(() => {
    ref.current?.dismiss();
  }, []);

  const handleSheetPresent = useCallback(() => {
    ref.current?.present();
  }, []);

  function handlePickImages() {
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

          if (
            (watch('media')?.length || 0) +
              (watch('file')?.length || 0) +
              selectedFiles.length <=
            10
          ) {
            const currentMedia = watch('media') || [];
            //@ts-ignore
            setValue('media', [...currentMedia, ...selectedFiles]);
          } else {
            showErrorToast(
              'You have already selected the maximum amount of media in free content'
            );
          }
        }
      }
    );
  }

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
        if (
          ((selectedFiles.length > 0 && watch('media')?.length) || 0) +
            (watch('file')?.length || 0) +
            selectedFiles.length <=
          10
        ) {
          const currentMedia = watch('media') || [];
          setValue('media', [...currentMedia, ...selectedFiles] as any);
        } else {
          showErrorToast(
            'You have already selected the maximum amount of media in free content'
          );
        }
      }

      if (result.errorCode) {
        showErrorToast('Camera cannot be used on this device');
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

  function handlePhotoCLick(value: MediaFile) {
    if (value) {
      if (value.id === activePhoto?.id) {
        setActivePhoto(null);
      } else {
        setActivePhoto(value);
      }
    }
  }

  function handleRemoveImage(id: string) {
    const currentMedia = watch('media') || [];
    const updatedMedia = currentMedia.filter(image => image.id !== id);

    setValue('media', updatedMedia as any);
  }

  function handleRemoveFiles(id: string, isFree: boolean) {
    const currentFiles = watch('file') || [];
    const updatedFiles = currentFiles.filter(file => file.id !== id);

    setValue('file', updatedFiles as any);
  }

  const handlePickFiles = async (isFree: boolean) => {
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

      if (
        (watch('media')?.length || 0) +
          (watch('file')?.length || 0) +
          fileData.length <=
        10
      ) {
        const currentFiles = watch('media') || [];
        //@ts-ignore
        setValue('file', [...currentFiles, ...fileData]);
      } else {
        showErrorToast(
          'You have already selected the maximum amount of media in free content'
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

  async function addLocationToPost(latitude: number, longitude: number) {
    try {
      const data = await fetchLocationData(latitude, longitude);
      setValue('location', data);

      if (sheetRef.current) {
        sheetRef.current.dismiss();
      }

      showSuccessToast('Location added successfully');
    } catch (error) {
      //@ts-ignore
      showErrorToast(error.message || 'Failed to fetch location data');
    }
  }

  function handlePickTargetAction(value: string) {
    setValue('targetAction', value as 'Reach' | 'Engagement' | 'Go to profile');
  }

  function handlePickRepeatForUser(value: string) {
    setValue(
      'repeatForUser',
      value as 'Once' | 'Twice a week' | 'Three times a week'
    );
  }

  function handlePickGender(value: string) {
    setValue('gender', value as 'Male' | 'Female');
  }

  function handlePickPlaceToPublish(value: string) {
    setValue('placeToPublish', value as 'Feed' | 'Post' | 'Story');
  }

  function handleClickAttention(value: string) {
    const currentInterests = watch('interests') || [];

    const updatedInterests = currentInterests.includes(value)
      ? currentInterests.filter(interest => interest !== value)
      : [...currentInterests, value];

    //@ts-ignore
    setValue('interests', updatedInterests);
  }

  function handleChangeUniqueUsers(value: string) {
    let numericValue = parseInt(value, 10) || 0;
    numericValue = Math.min(numericValue, 10000);
    setValue('uniqueUsers', numericValue);
  }

  console.log('location: ' + JSON.stringify(watch('location'), null, 2));

  return (
    <SafeAreaView className='flex-1' edges={['bottom', 'left', 'right']}>
      <ScreenHeader title='Create campaign' />
      <ScrollView>
        <View>
          <Text className='font-inter font-normal text-sm text-gray-5 mb-2 mx-4'>
            Campaign name
          </Text>
          <TextInput
            value={watch('name')}
            onChangeText={value => handleChangeName(value)}
            placeholder='Enter name'
            multiline={true}
            numberOfLines={4}
            className='border border-gray-2 rounded-lg text-sm placeholder-gray-400 px-5 pt-[12px] bg-primary-bg font-inter font-normal text-lm-primary h-12 mx-4'
            placeholderTextColor='#ffffff4d'
          />
        </View>
        <View className='mt-4'>
          <Text className='font-inter font-normal text-sm text-gray-5 mb-2 mx-4'>
            Description
          </Text>
          <DescriptionPost
            value={watch('descr')}
            handleChange={handleChangeDescr}
            st=''
            isFree
          />
        </View>
        <HashtagsPost
          st='mt-6'
          value={watch('hastags') || []}
          handleAddHashtag={handleAddHashtag}
          removeHashtagByIndex={handleRemoveHashtag}
        />
        <GalleryViewer
          media={watch('media') || []}
          st='mt-6'
          handle={handlePhotoCLick}
          activePhoto={activePhoto}
          handleDelete={handleRemoveImage}
        />
        <View className='flex-row flex-wrap mx-4'>
          {(watch('file') || []).map((file, index) => (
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
              <IconButton onPress={() => handleRemoveFiles(file.id, false)}>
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
          hiddenLoc={false}
        />
        <View className='flex-row items-center justify-between mx-4 mt-7'>
          <Text className='font-inter font-normal text-sm text-gray-5'>
            Total campaign cost, USD
          </Text>
          <View className='bg-primary-b border border-gray-2 h-12 rounded-lg pr-[44px] pl-[66px] justify-center'>
            <Text className='font-inter font-semibold text-[24px] text-lm-primary'>
              {watch('totalCost') || 0}
            </Text>
          </View>
        </View>
        <View className='mx-4 mt-6'>
          <Text className='font-inter font-normal text-sm text-gray-5 mb-2'>
            Target action
          </Text>
          <AdvDropDown
            value={watch('targetAction') || null}
            handle={handlePickTargetAction}
            data={['Reach', 'Engagement', 'Go to profile']}
          />
        </View>
        <View className='mx-4 mt-6 flex-row'>
          <View className='flex-1 mr-4'>
            <Text className='font-inter font-normal text-sm text-gray-5 mb-2'>
              Times to repeat for user
            </Text>
            <AdvDropDown
              value={watch('repeatForUser') || null}
              handle={handlePickRepeatForUser}
              data={['Once', 'Twice a week', 'Three times a week']}
            />
          </View>
          <View className='flex-1'>
            <Text className='font-inter font-normal text-sm text-gray-5 mb-2'>
              Gender
            </Text>
            <AdvDropDown
              value={watch('gender') || null}
              handle={handlePickGender}
              data={['Male', 'Female']}
            />
          </View>
        </View>
        <View className='mx-4 mt-6'>
          <Text className='font-inter font-normal text-sm text-gray-5 mb-2'>
            User location
          </Text>
          <AdvDropDown
            value={watch('location.name') || null}
            handle={handlePickRepeatForUser}
            data={['Loc 1', 'Loc 2', 'Loc 3']}
          />
        </View>
        <View className='mt-6 mx-5 items-center z-10'>
          <Text className='font-inter font-normal text-sm text-gray-5 w-full'>
            Age
          </Text>
          <MultiSlider
            values={priceRange}
            min={0}
            max={1000}
            sliderLength={316}
            step={10}
            onValuesChange={setPriceRange}
            selectedStyle={{ backgroundColor: '#9A2337' }}
            unselectedStyle={{ backgroundColor: '#2F2F42' }}
            customMarker={({ currentValue }) => (
              <CustomMarker currentValue={currentValue} />
            )}
          />
        </View>
        <View className='mx-4 mt-6'>
          <Text className='font-inter font-normal text-sm text-gray-5'>
            Interests
          </Text>
          <View
            className='flex-row flex-wrap mt-4'
            style={{
              gap: 12
            }}>
            {interestsData?.map((item, index) => (
              <TouchableOpacity
                key={index}
                className={`py-3 px-4 rounded-lg border border-gray-15 ${
                  (watch('interests') || []).includes(item) &&
                  'bg-red-1 border-red-1'
                }`}
                onPress={() => handleClickAttention(item)}>
                <Text
                  className={`font-sans text-sm font-normal text-gray-15 ${
                    (watch('interests') || []).includes(item) &&
                    'text-lm-primary'
                  }`}>
                  {item}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
        <View className='mx-4 mt-6'>
          <Text className='font-inter font-normal text-sm text-gray-5 mb-2'>
            Place to publish
          </Text>
          <AdvDropDown
            value={watch('placeToPublish') || null}
            handle={handlePickPlaceToPublish}
            data={['Feed', 'Post', 'Story']}
          />
        </View>
        <View className='bg-gray-2 rounded-lg py-3 px-4 mx-4 mt-6 flex-row items-center justify-between'>
          <View>
            <Text className='font-inter font-normal text-[14px] text-lm-primary'>
              Unique users
            </Text>
            <Text className='font-inter font-normal text-[11px] text-gray-5 mt-2'>
              You can reach up to 10000 users
            </Text>
          </View>
          <TextInput
            value={(watch('uniqueUsers') || 0).toString()}
            onChangeText={handleChangeUniqueUsers}
            placeholder='Enter unique users'
            keyboardType='numeric'
            className='font-inter font-normal text-[32px] text-lm-primary'
          />
        </View>
        <TouchableOpacity className='rounded-lg justify-center items-center h-[49px] mx-4 mt-5 -z-10 border border-red-1'>
          <Text className='font-inter text-sm font-semibold text-lm-primary'>
            PREVIEW
          </Text>
        </TouchableOpacity>
        <TouchableOpacity className='bg-red-1 rounded-lg justify-center items-center h-[49px] mt-2 mx-4 -z-10'>
          <Text className='font-inter text-sm font-semibold text-lm-primary'>
            PUBLISH
          </Text>
        </TouchableOpacity>
      </ScrollView>
      <AddPostLocation
        sheetRef={sheetRef}
        isStory
        handleSaveLocation={addLocationToPost}
      />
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
  );
}

export default AddAdvScreen;
