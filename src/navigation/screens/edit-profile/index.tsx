import React, { useState, useEffect, useCallback, useContext } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Modal,
  Pressable,
  Alert,
  ScrollView
} from 'react-native';
import {
  SafeAreaView,
  useSafeAreaInsets
} from 'react-native-safe-area-context';
import { launchImageLibrary, type Asset } from 'react-native-image-picker';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import IconButton from 'components/icon-button';
import ProfileEditIcon from 'assets/svgs/profileEditIcon.svg';
import DateInput from 'components/form/date-input';
import LoadingModal from 'components/modals/loading';
import StyledFastImage from 'components/styled/fast-image';
import TextInput from 'components/form/text-input';
import useUser from 'store/user';
import { editProfileSchema } from 'lib/validations/edit-profile';

import { formatDateToCustomFormat } from 'lib/utils/date';
import useToggle from 'hooks/useToggle';
import { showErrorToast, showSuccessToast } from 'lib/utils/toast';

import type { MyProfileStackScreenProps } from 'types/navigation';
import BackIcon from 'assets/svgs/arrow-left-sec.svg';

import { useEditUserProfile } from 'services/user/use-edit-profile';
import { AppToastContext } from 'walletFeature/wallet/common/components/AppToast/context';

interface EditProfileFormData {
  nickname: string;
  firstname: string;
  lastname: string;
  gender: 'male' | 'female' | '';
  birthdate: Date | null;
  profile_photo: Asset | string | null;
  wallpaper: Asset | string | null;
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

function EditProfileScreen({
  navigation
}: MyProfileStackScreenProps<'EditProfile'>) {
  const { show } = useContext(AppToastContext);
  const [dateOpen, toggleDateOpen] = useToggle(false);
  const [showGenderDropdown, setShowGenderDropdown] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // Get user data from store
  const user = useUser(state => state.user);
  const setUser = useUser(state => state.setUser);

  // API hooks
  const editProfileMutation = useEditUserProfile();

  // Form setup
  const {
    control,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors, isDirty }
  } = useForm<EditProfileFormData>({
    resolver: zodResolver(editProfileSchema),
    defaultValues: {
      nickname: '',
      firstname: '',
      lastname: '',
      gender: '',
      birthdate: null,
      profile_photo: null,
      wallpaper: null,
    },
    mode: 'onChange'
  });

  const formData = watch();

  // Load user data into form when user data is available
  useEffect(() => {
    if (user) {
      // Parse name into first and last name from username
      const nameParts = user.username ? user.username.split(' ') : ['', ''];
      const firstname = nameParts[0] || '';
      const lastname = nameParts.slice(1).join(' ') || '';
      // Create birthdate from user data - handle different date formats
      let birthdate = null;
      if (user.birthdate) {
        try {
          // If birthdate is in DD-MM-YYYY format, parse it correctly
          if (
            typeof user.birthdate === 'string' &&
            user.birthdate.includes('-')
          ) {
            const [day, month, year] = user.birthdate.split('-');
            // Create date with correct order: year, month-1, day
            birthdate = new Date(
              parseInt(year),
              parseInt(month) - 1,
              parseInt(day)
            );
          } else {
            // Try parsing as regular date string
            birthdate = new Date(user.birthdate);
          }
          // Check if date is valid
          if (isNaN(birthdate.getTime())) {
            birthdate = null;
          }
        } catch (error) {
          console.error('Error parsing birthdate:', error);
          birthdate = null;
        }
      }
      // Reset form with user data
      const formData = {
        nickname: user.nickname || '',
        firstname: firstname,
        lastname: lastname,
        gender: (user.gender as 'male' | 'female') || '',
        birthdate: birthdate,
        profile_photo: user.profile_photo || null,
        wallpaper: user.wallpaper || null
      };
      reset(formData);
    }
  }, [user, reset]);

  // Handlers
  const handleBack = useCallback(() => {
    navigation.goBack();
  }, [navigation]);

  const handleImagePicker = useCallback(async () => {
    try {
      const result = await launchImageLibrary({
        mediaType: 'photo',
        presentationStyle: 'fullScreen'
      });

      const firstFile = result?.assets?.[0];
      if (firstFile) {
        setValue('profile_photo', firstFile);
      }
    } catch (error) {
      console.error('Error picking image:', error);
    }
  }, [setValue]);

  const handleGenderSelect = useCallback(
    (gender: 'male' | 'female') => {
      setValue('gender', gender);
      setShowGenderDropdown(false);
    },
    [setValue]
  );

  const handleDateConfirm = useCallback(
    (date: Date) => {
      setValue('birthdate', date);
      // toggleDateOpen();
    },
    [setValue, toggleDateOpen]
  );
  const handleDateCancel = useCallback(() => {
    setValue('birthdate', null);
    toggleDateOpen();
  }, [setValue, toggleDateOpen]);

