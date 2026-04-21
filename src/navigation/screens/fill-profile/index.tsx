// import React, { useRef, useCallback, useState } from 'react';
// import { View, TouchableOpacity } from 'react-native';
// import { useFocusEffect } from '@react-navigation/native';
// import { SafeAreaView } from 'react-native-safe-area-context';
// import { useForm, useWatch } from 'react-hook-form';
// import { zodResolver } from '@hookform/resolvers/zod';
// import { BottomSheetModal } from '@gorhom/bottom-sheet';
// import { launchCamera, launchImageLibrary } from 'react-native-image-picker';
// import Toast from 'react-native-toast-message';
// import { GoogleSignin } from '@react-native-google-signin/google-signin';
// import messaging from '@react-native-firebase/messaging';

// import useUser from 'store/user';

// import useToggle from 'hooks/useToggle';

// import { fillProfile } from 'services/user';
// import { logout } from 'services/user';
// import { logoutClearVariables, mirrorflyLogout } from 'services/mirrorfly';

// import Button from 'components/button';
// import Title from 'components/typography/title';
// import IconButton from 'components/icon-button';
// import TextInput from 'components/form/text-input';
// import DateInput from 'components/form/date-input';
// import LoadingModal from 'components/modals/loading';
// import KeyboardAvoid from 'components/keyboard-avoid';
// import ImagePickerContainer from 'components/image-picker';
// import StyledFastImage from 'components/styled/fast-image';
// import TextSmall from 'components/typography/text-small';
// import TextPrimary from 'components/typography/text-primary';
// import ActionSheet from 'components/bottom-sheets/action-sheet';

// import { showErrorToast } from 'lib/utils/toast';
// import { getBirthdateAge, getDateForBirthdate } from 'lib/utils/date';
// import { requestCameraPermission } from 'lib/utils/camera';
// import { GENDER_DATA } from 'lib/constants/gender';
// import { IS_ANDROID } from 'lib/constants/platform';
// import { clearGoogleCredentials } from 'lib/utils/google-auth';
// import { clearUserCredentials } from 'lib/utils/user';
// import { wait } from 'lib/utils/wait';

// import { fillProfileSchema } from 'lib/validations/fill-profile';

// import type { Gender } from 'types/common/Gender';
// import type { RootStackScreenProps } from 'types/navigation';
// import type { FillProfileFormData } from 'types/form/fill-profile';

// import CloseIcon from 'assets/svgs/close.svg';

// const maxDate = new Date();

// interface ErrorResponse {
//   response?: {
//     data?: {
//       error?: string;
//     };
//     message?: string;
//   };
// }

// function FillProfileScreen({ route }: RootStackScreenProps<'FillProfile'>) {
//   const profileData = route.params?.profileData;
//   const setUser = useUser(state => state.setUser);
//   const [dateOpen, toggleDateOpen] = useToggle(false);
//   const [isSubmitting, setIsSubmitting] = useState(false);
//   const [profilePhotoError, setProfilePhotoError] = useState(false);
//   const [isPending, toggleIsPending] = useToggle(false);

//   const pickerSheetRef = useRef<BottomSheetModal>(null);

//   const {
//     control,
//     setValue,
//     setError,
//     handleSubmit,
//     formState: { errors }
//   } = useForm<FillProfileFormData>({
//     resolver: zodResolver(fillProfileSchema)
//   });

//   const formData = useWatch({ control });

//   const gender = formData.gender;
//   const isValid = fillProfileSchema.safeParse(formData).success;

//   const handleChooseCameraOrGallery = useCallback(
//     async (type: 'camera' | 'gallery') => {
//       if (type === 'camera' && IS_ANDROID) {
//         await requestCameraPermission();
//       }

//       try {
//         const launchFunc =
//           type === 'camera' ? launchCamera : launchImageLibrary;

//         const result = await launchFunc({
//           mediaType: 'photo',
//           presentationStyle: 'fullScreen'
//         });

//         const firstFile = result?.assets?.[0];
//         const hasFileWithDimensions =
//           firstFile && firstFile.width && firstFile.height;

//         if (hasFileWithDimensions) {
//           if (profilePhotoError) {
//             setProfilePhotoError(false);
//           }

//           setValue('profile_photo', firstFile);
//         }

//         if (!hasFileWithDimensions && !result.didCancel) {
//           Toast.show({
//             type: 'error',
//             text1: 'This file can not be selected'
//           });
//         }

//         if (result.errorCode) {
//           Toast.show({
//             type: 'error',
//             text1: 'Camera can not be used in this device'
//           });
//         }
//       } catch (err) {
//         console.warn(err);
//       }
//     },
//     [profilePhotoError]
//   );

