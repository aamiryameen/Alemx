import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  FlatList,
  StatusBar,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useRoute } from '@react-navigation/native';
import type { RootStackScreenProps } from 'types/navigation';

import ScreenHeader from 'components/screen-header';
import TextPrimary from 'components/typography/text-primary';
import TextSecondary from 'components/typography/text-secondary';
import Button from 'components/button';
import StyledFastImage from 'components/styled/fast-image';
import ProfileScreenAvatar from 'components/profile-screen-avatar';

import ArrowRightIcon from 'assets/svgs/arrow-right.svg';
import { UserCategory } from 'types/common/UserCategorization';

import { REPORT_CATEGORIES, type ReportCategory } from 'constants/reportCategories';
import { profile } from 'console';

interface ReportProfileRouteParams {
  profileId?: number;
  userId?: string;
  username?: string;
  profilePhoto?: string;
  category?: UserCategory;
}

const ReportProfileScreen = () => {
  const navigation = useNavigation<RootStackScreenProps<'ReportProfile'>['navigation']>();
  const route = useRoute<RootStackScreenProps<'ReportProfile'>['route']>();
  
  const [selectedCategory, setSelectedCategory] = useState<ReportCategory | null>(null);

  // Get user data from route params or use default for demo
  const userData: ReportProfileRouteParams = {
    profileId: route.params?.profileId || 1,
    userId: route.params?.userId || '123',
    username: route.params?.username || 'Sadio Mané',
    profilePhoto: route.params?.profilePhoto || 'https://via.placeholder.com/100',
    category: route.params?.category || 'GRAY'
  };

  const handleCategorySelect = (category: ReportCategory) => {
    setSelectedCategory(category);
    // Navigate to details screen with the selected category and user data
    navigation.navigate('ReportDetails', {
      category,
      userData: {
        userId: userData.userId,
        profileId: userData.profileId,
        username: userData.username,
        profilePhoto: userData.profilePhoto,
        category: userData.category
      }
    });
  };

  // const handleSubmitReport = async () => {
  //   if (!selectedReason) return;

   
    
  //   try {
  //     Simulate API call
  //     await new Promise(resolve => setTimeout(resolve, 2000));
      
  //     navigation.goBack();
      
    
  //   } catch (error) {
  //     console.error('Error submitting report:', error);
  //   } finally {
     
  //   }
  // };

  const renderCategoryItem = ({ item }: { item: ReportCategory }) => {
    const isSelected = selectedCategory?.id === item.id;
    
    return (
      <TouchableOpacity
        className='flex-row items-center justify-between p-4 mb-2  rounded-xl'
        onPress={() => handleCategorySelect(item)}
        activeOpacity={0.7}
      >
        {/* <View className="flex-row items-center flex-1"> */}
       
            <TextPrimary className="text-white text-base font-int-medium">
              {item.title}
            </TextPrimary>
           
         
        {/* </View> */}
        <ArrowRightIcon 
          color={'#9AA0B4'} 
          width={16} 
          height={16} 
        />
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView className="flex-1 bg-primary-bg" edges={['bottom']}>
      <StatusBar barStyle="light-content" backgroundColor="#131420" />
      
      <ScreenHeader 
        title="Cancel" 
        rightElement={
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <TextPrimary className="text-white text-base font-int-medium">
              Report
            </TextPrimary>
          </TouchableOpacity>
        }
      />

      <View className="flex-1 px-4">
        {/* Profile Information Section */}
        <View className="flex-row items-center p-4 mb-6 bg-blue-16 rounded-lg">
          <ProfileScreenAvatar
            category={userData.category || 'GRAY'}
            imageUrl={userData.profilePhoto}
            className="w-16 h-16"
          />
          <View className="ml-4 flex-1">
            <TextPrimary className="text-white text-lg font-int-medium">
              {userData.username}
            </TextPrimary>
            <TextSecondary className="text-gray-5 text-sm mt-1">
              Profile
            </TextSecondary>
          </View>
        </View>

        {/* Question Section */}
        <View className="mb-6">
          <TextPrimary className="text-white text-lg font-int-medium text-center">
            What do you find inappropriate in {userData.username}'s profile?
          </TextPrimary>
        </View>

        {/* Report Reasons List */}
        <FlatList
          data={REPORT_CATEGORIES}
          keyExtractor={(item) => item.id}
          renderItem={renderCategoryItem}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 20 }}
        />

        {/* Submit Button */}
       
      </View>
    </SafeAreaView>
  );
};

export default ReportProfileScreen;