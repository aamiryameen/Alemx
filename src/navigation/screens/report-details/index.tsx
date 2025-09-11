import React, { useContext, useState } from 'react';
import {
  View,
  TextInput,
  ScrollView,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  StatusBar,
  Alert,
  Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Asset, launchImageLibrary } from 'react-native-image-picker';
import type { RootStackScreenProps } from 'types/navigation';

import TextPrimary from 'components/typography/text-primary';
import TextSecondary from 'components/typography/text-secondary';
import ProfileScreenAvatar from 'components/profile-screen-avatar';
import Button from 'components/button';

import BackIcon from 'assets/svgs/arrow-left.svg';
import AddIcon from 'assets/svgs/add-circle.svg';
import CloseIcon from 'assets/svgs/close.svg';
import { reportUser } from 'services/user/report-user';
import { AppToastContext } from 'walletFeature/wallet/common/components/AppToast/context';

const ReportDetailsScreen = ({ 
  navigation,
  route: {
    params: { category, userData }
  }
}: RootStackScreenProps<'ReportDetails'>) => {
  const [comment, setComment] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [attachments, setAttachments] = useState<Asset[]>([]);
  const { show } = useContext(AppToastContext);

  const handlePickImage = async () => {
    // Check if the user has reached the maximum number of attachments (e.g., 4)
    if (attachments.length >= 4) {
      Alert.alert('Maximum Attachments', 'You can only attach a maximum of 4 files.');
      return;
    }
    
    try {
      const result = await launchImageLibrary({
        mediaType: 'photo',
        selectionLimit: 4 - attachments.length,
        quality: 0.8,
      });

      if (result.assets) {
        setAttachments(prev => [...prev, ...result.assets!]);
      }
    } catch (error) {
      console.error('Error picking image:', error);
      Alert.alert('Error', 'Failed to pick image. Please try again.');
    }
  };

  const handleRemoveImage = (index: number) => {
    setAttachments(prev => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async () => {
    if (!comment.trim()) {
      Alert.alert(
        "Comment Required",
        "Please provide details in the comment section."
      );
      return;
    }

    setIsSubmitting(true);
    try {
      // Get the profileId from userData and ensure it exists
      if (!userData.profileId) {
        throw new Error('Profile ID is required');
      }

      const reportData = {
        reported_profile_id: userData.profileId, // profileId is already a number according to the type
        report_category: category.title,
        notes: comment.trim()
      };
      
      console.log('Sending report data:', reportData); // For debugging
      
      // Make the API call
      await reportUser(reportData);
       show({
          message: `User reported successfully`,
          type: 'success',
          autoHide: true,
          position: 'center',
          textWeight: 'bold',
          textColor: 'white'
        });
      
      Alert.alert(
        "Report Submitted",
        "Thank you for helping keep our community safe. We'll review your report.",
        [
          { 
            text: "OK", 
            onPress: () => navigation.goBack() 
          }
        ]
      );
    } catch (error) {
      console.error('Error submitting report:', error);
      Alert.alert(
        "Error",
        "Failed to submit report. Please try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-[#121212]" edges={['top', 'left', 'right']}>
      <StatusBar barStyle="light-content" backgroundColor="#121212" />
      
      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        className="flex-1"
      >
        {/* Header */}
        <View className="flex-row items-center justify-between px-4 py-4">
          <TouchableOpacity onPress={() => navigation.goBack()} className="p-2">
            <BackIcon width={24} height={24} color="#FFFFFF" />
          </TouchableOpacity>
          <TextPrimary className="text-white text-lg font-int-semibold text-center absolute left-0 right-0">
            {category.title}
          </TextPrimary>
        </View>

        <ScrollView 
          className="flex-1 px-4"
          showsVerticalScrollIndicator={false}
        >
          {/* User Profile Card */}
          <View className="border-none rounded-lg p-4 mb-6">
            <View className="flex-row items-center">
              <ProfileScreenAvatar
                category={userData.category || 'GRAY'}
                imageUrl={userData.profilePhoto}
                className="w-12 h-12 rounded-full"
              />
              <View className="ml-4">
                <TextPrimary className="text-white text-base font-int-semibold">
                  {userData.username || 'Sadio Mané'}
                </TextPrimary>
                <TextSecondary className="text-[#8E8E93] text-sm mt-1">
                  Profile
                </TextSecondary>
              </View>
            </View>
          </View>

          {/* Report Details */}
          <View className="mb-6">
            <TextPrimary className="text-white text-lg font-int-semibold mb-2">
              {category.title}
            </TextPrimary>
            <TextSecondary className="text-[#8E8E93] text-sm">
              {category.description}
            </TextSecondary>
          </View>

          {/* Comment Input */}
          <View className="mb-6">
            <TextSecondary className="text-[#8E8E93] text-sm mb-2">
              Comment
            </TextSecondary>
            <TextInput
              multiline
              placeholder="Add more details"
              placeholderTextColor="#8E8E93"
              value={comment}
              onChangeText={setComment}
              className="bg-[#1C1C1E] text-white rounded-lg p-4 text-base"
              style={{
                textAlignVertical: 'top',
                minHeight: 120,
              }}
            />
          </View>

          {/* Attachments Display Section */}
          {attachments.length > 0 && (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              className="flex-row space-x-2 mb-4"
            >
              {attachments.map((asset, index) => (
                <View key={index} className="relative">
                  <Image
                    source={{ uri: asset.uri }}
                    className="w-24 h-24 rounded-lg"
                    resizeMode="cover"
                  />
                  <TouchableOpacity
                    onPress={() => handleRemoveImage(index)}
                    className="absolute -top-1 -right-1 bg-[#1C1C1E] rounded-full p-1"
                  >
                    <CloseIcon width={16} height={16} color="#FFFFFF" />
                  </TouchableOpacity>
                </View>
              ))}
            </ScrollView>
          )}

          {/* Add Files Section */}
          <TouchableOpacity 
            onPress={handlePickImage}
            className="flex-row items-center py-2"
          >
            <AddIcon width={24} height={24} color="#007AFF" />
            <TextPrimary className="text-[#007AFF] text-base font-int-semibold ml-2">
              Add files (optional)
            </TextPrimary>
          </TouchableOpacity>
        </ScrollView>

        {/* Submit Button */}
        <View className="px-4 py-4">
          <Button
            disabled={!comment.trim() || isSubmitting}
            onPress={handleSubmit}
            className={`py-2 rounded-lg ${!comment.trim() || isSubmitting ? 'bg-[#3A3A3C]' : 'bg-[#007AFF]'}`}
          >
            <TextPrimary className="text-white text-base font-int-semibold text-center">
              Send report
            </TextPrimary>
          </Button>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

export default ReportDetailsScreen;