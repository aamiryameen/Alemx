import React, {
  useRef,
  useCallback,
  useState,
  forwardRef,
  useImperativeHandle,
  useEffect
} from 'react';
import {
  View,
  TouchableOpacity,
  Pressable,
  Modal,
  UIManager,
  findNodeHandle
} from 'react-native';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  interpolate
} from 'react-native-reanimated';

import TextPrimary from 'components/typography/text-primary';
import TextSmall from 'components/typography/text-small';
import TextInput from 'components/form/text-input';
import DateInput from 'components/form/date-input';
import ImagePickerContainer from 'components/image-picker';
import IconButton from 'components/icon-button';

import CloseIcon from 'assets/svgs/close.svg';

import { fillProfileSchema } from 'lib/validations/fill-profile';
import { getBirthdateAge, getDateForBirthdate } from 'lib/utils/date';
import useToggle from 'hooks/useToggle';

import type { FillProfileFormData } from 'types/form/fill-profile';
import type { Gender } from 'types/common/Gender';
import { IS_ANDROID } from 'lib/constants/platform';
import { requestCameraPermission } from 'lib/utils/camera';
import { launchCamera, launchImageLibrary } from 'react-native-image-picker';
import Toast from 'react-native-toast-message';

import ArrowDownIcon from 'assets/svgs/stepper/arrow_select.svg';
import StepIcon from 'assets/svgs/stepper/@.svg';
import { fillProfile } from 'services/user';
import { showErrorToast } from 'lib/utils/toast';
import Button from 'components/button';
import BtnSubmit from '../components/btn-submit';
import LoadingModal from 'components/modals/loading';

const maxDate = new Date();

interface Step1ProfileInfoProps {
  setIsSubmitting: (isSubmitting: boolean) => void;
  setData: (data: any) => void;
  profileData: any;
  setProfileData: (data: any) => void;
  user: any;
  setCurrentStep: (step: number | ((prev: number) => number)) => void;
}

