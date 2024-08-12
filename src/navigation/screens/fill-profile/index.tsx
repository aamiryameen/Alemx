import React, {
  useRef,
  useState,
  useCallback,
} from 'react';
import {
  View,
  Platform,
  TouchableOpacity,
  TouchableWithoutFeedback,
} from 'react-native';
import {
  type Asset,
  launchCamera,
  launchImageLibrary,
} from 'react-native-image-picker';
import Toast from 'react-native-toast-message';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { BottomSheetModal } from '@gorhom/bottom-sheet';
import { SafeAreaView } from 'react-native-safe-area-context';

import useUser from 'store/user';
import Button from 'components/button';
import useToggle from 'hooks/useToggle';
import { fillProfile } from 'services/user';
import Title from 'components/typography/title';
import { showErrorToast } from 'lib/utils/toast';
import TextInput from 'components/form/text-input';
import { GENDER_DATA } from 'lib/constants/gender';
import DateInput from 'components/form/date-input';
import { getDateForBirthdate } from 'lib/utils/date';
import LoadingModal from 'components/modals/loading';
import KeyboardAvoid from 'components/keyboard-avoid';
import { requestCameraPermission } from 'lib/utils/camera';
import ImagePickerContainer from 'components/image-picker';
import StyledFastImage from 'components/styled/fast-image';
import TextPrimary from 'components/typography/text-primary';
import ActionSheet from 'components/bottom-sheets/action-sheet';
import { fillProfileSchema } from 'lib/validations/fill-profile';
import type { Gender } from 'types/common/Gender';
import type { RootStackScreenProps } from 'types/navigation';
import type { FillProfileFormData } from 'types/form/fill-profile';


const maxDate = new Date();

function FillProfileScreen({ route }: RootStackScreenProps<'FillProfile'>) {
  const profileData = route.params?.profileData;
  const setUser = useUser(state => state.setUser);

  const [dateOpen, toggleDateOpen] = useToggle(false);
  const [file, setFile] = useState<Asset | undefined>(undefined);
  const [showFileOptionMenu, toggleShowFileOptionMenu] = useToggle(false);

  const pickerSheetRef = useRef<BottomSheetModal>(null);

  const {
    control,
    setValue,
    handleSubmit,
    formState: { errors, isSubmitting }
  } = useForm<FillProfileFormData>({
    resolver: zodResolver(fillProfileSchema),
    defaultValues: {
      nickname: profileData?.nickname ?? '',
      username: profileData?.username ?? '',
    }
  });

  const formData = useWatch({ control });

  const gender = formData.gender;
  const isValid = fillProfileSchema.safeParse(formData).success;
  
  const handleChooseCameraOrGallery = useCallback(async (type: 'camera' | 'gallery') => {
    toggleShowFileOptionMenu();

    if (type === 'camera' && Platform.OS === 'android') {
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
        setFile(firstFile);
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

  function handleOutsidePress() {
    if (showFileOptionMenu) {
      toggleShowFileOptionMenu();
    }
  }

  async function handleContinue(data: FillProfileFormData) {
    const requestFormData = new FormData();

    if (file) {
      const fileWithName = {
        ...file,
        name: file.fileName,
      };

      requestFormData.append('profile_photo', fileWithName);
    }

    const requestData = {
      nickname: data.nickname,
      username: data.username,
      gender: data.gender,
      birthdate: getDateForBirthdate(data.birthdate),
    };

    requestFormData.append('data', JSON.stringify(requestData));

    try {
      const res = await fillProfile(requestFormData);

      if (res.user) {
        setUser(res.user);
      } else {
        showErrorToast();

        return;
      }

    } catch (error) {
      // @ts-ignore
      const errorMessage = error?.response?.data?.error;

      showErrorToast(errorMessage);
    }
  }

  return (
    <TouchableWithoutFeedback onPress={handleOutsidePress}>
      <SafeAreaView className='flex-1'>
        {isSubmitting && <LoadingModal />}
        <KeyboardAvoid>
          <View className='items-center justify-center mt-10'>
            <StyledFastImage
              className='h-[26px] w-[95px]'
              source={require('assets/images/logo.png')}
            />
          </View>
          <Title className='text-center mt-8 mb-2'>
            Fill Your Profile
          </Title>
          <View className='mx-5'>
            <ImagePickerContainer
              file={file}
              className='self-center my-8'
              showMenu={showFileOptionMenu}
              toggleShowMenu={toggleShowFileOptionMenu}
              handleChooseCameraOrGallery={handleChooseCameraOrGallery}
            />
            <TextInput
              name='nickname'
              control={control}
              error={errors.nickname}
              placeholder='Choose nickname'
            />
            <TextInput
              name='username'
              control={control}
              error={errors.username}
              placeholder='Enter your name'
            />
            <View className='flex-row space-x-2 mb-3'>
              <TouchableOpacity
                onPress={handlePresentPickerSheet}
                className='flex-1 border border-black rounded-2xl justify-center'
              >
                <TextPrimary className={`capitalize ml-5 ${!gender && 'text-txt-dm-secondary'}`}>
                  {gender || 'Gender'}
                </TextPrimary>
              </TouchableOpacity>
              <View className='flex-1'>
                <DateInput
                  open={dateOpen}
                  date={formData?.birthdate ?? maxDate}
                  selectedDate={formData?.birthdate}
                  maximumDate={maxDate}
                  onCancel={toggleDateOpen}
                  onConfirm={handleDateConfirm}
                  togglePicker={toggleDateOpen}
                  error={errors.birthdate}
                />
              </View>
            </View>
            <Button
              disabled={!isValid}
              onPress={handleSubmit(handleContinue)}
            >
              Continue
            </Button>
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
    </TouchableWithoutFeedback>
  );
}

export default FillProfileScreen;
