import React, { useCallback, useState } from 'react';
import { View } from 'react-native';
import Toast from 'react-native-toast-message';
import { Picker } from '@react-native-picker/picker';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Asset, launchImageLibrary } from 'react-native-image-picker';
import type { ItemValue } from '@react-native-picker/picker/typings/Picker';

import useUser from 'store/user';
import { COLORS } from 'lib/colors';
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
import PickerInput from 'components/form/picker-input';
import ImagePickerContainer from 'components/image-picker';
import StyledFastImage from 'components/styled/fast-image';
import { fillProfileSchema } from 'lib/validations/fill-profile';
import { Gender } from 'types/enums/Gender';
import type { RootStackScreenProps } from 'types/navigation';
import type { FillProfileFormData } from 'types/form/fill-profile';


const maxDate = new Date();

function FillProfileScreen({ navigation, route }: RootStackScreenProps<'FillProfile'>) {
  const profileData = route.params?.profileData;
  const setUser = useUser(state => state.setUser);
  const [dateOpen, toggleDateOpen] = useToggle(false);
  const [file, setFile] = useState<Asset | undefined>(undefined);

  const {
    watch,
    control,
    setValue,
    handleSubmit,
    formState: { errors, isSubmitting }
  } = useForm<FillProfileFormData>({
    resolver: zodResolver(fillProfileSchema),
    defaultValues: {
      gender: GENDER_DATA[0]?.id,
      nickname: profileData?.nickname ?? '',
      username: profileData?.username ?? '',
      // birthdate: profileData?.birthdate ?? '',
    }
  });

  const dateOfBirth = watch('birthdate');
  const gender = watch('gender');

  const formData = watch();
  const isValid = fillProfileSchema.safeParse(formData).success;
  
  const handleImagePickerPress = useCallback(async () => {
    try {
      const result = await launchImageLibrary({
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

  const handleGenderValueChange = useCallback((value: ItemValue) => {
    setValue('gender', Number(value));
  }, []);

  async function handleContinue(data: FillProfileFormData) {
    const formData = new FormData();

    if (file) {
      const fileWithName = {
        ...file,
        name: file.fileName,
      };

      formData.append('profile_photo', fileWithName);
    }

    const requestData = {
      nickname: data.nickname,
      username: data.username,
      gender: data.gender === Gender.Male ? 'male' : 'female',
      birthdate: getDateForBirthdate(data.birthdate),
    };

    formData.append('data', JSON.stringify(requestData));

    try {
      const res = await fillProfile(formData);

      if (res.user) {
        setUser(res.user);
      } else {
        showErrorToast();

        return;
      }

      navigation.navigate('ProfileFilled');

    } catch {
      showErrorToast();
    }
  }

  return (
    <SafeAreaView className='flex-1'>
      {isSubmitting && <LoadingModal />}
      <KeyboardAvoid>
        <View className='items-center justify-center mt-10'>
          <StyledFastImage
            className='h-[26px] w-[95px]'
            source={require('../../../../assets/images/logo.png')}
          />
        </View>
        <Title className='text-center mt-8 mb-2'>
          Fill Your Profile
        </Title>
        <View className='mx-5'>
          <ImagePickerContainer
            file={file}
            className='self-center my-8'
            onPress={handleImagePickerPress}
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
            <View className='flex-1'>
              <DateInput
                open={dateOpen}
                date={dateOfBirth ?? maxDate}
                selectedDate={dateOfBirth}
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
    </SafeAreaView>
  );
}

export default FillProfileScreen;