const Step1_ProfileInfo = ({
  setIsSubmitting,
  setData,
  profileData,
  setProfileData,
  setCurrentStep,
  user
}: Step1ProfileInfoProps) => {
  const [dateOpen, toggleDateOpen] = useToggle(false);
  const [profilePhotoError, setProfilePhotoError] = useState(false);
  const [isGenderDropdownOpen, setIsGenderDropdownOpen] = useState(false);
  const [showGenderDropdown, setShowGenderDropdown] = useState(false);
  const genderSelectRef = useRef<View>(null);
  const [genderSelectPosition, setGenderSelectPosition] = useState({
    x: 0,
    y: 0,
    width: 0,
    height: 0,
    pageX: 0,
    pageY: 0
  });
  const [isLoading, setIsLoading] = useState(false);
  const arrowRotation = useSharedValue(0);
  const dropdownHeight = useSharedValue(0);
  const dropdownOpacity = useSharedValue(0);

  const dropdownAnimatedStyle = useAnimatedStyle(() => ({
    height: dropdownHeight.value,
    opacity: dropdownOpacity.value
  }));

  const measureGenderSelect = () => {
    if (IS_ANDROID) {
      const node = findNodeHandle(genderSelectRef.current);
      if (node) {
        UIManager.measure(node, (x, y, width, height, pageX, pageY) => {
          setGenderSelectPosition({ x, y, width, height, pageX, pageY });
        });
        return;
      }
    }
    if (genderSelectRef.current) {
      genderSelectRef.current.measure(
        (
          x: number,
          y: number,
          width: number,
          height: number,
          pageX: number,
          pageY: number
        ) => {
          if (
            !isNaN(x) &&
            !isNaN(y) &&
            !isNaN(width) &&
            !isNaN(height) &&
            !isNaN(pageX) &&
            !isNaN(pageY)
          ) {
            setGenderSelectPosition({ x, y, width, height, pageX, pageY });
          }
        }
      );
    }
  };

  const {
    control,
    setValue,
    setError,
    handleSubmit,
    formState: { errors },
    watch,
    trigger
  } = useForm<FillProfileFormData>({
    resolver: zodResolver(fillProfileSchema),
    defaultValues: {
      nickname: '',
      firstname: '',
      lastname: '',
      gender: undefined,
      birthdate: null,
      profile_photo: undefined
    },
    mode: 'onChange'
  });
  useEffect(() => {
    if (profileData?.user) {
      if (!watch('nickname') && profileData.user.nickname) {
        setValue('nickname', profileData.user.nickname);
      }
      if (!watch('firstname') && profileData.user.firstname) {
        setValue('firstname', profileData.user.firstname);
      }
      if (!watch('lastname') && profileData.user.lastname) {
        setValue('lastname', profileData.user.lastname);
      }
      if (!watch('gender') && profileData.user.gender) {
        setValue('gender', profileData.user.gender);
      }
      if (!watch('birthdate') && profileData.user.birthdate) {
        setValue('birthdate', profileData.user.birthdate);
      }
      if (!watch('profile_photo') && profileData.user.profile_photo) {
        setValue('profile_photo', profileData.user.profile_photo);
      }
    }
  }, [profileData?.user, setValue, watch]);

  useEffect(() => {
    const subscription = watch((value, { name }) => {
      if (name && profileData?.user) {
        setProfileData((prev: any) => ({
          user: { ...prev.user, [name]: value[name] }
        }));
      }
    });
    return () => subscription.unsubscribe();
  }, [watch, profileData?.user, setProfileData]);

  useEffect(() => {
    const subscription = watch((value, { name }) => {
      if (name && value[name]) {
        trigger(name);
      }
    });
    return () => subscription.unsubscribe();
  }, [watch, trigger]);

  const formData = useWatch({ control });

  const watchedValues = watch();

  const isFormValid = React.useMemo(() => {
    const hasRequiredFields =
      Boolean(watchedValues.nickname?.trim()) &&
      Boolean(watchedValues.firstname?.trim()) &&
      Boolean(watchedValues.lastname?.trim()) &&
      Boolean(watchedValues.gender) &&
      Boolean(watchedValues.birthdate) &&
      Boolean(watchedValues.profile_photo?.uri);
    return hasRequiredFields;
  }, [watchedValues]);

  useEffect(() => {
    if (
      profileData.user?.nickname &&
      profileData.user?.firstname &&
      profileData.user?.lastname &&
      profileData.user?.gender &&
      profileData.user?.birthdate &&
      profileData.user?.profile_photo
    ) {
    }

    if (isFormValid) {
      trigger();
    }
  }, [isFormValid, profileData, trigger]);

  useEffect(() => {
    const timer = setTimeout(() => {
      measureGenderSelect();
    }, 300);

    return () => clearTimeout(timer);
  }, []);

  const arrowAnimatedStyle = useAnimatedStyle(() => {
    return {
      transform: [
        {
          rotate: `${interpolate(arrowRotation.value, [0, 1], [0, 180])}deg`
        }
      ]
    };
  });

  const handleChooseCameraOrGallery = useCallback(
    async (type: 'camera' | 'gallery' | 'delete') => {
      if (type === 'delete') {
        setValue('profile_photo', undefined, {
          shouldValidate: true,
          shouldDirty: true
        });

        setProfileData((prev: any) => ({
          user: { ...prev.user, profile_photo: undefined }
        }));

        trigger('profile_photo');

        return;
      }
      if (type === 'camera' && IS_ANDROID) {
        await requestCameraPermission();
      }

      try {
        const launchFunc =
          type === 'camera' ? launchCamera : launchImageLibrary;

        const result = await launchFunc({
          mediaType: 'photo',
          presentationStyle: 'fullScreen',
          quality: 0.8,
          maxWidth: 1024,
          maxHeight: 1024
        });

        const firstFile = result?.assets?.[0];
        const hasFileWithDimensions =
          firstFile && firstFile.width && firstFile.height;
        console.log('firstFile', firstFile);
        if (hasFileWithDimensions) {
          if (profilePhotoError) {
            setProfilePhotoError(false);
          }

          setValue('profile_photo', firstFile, {
            shouldValidate: true,
            shouldDirty: true
          });

          setProfileData((prev: any) => ({
            user: { ...prev.user, profile_photo: firstFile }
          }));

          trigger('profile_photo');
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
        Toast.show({
          type: 'error',
          text1: 'Failed to select image'
        });
      }
    },
    [profilePhotoError, setValue, trigger, setProfileData]
  );

  const handleDateConfirm = useCallback(
    (date: Date) => {
      setValue('birthdate', date, {
        shouldValidate: true,
        shouldDirty: true
      });
      toggleDateOpen();

      if (getBirthdateAge(date) < 18) {
        setError('birthdate', {
          message: 'Age must be 18 or older',
          type: 'manual'
        });
      } else {
        trigger('birthdate');
      }
    },
    [setValue, toggleDateOpen, setError, trigger]
  );

  const handleGenderDropdownPress = useCallback(() => {
    const newState = !isGenderDropdownOpen;
    setIsGenderDropdownOpen(newState);

    if (newState) {
      measureGenderSelect();

      setTimeout(
        () => {
          setShowGenderDropdown(true);
          dropdownOpacity.value = withTiming(1, { duration: 200 });
          dropdownHeight.value = withTiming(110, { duration: 350 });
        },
        IS_ANDROID ? 100 : 50
      );
    } else {
      dropdownHeight.value = withTiming(0, { duration: 350 });
      dropdownOpacity.value = withTiming(0, { duration: 200 });
      setTimeout(() => setShowGenderDropdown(false), 350);
    }
    arrowRotation.value = withTiming(newState ? 1 : 0, { duration: 300 });
  }, [isGenderDropdownOpen, arrowRotation, dropdownHeight, dropdownOpacity]);

  const handleGenderSelectPress = useCallback(
    (value: Gender) => {
      if (watch('gender') !== value) {
        setValue('gender', value, {
          shouldValidate: true,
          shouldDirty: true
        });
      }
      setIsGenderDropdownOpen(false);
      dropdownHeight.value = withTiming(0, { duration: 350 });
      dropdownOpacity.value = withTiming(0, { duration: 200 });
      arrowRotation.value = withTiming(0, { duration: 300 });
      setTimeout(() => setShowGenderDropdown(false), 350);
    },
    [watch, setValue, arrowRotation, dropdownHeight, dropdownOpacity]
  );

  const closeGenderDropdown = useCallback(() => {
    setIsGenderDropdownOpen(false);
    dropdownHeight.value = withTiming(0, { duration: 350 });
    dropdownOpacity.value = withTiming(0, { duration: 200 });
    arrowRotation.value = withTiming(0, { duration: 300 });
    setTimeout(() => setShowGenderDropdown(false), 350);
  }, [arrowRotation, dropdownHeight, dropdownOpacity]);

  useEffect(() => {
    if (!isGenderDropdownOpen && showGenderDropdown) {
      const timer = setTimeout(() => {
        setShowGenderDropdown(false);
      }, 400);
      return () => clearTimeout(timer);
    }
  }, [isGenderDropdownOpen, showGenderDropdown]);

  const handleRemoveBirhtdate = () => {
    setValue('birthdate', null, {
      shouldValidate: true,
      shouldDirty: true
    });
  };

  const handleContinue = handleSubmit(
    async (data: FillProfileFormData) => {
      setIsLoading(true);
      if (user.user) {
        setCurrentStep(prev => prev + 1);
        return;
      }
      if (data.birthdate && getBirthdateAge(data.birthdate) < 18) {
        setError('birthdate', {
          message: 'Age must be 18 or older',
          type: 'manual'
        });

        return;
      }

      if (!data.profile_photo?.uri) {
        setProfilePhotoError(true);
        setError('profile_photo', {
          message: 'Profile photo is required',
          type: 'manual'
        });

        return;
      }

      if (!isFormValid) {
        Toast.show({
          type: 'error',
          text1: 'Please fill in all required fields'
        });

        return;
      }

      const requestFormData = new FormData();

      if (data.profile_photo) {
        const fileWithName = {
          ...data.profile_photo,
          name: data.profile_photo.fileName
        };

        requestFormData.append('profile_photo', fileWithName);
      }
      requestFormData.append(
        'data',
        JSON.stringify({
          nickname: data.nickname,
          username: `${data.firstname} ${data.lastname}`,
          gender: data.gender,
          birthdate: data.birthdate ? getDateForBirthdate(data.birthdate) : null
        })
      );
      const defaultData = {
        nickname: data?.nickname,
        firstname: data?.firstname,
        lastname: data?.lastname,
        gender: data?.gender,
        birthdate: data?.birthdate,
        profile_photo: data?.profile_photo
      };

      setProfileData(() => ({ user: defaultData }));

      try {
        const res = await fillProfile(requestFormData as any).then(res => {
          setCurrentStep(2);
          return res;
        });

        setIsSubmitting(false);

        if (res.user) {
          setData({ user: res?.user });
        } else {
          showErrorToast();

          return;
        }
      } catch (error) {
        showErrorToast(error?.response?.data?.error);
        setIsSubmitting(false);
        console.log('error', error.response.data);
      } finally {
        setIsLoading(false);
      }
    },
    errors => {
      console.log('Form errors:', errors);
      Toast.show({
        type: 'error',
        text1: 'Please check your input and try again'
      });
    }
  );

  return (
    <>
      {isLoading && <LoadingModal />}
      <View className='flex-1 justify-between'>
        <View className='flex-1 items-center'>
          <View className='w-full relative'>
            <Controller
              control={control}
              name='profile_photo'
              render={({ field: { onChange, value } }) => (
                <ImagePickerContainer
                  file={value}
                  className={`self-center ${
                    profilePhotoError ? 'mb-2' : 'mb-8'
                  } mt-6`}
                  handleChooseCameraOrGallery={handleChooseCameraOrGallery}
                />
              )}
            />

            {(profilePhotoError || errors.profile_photo) && (
              <TextSmall className='text-red text-center mb-4 absolute bottom-[-25px] left-[28%]'>
                {errors.profile_photo?.message || 'Profile photo is required'}
              </TextSmall>
            )}
          </View>
          <View className='w-full relative'>
            <Controller
              control={control}
              name='nickname'
              render={({ field: { onChange, value } }) => (
                <TextInput
                  name='nickname'
                  control={control}
                  value={value}
                  placeholder='Enter nickname'
                  label='Nickname'
                  className='pl-10'
                  labelClassName='text-left text-txt-dm-secondary'
                  wrapperClassName='bg-[#181A2A]'
                  selectionColor='red'
                  onChangeText={text => {
                    onChange(text);
                    setProfileData((prev: any) => ({
                      user: { ...prev.user, nickname: text }
                    }));
                  }}
                  onFocus={() => {
                    trigger('nickname');
                  }}
                />
              )}
            />

            <View
              className='absolute left-4 bottom-[32px] flex-row items-center gap-2'
              pointerEvents='box-none'>
              <StepIcon
                pointerEvents='none'
                stroke={watch('nickname') ? 'white' : ''}
              />
            </View>

            {errors.nickname && (
              <TextSmall className='text-red text-left mt-1 absolute bottom-[-6px]'>
                {errors.nickname?.message}
              </TextSmall>
            )}
          </View>
          <View className='w-full relative'>
            <Controller
              control={control}
              name='firstname'
              render={({ field: { onChange, value } }) => (
                <TextInput
                  name='firstname'
                  control={control}
                  value={value}
                  placeholder='Enter first name'
                  label='First name'
                  labelClassName='text-left text-txt-dm-secondary'
                  wrapperClassName='bg-[#181A2A]'
                  selectionColor='red'
                  onChangeText={text => {
                    onChange(text);
                    setProfileData((prev: any) => ({
                      user: { ...prev.user, firstname: text }
                    }));
                  }}
                  onFocus={() => {
                    // Тригеримо валідацію при фокусі
                    trigger('firstname');
                  }}
                />
              )}
            />

            {errors.firstname && (
              <TextSmall className='text-red text-left mt-1 absolute bottom-[-6px]'>
                {errors.firstname?.message}
              </TextSmall>
            )}
          </View>
          <View className='w-full relative'>
            <Controller
              control={control}
              name='lastname'
              render={({ field: { onChange, value } }) => (
                <TextInput
                  name='lastname'
                  control={control}
                  value={value}
                  placeholder='Enter last name'
                  label='Last name'
                  labelClassName='text-left text-txt-dm-secondary'
                  wrapperClassName='bg-[#181A2A]'
                  selectionColor='red'
                  onChangeText={text => {
                    onChange(text);
                    setProfileData((prev: any) => ({
                      user: { ...prev.user, lastname: text }
                    }));
                  }}
                  onFocus={() => {
                    // Тригеримо валідацію при фокусі
                    trigger('lastname');
                  }}
                />
              )}
            />

            {errors.lastname && (
              <TextSmall className='text-red text-left mt-1 absolute bottom-[-6px]'>
                {errors.lastname?.message}
              </TextSmall>
            )}
          </View>
          <View className='flex-row space-x-2 items-start mb-3 bg-[#1A1B2B]'>
            <View className='flex-1'>
              <TextPrimary className='text-left text-txt-dm-secondary'>
                Gender
              </TextPrimary>
              <View
                ref={genderSelectRef}
                onLayout={event => {
                  const { x, y, width, height } = event.nativeEvent.layout;
                  setGenderSelectPosition({
                    x,
                    y,
                    width,
                    height,
                    pageX: x,
                    pageY: y
                  });
                }}>
                <Controller
                  control={control}
                  name='gender'
                  render={({ field: { onChange, value } }) => (
                    <TouchableOpacity
                      onPress={() => {
                        handleGenderDropdownPress();
                        onChange(value);
                        // Тригеримо валідацію при натисканні
                        trigger('gender');
                      }}
                      className={`flex-1 flex-col items-center border rounded-2xl justify-center h-14 p-4 bg-[#1A1B2B] ${
                        errors.gender
                          ? 'border-red-500'
                          : 'border-brdr-primary-lm'
                      }`}>
                      <View className='flex-row items-center justify-between w-full'>
                        <TextPrimary
                          className={`capitalize text-txt-dm-secondary`}>
                          {watch('gender') ||
                            profileData.user?.gender ||
                            'Select'}
                        </TextPrimary>
                        <Animated.View
                          style={arrowAnimatedStyle}
                          className='items-center justify-cente'>
                          <ArrowDownIcon />
                        </Animated.View>
                      </View>
                    </TouchableOpacity>
                  )}
                />
              </View>
              {errors.gender && (
                <TextSmall className='text-red text-left mt-1'>
                  {errors.gender.message}
                </TextSmall>
              )}
              <Modal
                visible={showGenderDropdown}
                transparent={true}
                animationType='fade'
                onRequestClose={closeGenderDropdown}
                statusBarTranslucent={IS_ANDROID}>
                <Pressable className='flex-1' onPress={closeGenderDropdown}>
                  <Pressable>
                    <Animated.View
                      style={[
                        {
                          position: 'absolute',
                          bottom:
                            genderSelectPosition.pageY && IS_ANDROID
                              ? -genderSelectPosition.pageY - 20
                              : -genderSelectPosition.pageY + 4,
                          left: genderSelectPosition.pageX || 0,
                          width: genderSelectPosition.width || 200,
                          backgroundColor: '#2F3142',
                          borderRadius: 16,
                          overflow: 'hidden'
                        },
                        dropdownAnimatedStyle
                      ]}>
                      <TouchableOpacity
                        onPress={() => handleGenderSelectPress('male')}
                        className='bg-[#2F3142] p-4 max-h-[54px]'>
                        <TextPrimary className='text-white'>Male</TextPrimary>
                      </TouchableOpacity>
                      <View className='h-[0.5px] bg-gray-600' />
                      <TouchableOpacity
                        onPress={() => handleGenderSelectPress('female')}
                        className='bg-[#2F3142] p-4 max-h-[54px]'>
                        <TextPrimary className='text-white'>Female</TextPrimary>
                      </TouchableOpacity>
                    </Animated.View>
                  </Pressable>
                </Pressable>
              </Modal>
            </View>

            <View className='flex-1 relative'>
              <TextPrimary className='text-left text-txt-dm-secondary'>
                Date of Birth
              </TextPrimary>
              <Controller
                control={control}
                name='birthdate'
                render={({ field: { onChange, value } }) => (
                  <DateInput
                    open={dateOpen}
                    date={
                      formData?.birthdate ??
                      profileData.user?.birthdate ??
                      maxDate
                    }
                    selectedDate={
                      formData?.birthdate ??
                      profileData.user?.birthdate ??
                      maxDate
                    }
                    maximumDate={maxDate}
                    onCancel={toggleDateOpen}
                    onConfirm={handleDateConfirm}
                    togglePicker={toggleDateOpen}
                    endIcon={
                      formData?.birthdate ? (
                        <IconButton
                          onPress={handleRemoveBirhtdate}
                          className='mr-2'>
                          <CloseIcon />
                        </IconButton>
                      ) : undefined
                    }
                    wrapperClassname='bg-[#1A1B2B]'
                  />
                )}
              />

              {errors.birthdate && (
                <TextSmall className='text-red text-left mt-1 absolute bottom-[-18px]'>
                  {errors.birthdate?.message}
                </TextSmall>
              )}
            </View>
          </View>
        </View>
        <BtnSubmit
          handleContinue={() => handleContinue()}
          disabled={!isFormValid}
          title='Continue'
          className='bg-[#d 6334e]'
        />
      </View>
    </>
  );
};

export default Step1_ProfileInfo;
