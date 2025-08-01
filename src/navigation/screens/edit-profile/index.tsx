import React, { useRef, useState, useEffect, useCallback } from 'react';
import { View, Text, StatusBar, TouchableOpacity } from 'react-native';
import {
  SafeAreaView,
  useSafeAreaInsets
} from 'react-native-safe-area-context';
import {
  launchCamera,
  launchImageLibrary,
  type Asset
} from 'react-native-image-picker';
import messaging from '@react-native-firebase/messaging';
import Toast from 'react-native-toast-message';
import { BottomSheetModal } from '@gorhom/bottom-sheet';
import { useForm, useWatch } from 'react-hook-form';
import { GoogleSignin } from '@react-native-google-signin/google-signin';

import Title from 'components/typography/title';
import IconButton from 'components/icon-button';
import TextInput from 'components/form/text-input';
import DateInput from 'components/form/date-input';
import Caption from 'components/typography/caption';
import LoadingModal from 'components/modals/loading';
import KeyboardAvoid from 'components/keyboard-avoid';
import StyledFastImage from 'components/styled/fast-image';
import ImagePickerContainer from 'components/image-picker';
import TextPrimary from 'components/typography/text-primary';
import ActionSheet from 'components/bottom-sheets/action-sheet';
import Accordion from 'components/accordion';
import ToggleSwitch from 'components/toggle-switch';
import NoticeModal from 'components/NoticeModal';

import type { MenuSheetButtonProps } from 'components/menu-sheet-button';

import { sendOTP } from 'services/otp';
import {
  deleteAccount,
  editDescriptionProfile,
  editProfile,
  logout
} from 'services/user';
import {
  switcherBalance,
  switcherLastMounthProfit,
  switchernoShowOnlineAndNoOneSeeWhen,
  switcherOnlineAndAllSeeWhen,
  switcherOnlineAndNoOneSeeWhen,
  switcherShowMyStars,
  switcherShowWhenIType,
  switcherTotalEarned,
  switchPrivateProfile
} from 'services/user/switchers-funtions';
import useCustomLink from 'services/user/get-custom-link';
import { createCustomLink } from 'services/user/create-custom-link';

import useUser from 'store/user';
import { mirrorflyLogout, logoutClearVariables } from 'services/mirrorfly';
import { wait } from 'lib/utils/wait';
import {
  getDateForBirthdate,
  getLeftDateFromSeconds,
  createDateFromBirthdate,
  getBirthdateAge,
  formatDateToCustomFormat
} from 'lib/utils/date';
import useToggle from 'hooks/useToggle';
import { showErrorToast, showSuccessToast } from 'lib/utils/toast';
import { requestCameraPermission } from 'lib/utils/camera';
import { clearGoogleCredentials } from 'lib/utils/google-auth';
import { clearUserCredentials } from 'lib/utils/user';
import { GENDER_DATA } from 'lib/constants/gender';
import { IS_ANDROID } from 'lib/constants/platform';
import type { User } from 'types/base/User';
import type { Gender } from 'types/common/Gender';
import type { MyProfileStackScreenProps } from 'types/navigation';
import GalleryIcon from 'assets/svgs/gallery.svg';
import BackIcon from 'assets/svgs/arrow-left-sec.svg';
// import PenIcon from 'assets/svgs/pen.svg';
import SettingsIcon from 'assets/svgs/settings.svg';
import SuccessIcon from 'assets/svgs/success-tick.svg';
import CloseIcon from 'assets/svgs/plus.svg';
import CalendarIcon from 'assets/svgs/calendar.svg';
import StarIcon from 'assets/svgs/empty-star.svg';
// import ArchiveIcon from 'assets/svgs/archive.svg';
// import PurchasedIcon from 'assets/svgs/purchased.svg';
import CancelIcon from 'assets/svgs/cancel.svg';
import VerifyIcon from 'assets/svgs/verify.svg';
import dayjs from 'dayjs';

