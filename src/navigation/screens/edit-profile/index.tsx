import React, {
  useRef,
  useState,
  useCallback,
} from 'react';
import {
  View,
  StatusBar,
  TouchableOpacity,
} from 'react-native';
import {
  launchCamera,
  launchImageLibrary,
  type Asset,
} from 'react-native-image-picker';
import {
  SafeAreaView,
  useSafeAreaInsets,
} from 'react-native-safe-area-context';
import Toast from 'react-native-toast-message';
import { zodResolver } from '@hookform/resolvers/zod';
import { BottomSheetModal } from '@gorhom/bottom-sheet';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { GoogleSignin } from '@react-native-google-signin/google-signin';

import {
  getDateForBirthdate,
  getLeftDateFromSeconds,
  createDateFromBirthdate,
} from 'lib/utils/date';
import useUser from 'store/user';
import Button from 'components/button';
import { sendOTP } from 'services/otp';
import useToggle from 'hooks/useToggle';
import { editProfile } from 'services/user';
import Title from 'components/typography/title';
import DeleteOrLogout from './delete-or-logout';
import IconButton from 'components/icon-button';
import { showErrorToast } from 'lib/utils/toast';
import TextInput from 'components/form/text-input';
import DateInput from 'components/form/date-input';
import { GENDER_DATA } from 'lib/constants/gender';
import Caption from 'components/typography/caption';
import { IS_ANDROID } from 'lib/constants/platform';
import LoadingModal from 'components/modals/loading';
import KeyboardAvoid from 'components/keyboard-avoid';
import NicknameInput from 'components/form/nickname-input';
import StyledFastImage from 'components/styled/fast-image';
import { requestCameraPermission } from 'lib/utils/camera';
import ImagePickerContainer from 'components/image-picker';
import TextPrimary from 'components/typography/text-primary';
import ActionSheet from 'components/bottom-sheets/action-sheet';
import { editProfileSchema } from 'lib/validations/edit-profile';
import type { User } from 'types/base/User';
import type { Gender } from 'types/common/Gender';
import type { EditProfileFormData } from 'types/form/edit-profile';
import type { MyProfileStackScreenProps } from 'types/navigation';
import GalleryIcon from 'assets/svgs/gallery.svg';
import BackIcon from 'assets/svgs/arrow-left-sec.svg';


