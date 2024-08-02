import React, {
  useState,
  useEffect,
  useCallback,
} from 'react';
import {
  View,
  StatusBar,
  TouchableOpacity,
} from 'react-native';
import { MotiView } from 'moti';
import { useForm } from 'react-hook-form';
import Toast from 'react-native-toast-message';
import { Picker } from '@react-native-picker/picker';
import { zodResolver } from '@hookform/resolvers/zod';
import { SafeAreaView } from 'react-native-safe-area-context';
import { launchImageLibrary, type Asset } from 'react-native-image-picker';
import type { ItemValue } from '@react-native-picker/picker/typings/Picker';

import {
  getDateForBirthdate,
  getLeftDateFromSeconds,
  createDateFromBirthdate,
} from 'lib/utils/date';
import useUser from 'store/user';
import { COLORS } from 'lib/colors';
import Avatar from 'components/avatar';
import Button from 'components/button';
import { sendOTP } from 'services/otp';
import useToggle from 'hooks/useToggle';
import { editProfile } from 'services/user';
import ToggleSwitch from 'components/switch';
import IconButton from 'components/icon-button';
import Title from 'components/typography/title';
import DeleteOrLogout from './delete-or-logout';
import { showErrorToast } from 'lib/utils/toast';
import TextInput from 'components/form/text-input';
import { GENDER_DATA } from 'lib/constants/gender';
import DateInput from 'components/form/date-input';
import Caption from 'components/typography/caption';
import LoadingModal from 'components/modals/loading';
import KeyboardAvoid from 'components/keyboard-avoid';
import PickerInput from 'components/form/picker-input';
import NicknameInput from 'components/form/nickname-input';
import StyledFastImage from 'components/styled/fast-image';
import TextPrimary from 'components/typography/text-primary';
import { editProfileSchema } from 'lib/validations/edit-profile';
import { Gender } from 'types/enums/Gender';
import type { User } from 'types/base/User';
import type { EditProfileFormData } from 'types/form/edit-profile';
import type { MyProfileStackScreenProps } from 'types/navigation';
import CameraIcon from 'assets/svgs/camera.svg';
import GalleryIcon from 'assets/svgs/gallery.svg';


function EditProfileScreen({ navigation }: MyProfileStackScreenProps<'EditProfile'>) {
  const user = useUser(state => state.user);
  const setUser = useUser(state => state.setUser);
  const [dateOpen, toggleDateOpen] = useToggle(false);
  const [wallpaperFile, setWallpaperFile] = useState<Asset | undefined>(undefined);
  const [profilePhotoFile, setProfilePhotoFile] = useState<Asset | undefined>(undefined);

  const [isSendingOTP, setIsSendingOTP] = useState(false);
  const [showSoonMessage, setShowSoonMessage] = useState(false);

  useEffect(() => {
    if (!showSoonMessage) return;

    const timeout = setTimeout(() => {
      setShowSoonMessage(false);
    }, 2000);

    return () => clearTimeout(timeout);
  }, [showSoonMessage]);

  const [showStars, toggleShowStars] = useToggle(true);
  const [showWallet, toggleShowWallet] = useToggle(true);
  const [showEarnings, toggleShowEarnings] = useToggle(true);

  const {
    watch,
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
      gender: user?.gender === 'male' ? Gender.Male : Gender.Female,
    }
  });

  const dateOfBirth = watch('birthdate');
  const gender = watch('gender');

  const formData = watch();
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
          setProfilePhotoFile(firstFile);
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

  const handleDateConfirm = useCallback((date: Date) => {
    setValue('birthdate', date);
    toggleDateOpen();
  }, []);

  const handleGenderValueChange = useCallback((value: ItemValue) => {
    setValue('gender', Number(value));
  }, []);

  async function handleSaveChanges(data: EditProfileFormData) {
    try {
      const formData = new FormData();

      if (profilePhotoFile) {
        const fileWithName = {
          ...profilePhotoFile,
          name: profilePhotoFile.fileName,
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
        gender: data.gender === Gender.Male ? 'male' : 'female',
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

  function handleChangePassword() {
    navigation.navigate('ChangePasswordStack', {
      screen: 'Password',
    });
  }

  async function handleChangeEmailPress() {
    setIsSendingOTP(true);

    try {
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
                : require('assets/images/profile-banner.png'
              )
            }
          />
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
            <View>
              <Avatar
                className='w-[86px] h-[86px]'
                circleType='default'
                source={{ uri: profilePhotoFile?.uri ?? user?.profile_photo }}
              />
              <IconButton
                rounded
                onPress={() => handleImagePickerPress('profile')}
                className='absolute bottom-0 right-[-4] bg-dm-tertiary'
              >
                <CameraIcon
                  width={12}
                  height={12}
                  fill='#FFFFFF'
                />
              </IconButton>
            </View>
            <Title className='text-2xl mt-5'>
              {user?.username}
            </Title>
            <NicknameInput
              name='nickname'
              control={control}
              error={errors.nickname}
            />
          </View>
          <View className='mx-3'>
            <View className='mb-5'>
              <View className='flex-row items-center justify-between mb-5'>
                <TextPrimary>
                  Show my funds in wallet
                </TextPrimary>
                <ToggleSwitch
                  value={showWallet}
                  onChange={() => setShowSoonMessage(true)}
                />
              </View>
              <View className='flex-row items-center justify-between mb-5'>
                <TextPrimary>
                  Show my AlemX earnings
                </TextPrimary>
                <ToggleSwitch
                  value={showEarnings}
                  onChange={() => setShowSoonMessage(true)}
                />
              </View>
              <View className='flex-row items-center justify-between mb-5'>
                <TextPrimary>
                  Show my stars
                </TextPrimary>
                <ToggleSwitch
                  value={showStars}
                  onChange={() => setShowSoonMessage(true)}
                />
              </View>
              {showSoonMessage && (
                <MotiView
                  from={{
                    opacity: 0,
                    bottom: -40
                  }}
                  animate={{
                    opacity: 1,
                    bottom: 80,
                  }}
                  exit={{
                    opacity: 0,
                    bottom: -40
                  }}
                  transition={{
                    type: 'timing',
                    duration: 1000
                  }}
                  className='absolute w-[90%] mx-5 z-50 py-4 border border-red rounded-md'
                >
                  <TextPrimary className='font-int-semibold text-center'>
                    Will soon be available for you.
                  </TextPrimary>
                </MotiView>
              )}
            </View>
            <TextInput
              name='username'
              control={control}
              error={errors.username}
              label='Name'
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
                <View className='flex-1 border border-black rounded-2xl'>
                  <PickerInput
                    selectedValue={gender}
                    onValueChange={handleGenderValueChange}
                    className='flex-1'
                  >
                    {GENDER_DATA.map(item => (
                      <Picker.Item
                        key={item.id}
                        label={item.name}
                        value={item.id}
                        color={COLORS.txtDmPrimary}
                        style={{ backgroundColor: COLORS.primaryBg }}
                      />
                    ))}
                  </PickerInput>
                </View>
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
    </SafeAreaView>
  );
}

export default EditProfileScreen;