interface UserData {
  avatar: string | null | any;
  name: string;
  surname: string;
  nickname: string;
  email: string;
  gender: string;
  birthdate: Date | null;
  info: string;
  link: {
    name: string;
    link: string;
  };
}

interface ProfilePermission {
  privateProfile: boolean;
  showMyStars: boolean;
  showWhenIType: boolean;
  balance: boolean;
  lastMonthProfit: boolean;
  totalEarned: boolean;
  onlineFirst: boolean;
  onlineSecond: boolean;
  onlineThird: boolean;
}

interface CustomError {
  response?: {
    data?: {
      error?: string | { message: string; expire: number };
    };
  };
}

function EditProfileScreen({
  navigation
}: MyProfileStackScreenProps<'EditProfile'>) {
  const user = useUser(state => state.user);
  const setUser = useUser(state => state.setUser);
  const [dateOpen, toggleDateOpen] = useToggle(false);
  const [wallpaperFile, setWallpaperFile] = useState<Asset | undefined>(
    undefined
  );
  const { top } = useSafeAreaInsets();
  const pickerSheetRef = useRef<BottomSheetModal>(null);
  const [isSendingOTP, setIsSendingOTP] = useState(false);
  const [isChangeEmail, setIsChangeEmail] = useState(false);
  const { data: dataCustomLink, isLoading } = useCustomLink();
  const {
    control,
    handleSubmit,
    watch,
    setValue,
    setError,
    clearErrors,
    formState: { errors, isSubmitting, dirtyFields }
  } = useForm<UserData>({
    defaultValues: {
      avatar: user?.profile_photo,
      name: user?.username.split(' ')[0],
      surname:
        user && user?.username.split(' ').length > 1
          ? user?.username.split(' ')[1]
          : '',
      nickname: user?.nickname,
      email: user?.email || '',
      gender: user?.gender || '',
      birthdate: createDateFromBirthdate(user?.birthdate!),
      info: user?.description || '',
      link: {
        name: dataCustomLink?.link_type || '',
        link: dataCustomLink?.link_url || ''
      }
    }
  });

  const [permission, setPermission] = useState<ProfilePermission>({
    privateProfile: false,
    showMyStars: false,
    showWhenIType: false,
    balance: false,
    lastMonthProfit: false,
    totalEarned: false,
    onlineFirst: false,
    onlineSecond: false,
    onlineThird: false
  });
  const formData = useWatch({ control });
  const gender = formData.gender;
  // const dateOfBirth = formData.birthdate;
  const [description, setDescription] = useState('');
  const [isLoadingSwitchers, setIsLoadingSwitchers] = useState(false);
  const isChanged = Object.keys(dirtyFields).length > 0;
  const isButtonEnabled =
    wallpaperFile ||
    isChanged ||
    user?.birthdate !== formatDateToCustomFormat(watch('birthdate') as Date) ||
    user?.gender !== watch('gender') ||
    typeof watch('avatar') !== 'string';

  const links: MenuSheetButtonProps[] = [
    // {
    //   icon: <ArchiveIcon color='white' />,
    //   text: 'Archive'
    // },
    // {
    //   icon: <PurchasedIcon color='white' />,
    //   text: 'Ads intensity',
    //   onPress: () => navigation.navigate('AdsIntensity')
    // },
    {
      icon: <CancelIcon color='white' />,
      text: 'Black list',
      onPress: () => navigation.navigate('BlackList')
    },
    {
      icon: <VerifyIcon />,
      text: 'Change password',
      onPress: () => handleChangePassword()
    },
    {
      icon: <SettingsIcon />,
      text: 'Notification settings',
      onPress: () => navigation.navigate('NotificationsSettings')
    },
    // {
    //   icon: <SettingsIcon />,
    //   text: 'Attention Settings',
    //   onPress: () => navigation.navigate('AttentionSettings')
    // },
    {
      icon: <StarIcon color='white' width={18} height={18} className='mx-1' />,
      text: 'Starred Users',
      onPress: () => navigation.navigate('StarredUsers')
    }
  ];

  async function togglePermission(
    key:
      | 'privateProfile'
      | 'showMyStars'
      | 'showWhenIType'
      | 'balance'
      | 'lastMonthProfit'
      | 'totalEarned'
      | 'onlineFirst'
      | 'onlineSecond'
      | 'onlineThird'
  ) {
    try {
      setIsLoadingSwitchers(true);

      if (
        key === 'onlineFirst' ||
        key === 'onlineSecond' ||
        key === 'onlineThird'
      ) {
        const newPermissionState = { ...permission };

        if (key === 'onlineFirst') {
          newPermissionState.onlineFirst = !permission.onlineFirst;
          newPermissionState.onlineSecond = false;
          newPermissionState.onlineThird = false;
        } else if (key === 'onlineSecond') {
          newPermissionState.onlineSecond = !permission.onlineSecond;
          newPermissionState.onlineFirst = false;
          newPermissionState.onlineThird = false;
        } else if (key === 'onlineThird') {
          newPermissionState.onlineThird = !permission.onlineThird;
          newPermissionState.onlineFirst = false;
          newPermissionState.onlineSecond = false;
        }

        setPermission(newPermissionState);
      } else {
        setPermission(prevState => ({
          ...prevState,
          [key]: !prevState[key]
        }));
      }

      const switcherFunctions: Record<string, () => Promise<User>> = {
        privateProfile: async () => {
          const user = await switchPrivateProfile();
          return user as unknown as User;
        },
        showMyStars: async () => {
          const user = await switcherShowMyStars();
          return user as unknown as User;
        },
        showWhenIType: async () => {
          const user = await switcherShowWhenIType();
          return user as unknown as User;
        },
        balance: async () => {
          const user = await switcherBalance();
          return user as unknown as User;
        },
        lastMonthProfit: async () => {
          const user = await switcherLastMounthProfit();
          return user as unknown as User;
        },
        totalEarned: async () => {
          const user = await switcherTotalEarned();
          return user as unknown as User;
        },
        onlineFirst: async () => {
          const user = await switcherOnlineAndAllSeeWhen();
          return user as unknown as User;
        },
        onlineSecond: async () => {
          const user = await switcherOnlineAndNoOneSeeWhen();
          return user as unknown as User;
        },
        onlineThird: async () => {
          const user = await switchernoShowOnlineAndNoOneSeeWhen();
          return user as unknown as User;
        }
      };

      if (switcherFunctions[key]) {
        const res = await switcherFunctions[key]();
        if (res) {
          setUser({
            ...(user as User),
            ...res
          });
          showSuccessToast('Successfully updated');
        } else {
          showErrorToast('Failed to update');
        }
      } else {
        console.error(`No function defined for key: ${key}`);
      }
    } catch (error) {
      console.error('Error toggling permission:', error);
    } finally {
      setIsLoadingSwitchers(false);
    }
  }

  const handleImagePickerPress = useCallback(
    async (type: 'profile' | 'wallpaper') => {
      try {
        const result = await launchImageLibrary({
          mediaType: 'photo',
          presentationStyle: 'fullScreen'
        });

        const firstFile = result?.assets?.[0];
        const hasFileWithDimensions =
          firstFile && firstFile.width && firstFile.height;

        if (hasFileWithDimensions) {
          if (type === 'profile') {
            setValue('avatar', firstFile);
          }

          if (type === 'wallpaper') {
            setWallpaperFile(firstFile);
          }
        }

        if (!hasFileWithDimensions && !result.didCancel) {
          Toast.show({
            type: 'error',
            text1: 'This file can not be selected'
          });
        }

        if (result.errorCode) {
          Toast.show({
            type: 'error',
            text1: 'Camera can not be used in this device'
          });
        }
      } catch (err) {
        console.warn(err);
      }
    },
    []
  );

  const handleChooseCameraOrGallery = useCallback(
    async (type: 'camera' | 'gallery') => {
      if (type === 'camera' && IS_ANDROID) {
        await requestCameraPermission();
      }

      try {
        const launchFunc =
          type === 'camera' ? launchCamera : launchImageLibrary;

        const result = await launchFunc({
          mediaType: 'photo',
          presentationStyle: 'fullScreen'
        });

        const firstFile = result?.assets?.[0];
        const hasFileWithDimensions =
          firstFile && firstFile.width && firstFile.height;

        const MAX_SIZE_MB = 2;
        const MAX_SIZE_BYTES = MAX_SIZE_MB * 1024 * 1024;

        if (hasFileWithDimensions) {
          if (firstFile.fileSize && firstFile.fileSize <= MAX_SIZE_BYTES) {
            setValue('avatar', firstFile);
          } else {
            Toast.show({
              type: 'error',
              text1: 'Error!',
              text2: 'Selected photo must be under 2MB'
            });
          }
        }

        if (!hasFileWithDimensions && !result.didCancel) {
          Toast.show({
            type: 'error',
            text1: 'This file can not be selected'
          });
        }

        if (result.errorCode) {
          Toast.show({
            type: 'error',
            text1: 'Camera can not be used in this device'
          });
        }
      } catch (err) {
        console.warn(err);
      }
    },
    []
  );

  const handleDateConfirm = useCallback(
    (date: Date) => {
      setValue('birthdate', date, { shouldValidate: true });

      if (errors.birthdate) {
        clearErrors('birthdate');
      }

      toggleDateOpen();
    },
    [errors]
  );

  const handlePresentPickerSheet = useCallback(() => {
    pickerSheetRef.current?.present();
  }, []);

  const handleGenderSelectPress = useCallback(
    (value: Gender) => {
      if (gender != value) {
        setValue('gender', value);
      }

      pickerSheetRef.current?.dismiss();
    },
    [gender]
  );

  async function handleSaveChanges(data: UserData) {
    console.log('edit', '--------+++++++++++++------');
    // #510 Added minimum and maximum value of username + name
    if (data.name.length < 3) {
      setError('name', { message: 'Name must be at least 3 characters long' });
      return;
    }

    if (data.surname.length < 5) {
      setError('surname', {
        message: 'Surname must be at least 3 characters long'
      });
      return;
    }

    if (data.birthdate) {
      const age = getBirthdateAge(data.birthdate);

      if (age < 18) {
        setError('birthdate', { message: 'Age must be 18 or older' });

        return;
      }
    }

    try {
      const formData = new FormData();

      const { nickname, name, surname, birthdate, gender, avatar, info, link } =
        data;

      if (typeof avatar !== 'string') {
        const fileWithName = {
          ...avatar,
          name: avatar.fileName
        };

        formData.append('profile_photo', fileWithName);
      }

      if (wallpaperFile) {
        const fileWithName = {
          ...wallpaperFile,
          name: wallpaperFile.fileName
        };

        formData.append('wallpaper', fileWithName);
      }

      const requestData = {
        nickname,
        username: `${name}${' '}${surname}`,
        ...(gender ? { gender } : {}),
        ...(birthdate ? { birthdate: getDateForBirthdate(birthdate) } : {}),
        interests: user?.interests || null
      };
      const test = JSON.stringify(requestData);
      formData.append('data', test);

      const res = await editProfile(formData);

      if (res.user) {
        setUser({
          ...(user as User),
          ...res.user
        });

        showSuccessToast('Successfully updated');
      } else {
        showErrorToast();
      }

      if (info !== description) {
        const data = {
          description: info
        };

        const resDescr = await editDescriptionProfile(data);

        if (resDescr) {
          setUser({
            ...(user as User),
            description: resDescr.description
          });
        }
      }

      if (
        link.link !== dataCustomLink?.link_url ||
        link.name !== dataCustomLink?.link_type
      ) {
        const data = {
          link_type: link.name,
          link_url: link.link
        };

        await createCustomLink(data);
      }
    } catch (error: any) {
      console.error('Edit profile error:', error);
      console.log(
        'Error response:',
        error.response?.data,
        '------------------------------------------'
      );

      if (
        error.code === 'NETWORK_ERROR' ||
        error.message?.includes('Network Error')
      ) {
        showErrorToast(
          'Network error: Please check your internet connection and try again'
        );
      } else if (
        error.code === 'ECONNABORTED' ||
        error.message?.includes('timeout')
      ) {
        showErrorToast('Request timeout: Please try again');
      } else if (error.response?.status === 422) {
        showErrorToast('Validation error: Please check your input data');
      } else if (error.response?.data?.error) {
        const errorText = error.response.data.error;
        showErrorToast(`Profile editing error: ${errorText}`);
      } else if (error.response?.status === 401) {
        showErrorToast('Authentication error: Please login again');
      } else if (error.response?.status === 403) {
        showErrorToast('Access denied: You do not have permission');
      } else if (error.response?.status >= 500) {
        showErrorToast('Server error: Please try again later');
      } else {
        showErrorToast('Profile editing failed. Please try again.');
      }
    }
  }

  function handleChangePassword() {
    navigation.navigate('ChangePasswordStack', {
      screen: 'Password'
    });
  }

  async function handleChangeEmailPress() {
    setIsSendingOTP(true);

    try {
      await sendOTP({
        identity: user?.email!,
        purpose: 'CHANGE_IDENTITY_OLD',
        user_id: user?.user_id!
      });

      setIsSendingOTP(false);

      navigation.navigate('ChangeEmailStack', {
        screen: 'OldEmailOTP'
      });
    } catch (err) {
      setIsSendingOTP(false);

      const error = (err as CustomError).response?.data?.error;

      if (typeof error === 'string') {
        showErrorToast(error);
      }

      if (typeof error !== 'string' && error?.message && error?.expire) {
        const errorMessage = getLeftDateFromSeconds(error?.expire);
        showErrorToast(`${error?.message}, ${errorMessage}`);
      }
    }
  }

  useEffect(() => {
    if (dataCustomLink) {
      setValue('link.name', dataCustomLink.link_type || '');
      setValue('link.link', dataCustomLink.link_url || '');
    }
  }, [dataCustomLink]);

  useEffect(() => {
    if (user) {
      const showOnline = user?.show_online;
      const showNoOneSeesWhenYouWereLastOnline =
        user?.show_no_one_sees_when_you_were_last_online;

      setPermission({
        privateProfile: user?.private_profile,
        showMyStars: user?.show_my_stars,
        showWhenIType: user?.show_when_i_type,
        balance: user?.show_balance,
        lastMonthProfit: user?.show_last_mounth_profit,
        totalEarned: user?.show_total_earned,
        onlineFirst: showOnline && showNoOneSeesWhenYouWereLastOnline,
        onlineSecond: showOnline && !showNoOneSeesWhenYouWereLastOnline,
        onlineThird: !showOnline && !showNoOneSeesWhenYouWereLastOnline
      });

      setDescription(user.description || '');
    }
  }, []);

  return (
    <SafeAreaView className='flex-1' edges={['bottom', 'left', 'right']}>
      <StatusBar translucent backgroundColor='transparent' />
      {(isSubmitting || isSendingOTP || isLoadingSwitchers) && <LoadingModal />}
      <KeyboardAvoid>
        <View className='w-full h-[198px] rounded-b-2xl overflow-hidden items-center justify-center'>
          <StyledFastImage
            className='w-full h-full'
            source={
              user?.wallpaper || wallpaperFile
                ? { uri: wallpaperFile?.uri ?? user?.wallpaper }
                : require('assets/images/default-wallpaper.webp')
            }
          />
          <IconButton
            onPress={() => navigation.goBack()}
            style={{ top: top + (IS_ANDROID ? 10 : 0) }}
            className='w-10 h-10 absolute left-4 '>
            <BackIcon />
          </IconButton>
          <View className='absolute h-[42px] rounded-[10px] overflow-hidden'>
            {/* <BlurView
              style={{ ...StyleSheet.absoluteFillObject }}
              blurType='dark'
              blurAmount={24}
              reducedTransparencyFallbackColor='white'
            /> */}
            <TouchableOpacity
              onPress={() => handleImagePickerPress('wallpaper')}
              className='flex-row items-center px-4 h-[42px] rounded-[10px] bg-[#23262de6]'>
              <GalleryIcon />
              <Caption className='ml-2 text-gray-9'>Change wallpaper</Caption>
            </TouchableOpacity>
          </View>
        </View>
        <View className='bottom-2 mt-[-35px]'>
          <View className='items-center'>
            <ImagePickerContainer
              file={formData.avatar?.uri ?? user?.profile_photo}
              handleChooseCameraOrGallery={handleChooseCameraOrGallery}
            />
            <Title className='text-2xl mt-5 mb-2'>{user?.username}</Title>
            <View className='flex-row'>
              <Text className='font-inter text-xs font-normal text-gray-1 mr-3'>
                {watch('info')}
              </Text>
              {/* <IconButton>
                <PenIcon
                  width={16}
                  height={16}
                  color='rgba(113, 113, 113, 1)'
                />
              </IconButton> */}
            </View>
            {/* <Text className='font-inter text-xs font-normal text-red mt-2'>
              Portfolio on Behance
            </Text> */}
          </View>
          <View className='mx-3 mt-4'>
            {/* #510 Added minimum and maximum value of username + name */}
            <TextInput
              name='name'
              control={control}
              error={errors.name}
              label='Name'
              labelClassName='font-inter text-sm font-normal text-gray-5'
              wrapperClassName='rounded-lg h-[48px] bg-primary-bg border-gray-2'
              className='text-base'
              placeholder='Name'
              placeholderTextColor='#ffffff33'
              maxLength={32}
            />
            {/* #510 Added minimum and maximum value of username + name */}
            <TextInput
              name='surname'
              control={control}
              error={errors.surname}
              label='Surname'
              labelClassName='font-inter text-sm font-normal text-gray-5 mt-3'
              wrapperClassName='rounded-lg h-[48px] bg-primary-bg border-gray-2'
              className='text-base'
              placeholder='Surname'
              placeholderTextColor='#ffffff33'
              maxLength={32}
            />
            <TextInput
              name='nickname'
              control={control}
              error={errors.nickname}
              label='Nickname'
              labelClassName='font-inter text-sm font-normal text-gray-5 mt-3'
              wrapperClassName='rounded-lg h-[48px] bg-primary-bg border-gray-2'
              className='text-base'
              placeholder='Nickname'
              placeholderTextColor='#ffffff33'
              maxLength={20}
            />
            <TextInput
              name='email'
              control={control}
              error={errors.email}
              label='Email'
              editable={false}
              labelClassName='font-inter text-sm font-normal text-gray-5 mt-3'
              wrapperClassName='rounded-lg h-[48px] bg-primary-bg border-gray-2'
              className='text-base'
              endIcon={
                user?.auth_type == 'internal' ? (
                  // <>
                  //   {!isChangeEmail ? (
                  //     <IconButton
                  //       className='mr-4 w-9 h-9'
                  //       onPress={() => setIsChangeEmail(true)}>
                  //       <SettingsIcon />
                  //     </IconButton>
                  //   ) : (
                  //     <View className='flex-row items-center mx-4 '>
                  //       <IconButton
                  //         onPress={handleChangeEmailPress}
                  //         className='w-6 h-6'>
                  //         <SuccessIcon color='white' />
                  //       </IconButton>
                  //       <IconButton
                  //         className='rotate-45 ml-2 w-6 h-6'
                  //         onPress={() => {
                  //           setIsChangeEmail(false);
                  //         }}>
                  //         <CloseIcon width={14} height={14} />
                  //       </IconButton>
                  //     </View>
                  //   )}
                  // </>
                  <IconButton
                    className='mr-4 w-9 h-9'
                    onPress={handleChangeEmailPress}>
                    <SettingsIcon />
                  </IconButton>
                ) : undefined
              }
            />
            <View className='flex-row space-x-2 mt-3'>
              <View className='flex-1'>
                <TextPrimary className='mb-2 font-inter text-sm font-normal text-gray-5'>
                  Gender
                </TextPrimary>
                <TouchableOpacity
                  onPress={handlePresentPickerSheet}
                  className='flex-1 border border-gray-2 rounded-lg max-h-[48px] bg-primary-bg justify-center'>
                  <TextPrimary
                    className={`capitalize ml-5 font-inter text-sm font-normal text-lm-primary ${
                      !gender && 'text-gray-5'
                    }`}>
                    {gender || 'Gender'}
                  </TextPrimary>
                </TouchableOpacity>
              </View>
              <View className='flex-1'>
                <TextPrimary className='mb-2 font-inter text-sm font-normal text-gray-5'>
                  Date of birth
                </TextPrimary>
                <DateInput
                  open={dateOpen}
                  date={watch('birthdate') ?? new Date()}
                  selectedDate={watch('birthdate')}
                  onCancel={toggleDateOpen}
                  onConfirm={handleDateConfirm}
                  togglePicker={toggleDateOpen}
                  error={errors.birthdate}
                  endIcon={<CalendarIcon color='red' />}
                  wrapperClassname='pr-4 border-gray-2 rounded-lg max-h-[48px] bg-primary-bg'
                />
              </View>
            </View>
            <TextInput
              name='info'
              control={control}
              error={errors.info}
              label='Additional Info (optional)'
              labelClassName='font-inter text-sm font-normal text-gray-5 mt-3'
              wrapperClassName='rounded-lg h-[48px] bg-primary-bg border-gray-2'
              className='text-base'
              placeholder='Additional Info (optional)'
              placeholderTextColor='#ffffff33'
            />
            <View className='p-4 border border-blue-2 rounded-2xl mt-3'>
              <Text className='font-inter text-sm font-normal text-lm-primary'>
                My custom link <Text className='text-gray-5'>(optional)</Text>
              </Text>
              <TextInput
                name='link.name'
                control={control}
                error={errors.link?.name}
                label='Name'
                labelClassName='font-inter text-sm font-normal text-gray-5 mt-6'
                wrapperClassName='mb-0 rounded-lg h-[48px] bg-primary-bg border-gray-2'
                className='text-base'
                placeholder='Name'
                placeholderTextColor='#ffffff33'
              />
              <TextInput
                name='link.link'
                control={control}
                error={errors.link?.link}
                label='Link'
                labelClassName='font-inter text-sm font-normal text-gray-5 mt-4'
                wrapperClassName='rounded-lg h-[48px] bg-primary-bg border-gray-2'
                className='text-base'
                placeholder='Link'
                placeholderTextColor='#ffffff33'
              />
            </View>
            <Accordion title='Confidentiality' st='mt-4'>
              <View className='px-4'>
                <View className='flex-row items-center justify-between py-5 border-b border-blue-2 px-4'>
                  <Text className='font-inter text-sm font-normal text-gray-5'>
                    Private profile
                  </Text>
                  <ToggleSwitch
                    value={permission.privateProfile}
                    onToggle={() => togglePermission('privateProfile')}
                  />
                </View>
                <View className='flex-row items-center justify-between py-5 border-b border-blue-2 px-4'>
                  <Text className='font-inter text-sm font-normal text-gray-5'>
                    Show my stars
                  </Text>
                  <ToggleSwitch
                    value={permission.showMyStars}
                    onToggle={() => togglePermission('showMyStars')}
                  />
                </View>
                <View className='flex-row items-center justify-between py-5 border-b border-blue-2 px-4'>
                  <Text className='font-inter text-sm font-normal text-gray-5'>
                    Show when I type
                  </Text>
                  <ToggleSwitch
                    value={permission.showWhenIType}
                    onToggle={() => togglePermission('showWhenIType')}
                  />
                </View>
              </View>
              {/* <Accordion title='Show my AlemX earnings' st='mx-4' hiddenLine>
                <View className='px-8'>
                  <View className='flex-row items-center justify-between py-5 pt-2'>
                    <Text className='font-inter text-sm font-normal text-gray-5'>
                      Balance
                    </Text>
                    <ToggleSwitch
                      value={permission.balance}
                      onToggle={() => togglePermission('balance')}
                    />
                  </View>
                  <View className='flex-row items-center justify-between py-5'>
                    <Text className='font-inter text-sm font-normal text-gray-5'>
                      Last month profit
                    </Text>
                    <ToggleSwitch
                      value={permission.lastMonthProfit}
                      onToggle={() => togglePermission('lastMonthProfit')}
                    />
                  </View>
                  <View className='flex-row items-center justify-between py-5'>
                    <Text className='font-inter text-sm font-normal text-gray-5'>
                      Total earned
                    </Text>
                    <ToggleSwitch
                      value={permission.totalEarned}
                      onToggle={() => togglePermission('totalEarned')}
                    />
                  </View>
                </View>
                <View className='border-b border-blue-2 mx-4 mt-4' />
              </Accordion> */}
              <Accordion title='Last Seen & Online' st='mx-4' hiddenLine>
                <View className='px-8'>
                  <View className='flex-row items-center justify-between pb-3 pt-2'>
                    <View>
                      <Text className='font-inter text-sm font-normal text-gray-5'>
                        Online
                      </Text>
                      <Text className='font-inter text-[10px] font-normal text-gray-5'>
                        and everyone can see when you were last online
                      </Text>
                    </View>
                    <ToggleSwitch
                      value={permission.onlineFirst}
                      onToggle={() => togglePermission('onlineFirst')}
                    />
                  </View>
                  <View className='flex-row items-center justify-between py-2'>
                    <View>
                      <Text className='font-inter text-sm font-normal text-gray-5'>
                        Online
                      </Text>
                      <Text className='font-inter text-[10px] font-normal text-gray-5'>
                        and no one sees when you were last online
                      </Text>
                    </View>
                    <ToggleSwitch
                      value={permission.onlineSecond}
                      onToggle={() => togglePermission('onlineSecond')}
                    />
                  </View>
                  <View className='flex-row items-center justify-between py-5'>
                    <Text className='font-inter text-sm font-normal text-gray-5'>
                      No one sees when you were last online
                    </Text>
                    <ToggleSwitch
                      value={permission.onlineThird}
                      onToggle={() => togglePermission('onlineThird')}
                    />
                  </View>
                </View>
              </Accordion>
            </Accordion>
            <View
              className='px-4 pt-7'
              style={{
                rowGap: 24
              }}>
              {links.map((item, index) => (
                <TouchableOpacity
                  className='flex-row items-center'
                  key={index}
                  onPress={item.onPress}>
                  {item.icon}
                  <Text className='font-inter text-sm font-normal ml-2 text-gray-5'>
                    {item.text}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
          <TouchableOpacity
            disabled={!isButtonEnabled}
            onPress={handleSubmit(handleSaveChanges)}
            className={`
    bg-red-1 rounded-lg justify-center items-center h-[49px] mx-4 mt-9
    ${isButtonEnabled ? 'opacity-100' : 'opacity-50'}
  `}>
            <Text className='font-inter text-sm font-semibold text-lm-primary'>
              UPDATE PROFILE
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            className='rounded-lg justify-center items-center h-[49px] mx-4 mt-2'
            onPress={() => navigation.goBack()}>
            <Text className='font-inter text-sm font-semibold text-lm-primary'>
              Cancel
            </Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoid>
      <ActionSheet height={200} title='Gender' ref={pickerSheetRef}>
        {GENDER_DATA.map(item => {
          const selected = item.value == gender;

          return (
            <TouchableOpacity
              key={item.id}
              onPress={() => handleGenderSelectPress(item.value as Gender)}
              className={`w-full h-12 justify-center rounded-md mt-4 ${
                selected && 'bg-secondary-bg'
              }`}>
              <TextPrimary className='ml-5'>{item.name}</TextPrimary>
            </TouchableOpacity>
          );
        })}
      </ActionSheet>
    </SafeAreaView>
  );
}

export default EditProfileScreen;