  const handleSaveChanges = useCallback(
    async (data: EditProfileFormData) => {
      if (
        !data.nickname.trim() ||
        !data.firstname.trim() ||
        !data.lastname.trim()
      ) {
        Alert.alert('Error', 'Please fill in all required fields');
        return;
      }

      if (!data.gender) {
        Alert.alert('Error', 'Please select your gender');
        return;
      }

      if (!data.birthdate) {
        Alert.alert('Error', 'Please select your date of birth');
        return;
      }

      setIsLoading(true);

      try {
        const requestData = {
          nickname: data.nickname,
          firstname: data.firstname,
          lastname: data.lastname,
          gender: data.gender as 'male' | 'female',
          birthdate: formatDateToCustomFormat(data.birthdate),
          profile_photo: data.profile_photo,
          wallpaper: null
        };

        const result = await editProfileMutation.mutateAsync(requestData);
        if (result && result.user) {
          // Update user store with new data
          setUser({
            ...user,
            nickname: result.user.nickname,
            username: result.user.username,
            gender: result.user.gender,
            birthdate: result.user.birthdate,
            profile_photo: result.user.profile_photo,
            wallpaper: result.user.wallpaper
          });

          show({
            message: `Changes Saved!`,
            type: 'success',
            autoHide: true,
            position: 'center',
            textWeight: 'bold',
            textColor: 'white'
          });
          // showSuccessToast('Profile updated successfully');
          // navigation.goBack();
        } else {
          show({
            message: `Failed to update profile`,
            type: 'success',
            autoHide: true,
            position: 'center',
            textWeight: 'bold',
            textColor: 'white'
          });
          // showErrorToast('Failed to update profile');
        }
      } catch (error: any) {
        console.error('Error updating profile:', error);
        showErrorToast(error.message || 'Failed to update profile');
      } finally {
        setIsLoading(false);
      }
    },
    [editProfileMutation, navigation, user, setUser]
  );

  // Show loading if user data is not available yet
  if (!user) {
    return <LoadingModal />;
  }

