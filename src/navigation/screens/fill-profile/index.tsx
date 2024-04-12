import React, { useCallback } from 'react';
import { View } from 'react-native';
import Toast from 'react-native-toast-message';
import { Picker } from '@react-native-picker/picker';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { SafeAreaView } from 'react-native-safe-area-context';
import { launchImageLibrary } from 'react-native-image-picker';

import Button from 'components/button';
import useToggle from 'hooks/useToggle';
import Title from 'components/typography/title';
import TextInput from 'components/form/text-input';
import { GENDER_DATA } from 'lib/constants/gender';
import DateInput from 'components/form/date-input';
import PickerInput from 'components/form/picker-input';
import ImagePickerContainer from 'components/image-picker';
import StyledFastImage from 'components/styled/fast-image';
import { fillProfileSchema } from 'lib/validations/fill-profile';
import type { RootStackScreenProps } from 'types/navigation';
import type { FillProfileFormData } from 'types/form/fill-profile';


const maxDate = new Date();

function FillProfileScreen({ navigation }: RootStackScreenProps<'FillProfile'>) {
  const [dateOpen, toggleDateOpen] = useToggle(false);

  const {
    watch,
    control,
    setValue,
    formState: { errors }
  } = useForm<FillProfileFormData>({
    resolver: zodResolver(fillProfileSchema),
  });

  const file = watch('image');
  const dateOfBirth = watch('dateOfBirth');
  
  const handleImagePickerPress = useCallback(async () => {
    try {
      const result = await launchImageLibrary({
        mediaType: 'photo',
        presentationStyle: 'fullScreen',
      });

      const firstFile = result?.assets?.[0];
      const hasFileWithDimensions = firstFile && firstFile.width && firstFile.height;

      if (hasFileWithDimensions) {
        setValue('image', firstFile);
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
    setValue('dateOfBirth', date);
    toggleDateOpen();
  }, []);

  function handleContinue() {
    navigation.navigate('BottomTabs', {
      screen: 'HomeStack'
    });
  }

  return (
    <SafeAreaView className='flex-1'>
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
          name='name'
          control={control}
          error={errors.name}
          placeholder='Enter your name'
        />
        <View className='flex-row space-x-2 mb-3'>
          <View className='flex-1'>
          <Controller
              name='gender'
              control={control}
              render={({ field: { onChange, value }}) => (
                <PickerInput
                  selectedValue={value}
                  onValueChange={onChange}
                  className='flex-1'
                >
                {GENDER_DATA.map(item => (
                  <Picker.Item
                    key={item.id}
                    label={item.name}
                    value={item.id}
                  />
                ))}
                </PickerInput>
              )}
            />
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
                error={errors.dateOfBirth}
              />
            </View>
        </View>
        <Button
          // disabled={!isValid}
          onPress={handleContinue}
        >
          Continue
        </Button>
      </View>
    </SafeAreaView>
  );
}

export default FillProfileScreen;
