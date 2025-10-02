// import React, { useState, useCallback } from 'react';
// import { View, Text, TouchableOpacity, Alert } from 'react-native';
// import { SafeAreaView } from 'react-native-safe-area-context';
// import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
// import type { MyProfileStackScreenProps, MyProfileStackParamList } from 'types/navigation';

// import ScreenHeader from 'components/screen-header';
// import CustomTextInput from 'components/CustomTextInput';
// import LoadingModal from 'components/modals/loading';
// import { useCheckResetPassword, useGetForgotPasswordOTP } from 'services/user/use-change-password';

// // Icons
// import EmailIcon from 'assets/svgs/email.svg';

// type ChangePasswordEmailRouteProp = RouteProp<
//   MyProfileStackParamList,
//   'ChangePasswordEmail'
// >

// const ChangePasswordEmailScreen: React.FC = () => {
//   const navigation = useNavigation<MyProfileStackScreenProps<'ChangePasswordEmail'>['navigation']>();
//   const route = useRoute<ChangePasswordEmailRouteProp>();
//   const { current_password } = route.params;
  
//   const [email, setEmail] = useState('');
//   const [isLoading, setIsLoading] = useState(false);
//   // API hooks
//   const checkResetPasswordMutation = useCheckResetPassword();
//   const getForgotPasswordOTPMutation = useGetForgotPasswordOTP();

//   const handleBack = useCallback(() => {
//     navigation.goBack();
//   }, [navigation]);

//   const handleContinue = useCallback(async () => {
//     if (!email.trim()) {
//       Alert.alert('Error', 'Please enter your email address');
//       return;
//     }

//     // Basic email validation
//     // const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
//     // if (!emailRegex.test(email)) {
//     //   Alert.alert('Error', 'Please enter a valid email address');
//     //   return;
//     // }

//     setIsLoading(true);
    
//     try {
//       // Step 1: Check if user exists and get user ID
//       const checkResult = await checkResetPasswordMutation.mutateAsync(email);
      
//       if (!checkResult.success || !checkResult.data?.user_id) {
//         Alert.alert('Error', 'No account found with this email address. Please try again.');
//         return;
//       }

//       const { user_id, otp: { sent_to: identity } } = checkResult.data;
   

//       // Step 2: Get OTP for forgot password
//     //   const otpResult = await getForgotPasswordOTPMutation.mutateAsync({
//     //     purpose: 'VERIFY_IDENTITY',
//     //     user_id: user_id,
//     //     contact_type: 'email',
//     //     identity: identity
//     //   });

//     //   if (!otpResult.success) {
//     //     Alert.alert('Error', 'Failed to send OTP. Please try again.');
//     //     return;
//     //   }

//       // Navigate to OTP screen with user data
//       navigation.navigate('ChangePasswordOTP', {
//         user_id: user_id,
//         identity: identity,
//         current_password: current_password
//       });

//     } catch (error: any) {
//       console.error('Error in email verification flow:', error);
//       Alert.alert('Error', error.message || 'Something went wrong. Please try again.');
//     } finally {
//       setIsLoading(false);
//     }
//   }, [email, checkResetPasswordMutation, getForgotPasswordOTPMutation, navigation]);

//   const isContinueDisabled = !email.trim();

//   return (
//     <SafeAreaView className="flex-1 bg-dark-blue" edges={['bottom', 'left', 'right']}>
//       {isLoading && <LoadingModal />}
      
//       <ScreenHeader
//         title="Enter Email"
//         customHandle={handleBack}
//         textContainerStyles="ml-20"
//         textStyles="text-lg font-bold"
//       />

//       <View className="flex-1 px-6">
//         {/* Instruction Text */}
//         <View className="mt-8 mb-8">
//           <Text className="font-inter text-base font-normal text-gray-300 text-center">
//             Enter your email address to receive the verification code
//           </Text>
//         </View>

//         {/* Email Input */}
//         <View className="mb-8">
//           <CustomTextInput
//             value={email}
//             onChangeText={setEmail}
//             placeholder="Enter your email"
//             keyboardType="email-address"
//             autoCapitalize="none"
//             autoCorrect={false}
//             leftIcon={<EmailIcon width={20} height={20} color="#717171" />}
//           />
//         </View>

//         {/* Continue Button */}
//         <TouchableOpacity
//           className={`rounded-lg h-14 justify-center items-center ${
//             isContinueDisabled 
//               ? 'bg-gray-600' 
//               : 'bg-red'
//           }`}
//           onPress={handleContinue}
//           disabled={isContinueDisabled}
//           activeOpacity={0.8}
//         >
//           <Text className={`font-inter text-base font-semibold ${
//             isContinueDisabled ? 'text-gray-400' : 'text-white'
//           }`}>
//             Continue
//           </Text>
//         </TouchableOpacity>
//       </View>
//     </SafeAreaView>
//   );
// };

// export default ChangePasswordEmailScreen;