function EditProfileScreen({ navigation }: MyProfileStackScreenProps<'EditProfile'>) {
  const user = useUser(state => state.user);
  const setUser = useUser(state => state.setUser);
  const [dateOpen, toggleDateOpen] = useToggle(false);
  const [wallpaperFile, setWallpaperFile] = useState<Asset | undefined>(undefined);

  const { top } = useSafeAreaInsets();

  const pickerSheetRef = useRef<BottomSheetModal>(null);
  const [isSendingOTP, setIsSendingOTP] = useState(false);

  const {
    control,
    setValue,
    handleSubmit,
    formState: { errors, isSubmitting }
  } = useForm<EditProfileFormData>({
    resolver: zodResolver(editProfileSchema),
    defaultValues: {
      nickname: user?.nickname,
      username: user?.username,
      email: user?.email,
      birthdate: user ? createDateFromBirthdate(user?.birthdate!) : new Date(),
      gender: (user?.gender as Gender),
    },
  });
  
  const formData = useWatch({ control });

  const gender = formData.gender;
  const dateOfBirth = formData.birthdate;
  const isValid = editProfileSchema.safeParse(formData).success;

  const handleImagePickerPress = useCallback(async (type: 'profile' | 'wallpaper') => {
    try {
      const result = await launchImageLibrary({
        mediaType: 'photo',
        presentationStyle: 'fullScreen',
      });

      const firstFile = result?.assets?.[0];
      const hasFileWithDimensions = firstFile && firstFile.width && firstFile.height;

      if (hasFileWithDimensions) {
        if (type === 'profile') {
          setValue('profile_photo', firstFile);
        }

        if (type === 'wallpaper') {
          setWallpaperFile(firstFile);
        }
      }

      if (!hasFileWithDimensions && !result.didCancel) {
        Toast.show({
          type: 'error',
          text1: 'This file can not be selected',
        });
      }

      if (result.errorCode) {
        Toast.show({
          type: 'error',
          text1: 'Camera can not be used in this device',
        });
      }

      } catch (err) { 
        console.warn(err);
      }
  }, []);

  const handleChooseCameraOrGallery = useCallback(async (type: 'camera' | 'gallery') => {
    if (type === 'camera' && IS_ANDROID) {
      await requestCameraPermission();
    }

    try {
      const launchFunc = type === 'camera' ? launchCamera : launchImageLibrary;
  
      const result = await launchFunc({
        mediaType: 'photo',
        presentationStyle: 'fullScreen',
      });

      const firstFile = result?.assets?.[0];
      const hasFileWithDimensions = firstFile && firstFile.width && firstFile.height;

      if (hasFileWithDimensions) {
        setValue('profile_photo', firstFile);
      }

      if (!hasFileWithDimensions && !result.didCancel) {
        Toast.show({
          type: 'error',
          text1: 'This file can not be selected',
        });
      }
    
      if (result.errorCode) {
        Toast.show({
          type: 'error',
          text1: 'Camera can not be used in this device',
        });
      }
    
      } catch (err) { 
        console.warn(err);
      }
  }, []);

  const handleDateConfirm = useCallback((date: Date) => {
    setValue('birthdate', date);
    toggleDateOpen();
  }, []);

  const handlePresentPickerSheet = useCallback(() => {
    pickerSheetRef.current?.present();
  }, []);

  const handleGenderSelectPress = useCallback((value: Gender) => {
    if (gender != value) {
      setValue('gender', value);
    }

    pickerSheetRef.current?.dismiss();
  }, [gender]);

  async function handleSaveChanges(data: EditProfileFormData) {
    try {
      const formData = new FormData();

      if (data.profile_photo) {
        const fileWithName = {
          ...data.profile_photo,
          name: data.profile_photo.fileName,
        };
  
        formData.append('profile_photo', fileWithName);
      }

      if (wallpaperFile) {
        const fileWithName = {
          ...wallpaperFile,
          name: wallpaperFile.fileName,
        };
  
        formData.append('wallpaper', fileWithName);
      }

      const requestData = {
        nickname: data.nickname,
        username: data.username,
        gender: data.gender,
        birthdate: getDateForBirthdate(data.birthdate),
      }

      formData.append('data', JSON.stringify(requestData));
  
      const res = await editProfile(formData);

      if (res.user) {
        setUser({
          ...user as User,
          ...res.user,
        });

        Toast.show({
          type: 'success',
          text1: 'Successfully updated'
        })
      } else {
        showErrorToast();
      }
    } catch (error) {
      // @ts-ignore
      const errorMessage = error?.response?.data?.error;

      showErrorToast(errorMessage);
    }
  }

  async function handleChangePassword() {
    try {
      const signedInWithGoogle = await GoogleSignin.isSignedIn();

      if (signedInWithGoogle) {
        Toast.show({
          type: 'info',
          text1: 'Google Signed in users are not able to change the password',
        });
      } else {
        navigation.navigate('ChangePasswordStack', {
          screen: 'Password',
        });
      }
    } catch (error) {
      console.log(error)
    }
  }

  async function handleChangeEmailPress() {
    setIsSendingOTP(true);

    try {
      const signedInWithGoogle = await GoogleSignin.isSignedIn();

      if (signedInWithGoogle) {
        Toast.show({
          type: 'info',
          text1: 'Google Signed in users are not able to change the email',
        });

        setIsSendingOTP(false);

        return;
      }

      await sendOTP({
        identity: user?.email!,
        purpose: 'CHANGE_IDENTITY_OLD',
        user_id: user?.id!,
      });

      setIsSendingOTP(false);

      navigation.navigate('ChangeEmailStack', {
        screen: 'OldEmailOTP',
      });
    } catch (err) {
      setIsSendingOTP(false);

      // @ts-ignore
      const error = err?.response?.data?.error;

      if (typeof error === 'string') {
        showErrorToast(error);
      }
 
      if (error?.message && error?.expire) {
        const errorMessage = getLeftDateFromSeconds(error?.expire);
        showErrorToast(`${error?.message}, ${errorMessage}`);
      }
    }
  }

  function handleBack() {
    navigation.goBack();
  }

  return (
    <SafeAreaView className='flex-1' edges={['bottom', 'left', 'right']}>
      <StatusBar
        translucent
        backgroundColor='transparent'
      />
      {(isSubmitting || isSendingOTP) && <LoadingModal />}
      <KeyboardAvoid>
        <View className='w-full h-[290px] rounded-b-2xl overflow-hidden items-center justify-center'>
          <StyledFastImage
            className='w-full h-full'
            source={
              (user?.wallpaper || wallpaperFile)
                ? { uri: wallpaperFile?.uri ?? user?.wallpaper}
                : require('assets/images/default-wallpaper.webp'
              )
            }
          />
          <IconButton
            onPress={handleBack}
            style={{ top: top + (IS_ANDROID ? 10 : 0) }}
            className='w-10 h-10 absolute left-4 bg-secondary-bg rounded-full'
          >
            <BackIcon />
          </IconButton>
          <TouchableOpacity
            onPress={() => handleImagePickerPress('wallpaper')}
            className='flex-row items-center bg-secondary-bg absolute py-2 px-4 rounded-md'
          >
            <GalleryIcon />
            <Caption className='ml-2'>
              Change wallpaper
            </Caption>
          </TouchableOpacity>
        </View>
        <View className='bottom-[43px]'>
          <View className='items-center'>
            <ImagePickerContainer
              file={formData.profile_photo?.uri ?? user?.profile_photo}
              handleChooseCameraOrGallery={handleChooseCameraOrGallery}
            />
            <Title className='text-2xl mt-5'>
              {user?.username}
            </Title>
            <Controller
              control={control}
              name='nickname'
              render={({ field }) => (
                <NicknameInput
                  value={field.value}
                  onChangeText={field.onChange}
                  error={errors.nickname}
                />
              )}
            />
          </View>
          <View className='mx-3'>
            <TextInput
              name='username'
              control={control}
              error={errors.username}
              label='Name, surname'
            />
            <TextInput
              name='email'
              control={control}
              error={errors.email}
              label='Email'
              editable={false}
              endIcon={
                <Button
                  variant='error'
                  size='small'
                  onPress={handleChangeEmailPress}
                  className='w-[100px] h-[36px] mx-2'
                >
                  Change
                </Button>
              }
            />
            <View className='flex-row space-x-2 mb-3'>
              <View className='flex-1'>
                <TextPrimary className='mb-2'>
                  Gender
                </TextPrimary>
                <TouchableOpacity
                  onPress={handlePresentPickerSheet}
                  className='flex-1 border border-black rounded-2xl justify-center'
                >
                  <TextPrimary className={`capitalize ml-5 ${!gender && 'text-txt-dm-secondary'}`}>
                    {gender || 'Gender'}
                  </TextPrimary>
                </TouchableOpacity>
              </View>
              <View className='flex-1'>
                <TextPrimary className='mb-2'>
                  Date of birth
                </TextPrimary>
                <DateInput
                  open={dateOpen}
                  date={dateOfBirth ?? new Date()}
                  selectedDate={dateOfBirth}
                  onCancel={toggleDateOpen}
                  onConfirm={handleDateConfirm}
                  togglePicker={toggleDateOpen}
                  error={errors.birthdate}
                />
              </View>
            </View>
            <Button
              disabled={!isValid}
              size='small'
              onPress={handleSubmit(handleSaveChanges)}
            >
              Save Changes
            </Button>
            <Button
              disabled={!isValid}
              className='mt-3'
              size='small'
              onPress={handleChangePassword}
            >
              Change Password
            </Button>
            <DeleteOrLogout />
          </View>
        </View>
      </KeyboardAvoid>
      <ActionSheet
        height={200}
        title='Gender'
        ref={pickerSheetRef}
      >
        {GENDER_DATA.map((item) => {
          const selected = item.value == gender;

          return (
            <TouchableOpacity
              key={item.id}
              onPress={() => handleGenderSelectPress(item.value as Gender)}
              className={`w-full h-12 justify-center rounded-md mt-4 ${selected && 'bg-secondary-bg'}`}
            >
              <TextPrimary className='ml-5'>
                {item.name}
              </TextPrimary>
            </TouchableOpacity>
          )
        })}
      </ActionSheet>
    </SafeAreaView>
  );
}

export default EditProfileScreen;