//   const handleDateConfirm = useCallback((date: Date) => {
//     setValue('birthdate', date, { shouldValidate: true });
//     toggleDateOpen();
//   }, []);

//   const handlePresentPickerSheet = useCallback(() => {
//     pickerSheetRef.current?.present();
//   }, []);

//   const handleGenderSelectPress = useCallback(
//     (value: Gender) => {
//       if (gender != value) {
//         setValue('gender', value);
//       }

//       pickerSheetRef.current?.dismiss();
//     },
//     [gender]
//   );

//   function handleRemoveBirhtdate() {
//     setValue('birthdate', null, { shouldValidate: true });
//   }

//   async function handleContinue(data: FillProfileFormData) {
//     if (data.birthdate) {
//       const age = getBirthdateAge(data.birthdate);

//       if (age < 18) {
//         setError('birthdate', { message: 'Age must be 18 or older' });

//         return;
//       }
//     }

//     if (!data.profile_photo?.uri) {
//       setProfilePhotoError(true);

//       return;
//     }

//     setIsSubmitting(true);

//     const requestFormData = new FormData();

//     if (data.profile_photo) {
//       const fileWithName = {
//         ...data.profile_photo,
//         name: data.profile_photo.fileName
//       };

//       requestFormData.append('profile_photo', fileWithName);
//     }

//     const { nickname, username, gender, birthdate } = data;

//     const requestData = {
//       nickname,
//       username,
//       ...(gender ? { gender } : {}),
//       ...(birthdate ? { birthdate: getDateForBirthdate(birthdate) } : {})
//     };

//     requestFormData.append('data', JSON.stringify(requestData));

//     try {
//       console.log('requestFormData', requestFormData);
//       // const res = await fillProfile(requestFormData);

//       // setIsSubmitting(false);

//       // if (res.user) {
//       //   setUser(res.user);
//       // } else {
//       //   showErrorToast();

//       //   return;
//       // }
//     } catch (error) {
//       setIsSubmitting(false);

//       const errorMessage =
//         (error && (error as ErrorResponse)?.response?.data?.error) ??
//         (error && (error as ErrorResponse)?.response?.message);

//       showErrorToast(errorMessage as string);
//     }
//   }

//   useFocusEffect(
//     useCallback(() => {
//       if (profileData) {
//         setValue('nickname', profileData.nickname);
//         setValue('username', profileData.username);
//       }
//     }, [profileData, setValue])
//   );

//   // #606 Added a back button
//   async function handleBack() {
//     toggleIsPending();

//     try {
//       await logout();

//       const isSignedWithGoogle = await GoogleSignin.isSignedIn();

//       if (isSignedWithGoogle) {
//         await clearGoogleCredentials();
//       }

//       clearUserCredentials();

//       await messaging().deleteToken();

//       const res = await mirrorflyLogout();
//       if (res === 200) {
//         wait(1000).then(() => {
//           logoutClearVariables();
//         });
//       }

//       toggleIsPending();
//       setUser(null);
//     } catch {
//       showErrorToast();
//       toggleIsPending();
//     }
//   }