  return (
    <SafeAreaView
      className='flex-1 bg-dark-blue'
      edges={['bottom', 'left', 'right']}>
      {isLoading && <LoadingModal />}

      {/* Header */}
      <View className='flex-row items-center justify-between px-4 py-3 mt-6'>
        <IconButton onPress={handleBack} className='w-10 h-10'>
          <BackIcon />
        </IconButton>
        <Text className='text-lg font-semibold text-white'>Edit profile</Text>
        <View className='w-10' />
      </View>

      <ScrollView
        className='flex-1 px-6'
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps='handled'
        contentContainerStyle={{ flexGrow: 1 }}>
        {/* Profile Photo */}
        <View className='items-center'>
          <Controller
            control={control}
            name='profile_photo'
            render={({ field: { value } }) => (
              <TouchableOpacity
                onPress={handleImagePicker}
                className='relative'>
                <View className='w-28 h-28 rounded-full bg-gray-600 items-center justify-center overflow-hidden'>
                  {value ? (
                    <StyledFastImage
                      source={{
                        uri: typeof value === 'string' ? value : value.uri
                      }}
                      className='w-full h-full'
                    />
                  ) : (
                    <Text className='text-white text-2xl'>👤</Text>
                  )}
                </View>
                <View className='absolute bottom-0 right-0 w-8 h-8 bg-white rounded-full items-center justify-center border-4 border-black'>
                  <ProfileEditIcon width={20} height={20} />
                </View>
              </TouchableOpacity>
            )}
          />
        </View>

        {/* Form Fields */}
        <View className='space-y-4'>
          {/* Nickname */}
          <View>
            <Text className='text-[#FFFFFF99] text-sm font-int-regular font-normal mb-2'>
              Nickname
            </Text>
            <Controller
              control={control}
              name='nickname'
              render={({ field: { onChange, value } }) => (
                <TextInput
                  name='nickname'
                  control={control}
                  value={value}
                  onChangeText={onChange}
                  placeholder='@nearishere'
                  className='rounded-lg h-12 px-4 text-[#FFFFFFCC] font-int-regular text-base'
                  placeholderTextColor='#FFFFFFCC'
                />
              )}
              />
            {/* ✅ This message will automatically show if nickname > 25 chars (Zod validation) */}
            {errors.nickname && (
              <Text className=' text-red text-left absolute bottom-[-11px]'>
                {errors.nickname.message}
              </Text>
            )}
            </View>

          {/* First Name */}
          <View>
            <Text className='text-[#FFFFFF99] text-sm font-int-regular font-normal mb-2'>
              First name
            </Text>
            <Controller
              control={control}
              name='firstname'
              render={({ field: { onChange, value } }) => (
                <TextInput
                  name='firstname'
                  control={control}
                  value={value}
                  onChangeText={onChange}
                  placeholder='Alex'
             
                  className='rounded-lg h-12 px-4 text-[#FFFFFFCC] font-int-regular text-base'
                  placeholderTextColor='#FFFFFFCC'
                />
              )}
            />
            {/* ✅ This message will automatically show if firstname > 25 chars (Zod validation) */}
            {errors.firstname && (
              <Text className=' text-red text-left absolute bottom-[-11px]'>
                {errors.firstname.message}
              </Text>
            )}
          </View>

          {/* Last Name */}
          <View>
            <Text className='text-[#FFFFFF99] text-sm font-int-regular font-normal mb-2'>
              Last name
            </Text>
            <Controller
              control={control}
              name='lastname'
              render={({ field: { onChange, value } }) => (
                <TextInput
                  name='lastname'
                  control={control}
                  value={value}
                  onChangeText={onChange}
                  placeholder='Skidanov'
                
                  className='rounded-lg h-12 px-4 text-[#FFFFFFCC] font-int-regular text-base'
                  placeholderTextColor='#FFFFFFCC'
                />
              )}
            />
            {/* ✅ This message will automatically show if lastname > 25 chars (Zod validation) */}
            {errors.lastname && (
              <Text className=' text-red text-left absolute bottom-[-11px]'>
                {errors.lastname.message}
              </Text>
            )}
          </View>

          {/* Gender and Date of Birth Row */}
          <View className='flex-row space-x-4'>
            {/* Gender */}
            <View className='flex-1'>
              <Text className='text-[#FFFFFF99] text-sm font-int-regular font-normal mb-2'>
                Gender
              </Text>
              <Controller
                control={control}
                name='gender'
                render={({ field: { value } }) => (
                  <TouchableOpacity
                    onPress={() => setShowGenderDropdown(true)}
                    className='border border-gray-600 rounded-lg h-12 px-4 flex-row items-center justify-between bg-[#1A1B2B]'>
                    <Text
                      className={`text-[#FFFFFFCC] capitalize ${
                        !value ? 'text-gray-400' : ''
                      }`}>
                      {value || 'Male'}
                    </Text>
                    <Text className='text-gray-400'>▼</Text>
                  </TouchableOpacity>
                )}
              />
            </View>

            {/* Date of Birth */}
            <View className='flex-1 '>
              <Text className='text-[#FFFFFF99]  text-sm mb-2'>
                Date of birth
              </Text>
              <Controller
                control={control}
                name='birthdate'
                render={({ field: { value } }) => (
                  <TouchableOpacity
                    onPress={() => toggleDateOpen()}
                    className='border border-gray-600 rounded-lg h-12 px-4 flex-row items-center justify-between bg-[#1A1B2B]'>
                    <Text
                      className={`text-[#FFFFFFCC] ${
                        !value ? 'text-gray-400' : ''
                      }`}>
                      {value ? formatDateToCustomFormat(value) : 'Select date'}
                    </Text>
                    <Text className='text-gray-400'>▼</Text>
                  </TouchableOpacity>
                )}
              />
            </View>
          </View>
        </View>

        {/* Save Changes Button */}
        <View className='mt-16 mb-8'>
          <TouchableOpacity
            onPress={handleSubmit(handleSaveChanges)}
            className={`rounded-lg p-3 items-center justify-center ${
              isDirty && !errors.nickname && !errors.firstname && !errors.lastname ? 'bg-[#d5334d]' : 'bg-[#FFFFFF0D]'
            }`}
            disabled={!isDirty || !!errors.nickname || !!errors.firstname || !!errors.lastname}
          >
            <Text className='text-white font-serif'>Save changes</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* Gender Dropdown Modal */}
      <Modal
        visible={showGenderDropdown}
        transparent={true}
        animationType='fade'
        onRequestClose={() => setShowGenderDropdown(false)}>
        <Pressable
          className='flex-1 bg-black/50 items-center justify-center'
          onPress={() => setShowGenderDropdown(false)}>
          <View className='bg-gray-800 rounded-lg w-64 overflow-hidden'>
            <TouchableOpacity
              onPress={() => handleGenderSelect('male')}
              className='p-4 border-b border-gray-600'>
              <Text className='text-white text-center'>Male</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => handleGenderSelect('female')}
              className='p-4'>
              <Text className='text-white text-center'>Female</Text>
            </TouchableOpacity>
          </View>
        </Pressable>
      </Modal>

      {/* Date Picker Modal */}
      <Modal
        visible={dateOpen}
        transparent={true}
        animationType='slide'
        onRequestClose={() => toggleDateOpen()}>
        <View className='flex-1 bg-black/50 items-center justify-end'>
          <View className='bg-gray-800 w-full rounded-t-lg p-4'>
            <View className='flex-row justify-between items-center mb-4'>
              <TouchableOpacity onPress={() => handleDateCancel()}>
                <Text className='text-red-5'>Cancel</Text>
              </TouchableOpacity>
              <Text className='text-white font-semibold'>Select Date</Text>
              <TouchableOpacity onPress={() => toggleDateOpen()}>
                <Text className='text-red-5'>Done</Text>
              </TouchableOpacity>
            </View>
            <DateInput
              open={dateOpen}
              date={formData.birthdate || new Date(2000, 0, 1)}
              selectedDate={formData.birthdate || new Date(2000, 0, 1)}
              onCancel={() => toggleDateOpen()}
              onConfirm={handleDateConfirm}
              togglePicker={() => {}}
              wrapperClassname='bg-transparent'
            />
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );

}

export default EditProfileScreen;