//   return (
//     <SafeAreaView className='flex-1'>
//       {isSubmitting || (isPending && <LoadingModal />)}
//       <KeyboardAvoid>
//         <View className='items-center justify-center mt-10'>
//           <StyledFastImage
//             className='h-[26px] w-[95px]'
//             source={require('assets/images/logo-primary.webp')}
//           />
//         </View>
//         <Title className='text-center mt-8 mb-2'>Fill Your Profile</Title>
//         <View className='mx-5 mt-8'>
//           <ImagePickerContainer
//             file={formData.profile_photo}
//             className={`self-center ${profilePhotoError ? 'mb-2' : 'mb-8'}`}
//             handleChooseCameraOrGallery={handleChooseCameraOrGallery}
//           />
//           {profilePhotoError && (
//             <TextSmall className='text-red text-center mb-4'>
//               Profile photo is required
//             </TextSmall>
//           )}
//           <TextInput
//             name='nickname'
//             control={control}
//             error={errors.nickname}
//             placeholder='Nickname *'
//           />
//           <TextInput
//             name='username'
//             control={control}
//             error={errors.username}
//             placeholder='Name, surname *'
//           />
//           <View className='flex-row space-x-2 items-start mb-3'>
//             <TouchableOpacity
//               onPress={handlePresentPickerSheet}
//               className='flex-1 border border-brdr-primary-lm rounded-2xl justify-center h-14'>
//               <TextPrimary
//                 className={`capitalize ml-5 ${
//                   !gender && 'text-txt-dm-secondary'
//                 }`}>
//                 {gender || 'Gender'}
//               </TextPrimary>
//             </TouchableOpacity>
//             <View className='flex-1'>
//               <DateInput
//                 open={dateOpen}
//                 date={formData?.birthdate ?? maxDate}
//                 selectedDate={formData?.birthdate!}
//                 maximumDate={maxDate}
//                 onCancel={toggleDateOpen}
//                 onConfirm={handleDateConfirm}
//                 togglePicker={toggleDateOpen}
//                 error={errors.birthdate}
//                 endIcon={
//                   formData?.birthdate ? (
//                     <IconButton
//                       onPress={handleRemoveBirhtdate}
//                       className='mr-2'>
//                       <CloseIcon />
//                     </IconButton>
//                   ) : undefined
//                 }
//               />
//             </View>
//           </View>
//           <Button disabled={!isValid} onPress={handleSubmit(handleContinue)}>
//             Continue
//           </Button>
//           <Button variant='secondary' onPress={handleBack} className='mt-2'>
//             Back
//           </Button>
//         </View>
//       </KeyboardAvoid>
//       <ActionSheet height={200} title='Gender' ref={pickerSheetRef}>
//         {GENDER_DATA.map(item => {
//           const selected = item.value == gender;
//           return (
//             <TouchableOpacity
//               key={item.id}
//               onPress={() => handleGenderSelectPress(item.value as Gender)}
//               className={`w-full h-12 justify-center rounded-md mt-4 ${
//                 selected && 'bg-secondary-bg'
//               }`}>
//               <TextPrimary className='ml-5'>{item.name}</TextPrimary>
//             </TouchableOpacity>
//           );
//         })}
//       </ActionSheet>
//     </SafeAreaView>
//   );
// }

// export default FillProfileScreen;

import React, { useState } from 'react';
import { TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import KeyboardAvoid from 'components/keyboard-avoid';
import LoadingModal from 'components/modals/loading';

import OnboardingStepper from 'components/stepper/onboardingStepper';
import Step1_ProfileInfo from 'components/stepper/steps/step_profileInfo';
import Step2_ChooseInterests from 'components/stepper/steps/step_chooseInterests';
import Step3_Monetization from 'components/stepper/steps/step_monetization';
import Step4_QuickAccess from 'components/stepper/steps/step_quickAccess';
import Step5_Complete from 'components/stepper/steps/step_complete';

import TextPrimary from 'components/typography/text-primary';

const FillProfileScreen = () => {
  const [currentStep, setCurrentStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [view, setView] = useState<'intro' | 'settings'>('intro');
  const [data, setData] = useState<any>({});
  const [profileData, setProfileData] = useState<any>({});

  const renderStep = () => {
    switch (currentStep) {
      case 1:
        return (
          <Step1_ProfileInfo
            setIsSubmitting={setIsSubmitting}
            setData={setData}
            profileData={profileData}
            setProfileData={setProfileData}
            setCurrentStep={setCurrentStep}
            user={data}
          />
        );
      case 2:
        return (
          <Step2_ChooseInterests
            profileData={profileData}
            setProfileData={setProfileData}
            setCurrentStep={setCurrentStep}
          />
        );
      case 3:
        return (
          <Step3_Monetization
            view={view}
            setView={setView}
            profileData={profileData}
            setProfileData={setProfileData}
            setCurrentStep={setCurrentStep}
          />
        );
      case 4:
        return <Step4_QuickAccess setCurrentStep={setCurrentStep} />;
      case 5:
        return <Step5_Complete user={data} />;
      default:
        return null;
    }
  };

  return (
    <SafeAreaView className='flex-1 bg-[#131420]'>
      {isSubmitting && <LoadingModal />}
      <KeyboardAvoid className='flex-1'>
        <View className='flex-1 p-4 pb-0'>
          {currentStep < 5 && (
            <OnboardingStepper
              currentStep={currentStep}
              setCurrentStep={setCurrentStep}
              view={view}
            />
          )}
          {renderStep()}
          {currentStep < 5 && (
            <View className='pt-4'>
              {currentStep !== 1 && (
                <TouchableOpacity
                  className={`mx-auto py-[14px] px-5 min-h-[56px]`}
                  onPress={() => {
                    setCurrentStep(prev => prev + 1);
                  }}
                  disabled={view === 'intro' && currentStep === 3}>
                  {currentStep === 3 && view === 'intro' ? (
                    <></>
                  ) : (
                    <TextPrimary className='text-lg'>Skip</TextPrimary>
                  )}
                </TouchableOpacity>
              )}
            </View>
          )}
        </View>
      </KeyboardAvoid>
    </SafeAreaView>
  );
};

export default FillProfileScreen;
