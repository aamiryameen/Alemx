import React, { useState, useEffect } from 'react'
import { View, ScrollView, TouchableOpacity, Alert, Image } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native'
import type { MyProfileStackScreenProps, MyProfileStackParamList } from 'types/navigation'

import ScreenHeader from 'components/screen-header'
import TextPrimary from 'components/typography/text-primary'
import EyeIcon from 'assets/svgs/whiteIcon.svg'
import GroupIcon from 'assets/svgs/group-people-3.svg'
import LockIcon from 'assets/svgs/lock.svg'
import PlusIcon from 'assets/svgs/plus.svg'
import UserIcon from 'assets/svgs/person.svg'
import XIcon from 'assets/svgs/close.svg'
import { useBlockedUsers, useUnblockUser } from 'services/privacy/user-privacy-setting-block-user'
import type { BlockedUser } from 'services/privacy/privacy-setting-block-user'
import { 
  useUpdateProfileVisibility,
  useUpdateProfilePrivacy,
  useUpdatePostsDefaultPrivacy,
  useUpdateStoriesDefaultPrivacy,
  useUpdateReelsDefaultPrivacy,
  useUpdateEarningsPrivacy,
  useUpdateDonationsPrivacy,
  useUpdateMessagesPrivacy,
  mapUIToAPIValue
} from 'services/privacy/use-privacy-settings'

type PrivacyOption = 'Everyone' | 'Only followers' | 'Only Selected friends' | 'Nobody'

interface PrivacySettingDetailRouteParams {
  settingId: string
  settingTitle: string
  currentValue: string
  onValueChange?: (newValue: string) => void
}

type PrivacySettingDetailRouteProp = RouteProp<
  MyProfileStackParamList,
  'privacySettingDetail'
>

const PrivacySettingDetail = () => {
  const navigation = useNavigation<MyProfileStackScreenProps<'privacySettingDetail'>['navigation']>()
  const route = useRoute<PrivacySettingDetailRouteProp>()
  const { settingId, settingTitle, currentValue, onValueChange } = route.params
  
  // Debug logging
  console.log('PrivacySettingDetail - settingId:', settingId)
  console.log('PrivacySettingDetail - settingTitle:', settingTitle)

  const [selectedOption, setSelectedOption] = useState<PrivacyOption>(currentValue as PrivacyOption)
  
  // Fetch blocked users for this specific privacy setting
  const { data: blockedUsersData, isLoading: isLoadingBlockedUsers, refetch } = useBlockedUsers(settingId)
  const unblockUserMutation = useUnblockUser();

  // Privacy update mutations
  const updateProfileVisibility = useUpdateProfileVisibility();
  const updateProfilePrivacy = useUpdateProfilePrivacy();
  const updatePostsDefaultPrivacy = useUpdatePostsDefaultPrivacy();
  const updateStoriesDefaultPrivacy = useUpdateStoriesDefaultPrivacy();
  const updateReelsDefaultPrivacy = useUpdateReelsDefaultPrivacy();
  const updateEarningsPrivacy = useUpdateEarningsPrivacy();
  const updateDonationsPrivacy = useUpdateDonationsPrivacy();
  const updateMessagesPrivacy = useUpdateMessagesPrivacy();

  
  // The API returns the blocked users array directly
  const blockedUsers = Array.isArray(blockedUsersData) ? blockedUsersData : (blockedUsersData?.data || [])
  
  // Debug logging
  console.log('PrivacySettingDetail - blockedUsersData:', blockedUsersData);
  console.log('PrivacySettingDetail - blockedUsers:', blockedUsers);
  console.log('PrivacySettingDetail - settingId:', settingId);

  const privacyOptions: { value: PrivacyOption; label: string; icon: React.ReactNode; description?: string }[] = [
    {
      value: 'Everyone',
      label: 'Everyone',
      icon: <EyeIcon width={20} height={20} color="#FFFFFF" />,
    },
    {
      value: 'Only followers',
      label: 'Only followers',
      icon: <GroupIcon width={20} height={20} color="#FFFFFF" />,
    },
    {
      value: 'Only Selected friends',
      label: 'Only Selected friends',
      icon: <UserIcon width={20} height={20} color="#FFFFFF" />,
    },
    {
      value: 'Nobody',
      label: 'Nobody',
      icon: <LockIcon width={20} height={20} color="#FFFFFF" />,
    },
  ]

  const handleOptionSelect = async (option: PrivacyOption) => {
    setSelectedOption(option)
    
    // Map setting ID to API field and call appropriate API
    const apiValue = mapUIToAPIValue(option)
    
      try {
        // Determine which API to call based on settingId
        if (settingId === 'profile_visibility') {
          // Use the master switch endpoint for profile visibility
          await updateProfileVisibility.mutateAsync(apiValue)
        } else if (settingId === 'onlineStatus') {
        await updateProfilePrivacy.mutateAsync({ online_status_visibility: apiValue })
      } else if (settingId === 'lastSeen') {
        await updateProfilePrivacy.mutateAsync({ last_seen_visibility: apiValue })
      } else if (settingId === 'starsVisibility') {
        await updateProfilePrivacy.mutateAsync({ stars_visibility: apiValue })
      } else if (settingId === 'followersVisibility') {
        await updateProfilePrivacy.mutateAsync({ followers_visibility: apiValue })
      } else if (settingId === 'balanceVisibility') {
        await updateEarningsPrivacy.mutateAsync({ earnings_balance_visibility: apiValue })
      } else if (settingId === 'lastMonthProfit') {
        await updateEarningsPrivacy.mutateAsync({ earnings_last_month_visibility: apiValue })
      } else if (settingId === 'totalEarnings') {
        await updateEarningsPrivacy.mutateAsync({ earnings_total_visibility: apiValue })
      } else if (settingId === 'donations') {
        await updateDonationsPrivacy.mutateAsync({ donation_access: apiValue })
      } else if (settingId === 'paidMessages') {
        await updateMessagesPrivacy.mutateAsync({ paid_messages_visibility: apiValue })
      } else if (settingId === 'freeMessages') {
        await updateMessagesPrivacy.mutateAsync({ free_messages_visibility: apiValue })
      } else if (settingId === 'postsView') {
        await updatePostsDefaultPrivacy.mutateAsync({ posts_view_privacy_default: apiValue })
      } else if (settingId === 'postsComments') {
        await updatePostsDefaultPrivacy.mutateAsync({ posts_comment_privacy_default: apiValue })
      } else if (settingId === 'postsRepost') {
        await updatePostsDefaultPrivacy.mutateAsync({ posts_repost_privacy_default: apiValue })
      } else if (settingId === 'postsShare') {
        await updatePostsDefaultPrivacy.mutateAsync({ posts_share_privacy_default: apiValue })
      } else if (settingId === 'storiesView') {
        await updateStoriesDefaultPrivacy.mutateAsync({ stories_view_privacy_default: apiValue })
      } else if (settingId === 'storiesReply') {
        await updateStoriesDefaultPrivacy.mutateAsync({ stories_reply_privacy_default: apiValue })
      } else if (settingId === 'storiesRepost') {
        await updateStoriesDefaultPrivacy.mutateAsync({ stories_repost_privacy_default: apiValue })
      } else if (settingId === 'storiesShare') {
        await updateStoriesDefaultPrivacy.mutateAsync({ stories_share_privacy_default: apiValue })
      } else if (settingId === 'reelsView') {
        await updateReelsDefaultPrivacy.mutateAsync({ reels_view_privacy_default: apiValue })
      } else if (settingId === 'reelsComments') {
        await updateReelsDefaultPrivacy.mutateAsync({ reels_comment_privacy_default: apiValue })
      } else if (settingId === 'reelsRepost') {
        await updateReelsDefaultPrivacy.mutateAsync({ reels_repost_privacy_default: apiValue })
      }
      
      // Call the onValueChange callback if provided
      if (onValueChange) {
        onValueChange(option)
      }
    } catch (error) {
      console.error('Error updating privacy setting:', error)
      // Revert the selection on error
      setSelectedOption(currentValue as PrivacyOption)
    }
  }


  const handleAddPeople = () => {
    navigation.navigate('addPeople', {
      settingId,
      settingTitle,
      onUsersSelected: (userIds: string[]) => {
        // Users are already blocked by the AddPeople screen
        console.log('Users blocked:', userIds)
        // Refresh the blocked users list
        refetch()
      }
    })
  }

  const handleRemoveUser = async (user: any) => {
    try {
      // Use the user_id field (string) from BlockedUser interface instead of id (number)
      const blockedUserId = user.user_id
      if (!blockedUserId || typeof blockedUserId !== 'string') {
        console.error('Invalid user ID:', user.user_id)
        Alert.alert('Error', 'Invalid user ID. Please try again.')
        return
      }
      
      console.log('Removing user:', { blockedUserId, privacySection: settingId, user })
      
      await unblockUserMutation.mutateAsync({
        blockedUserId: blockedUserId,
        privacySection: settingId
      })
      Alert.alert('Success', `${user.nickname} has been unblocked.`)
    } catch (error) {
      console.error('Error unblocking user:', error)
      Alert.alert('Error', 'Failed to unblock user. Please try again.')
    }
  }

  const renderRadioButton = (isSelected: boolean) => (
    <View className={`w-5 h-5 rounded-full border-2 ${
      isSelected ? 'border-red bg-red-500' : 'border-gray-400'
    }`}>
      {isSelected && (
        <View className='w-2 h-2 rounded-full bg-red-1 border-2 border-red-1 m-auto' />
      )}
    </View>
  )

  const renderPrivacyOption = (option: typeof privacyOptions[0]) => (
    <TouchableOpacity
      key={option.value}
      className='flex-row items-center justify-between py-4 px-4 mx-4 rounded-xl mb-2'
      onPress={() => handleOptionSelect(option.value)}
      activeOpacity={0.7}
    >
      <View className='flex-row items-center flex-1 '>
        <View className='mr-3'>
          {option.icon}
        </View>
        <View className='flex-1'>
          <TextPrimary className='text-[16px] font-int-regular text-white mb-1'>
            {option.label}
          </TextPrimary>
          {option.description && (
            <TextPrimary className='text-[13px] font-inter font-normal text-[#FFFFFF99]'>
              {option.description}
            </TextPrimary>
          )}
        </View>
      </View>
      {renderRadioButton(selectedOption === option.value)}
    </TouchableOpacity>
  )

  return (
    <SafeAreaView className='flex-1' edges={['bottom', 'left', 'right']}>
      <ScreenHeader 
        title={settingTitle}
        textStyles='text-xl font-title-medium ml-6'
        backIcon={true}
        customHandle={() => navigation.goBack()}
      />
      
      <ScrollView className='flex-1' showsVerticalScrollIndicator={false}>
        <View className='py-4'>
          {/* Privacy Options */}
          {privacyOptions.map(renderPrivacyOption)}
          
          {/* DONT SHOW TO Section */}
          <View className='mt-6 px-4'>
            <TextPrimary className='text-[13px] font-inter font-normal text-gray-22 mb-3 uppercase tracking-wide'>
              DON'T SHOW TO
            </TextPrimary>
            
            <TouchableOpacity
              className='flex-row items-center py-4 px-4 bg-dark-blue-3 mx-4 rounded-xl'
              onPress={handleAddPeople}
              activeOpacity={0.7}
            >
              <View className='mr-3'>
                <PlusIcon width={20} height={20} color="#FFFFFF" />
              </View>
              <TextPrimary className='text-[16px] font-int-regular text-white'>
                Add people
              </TextPrimary>
            </TouchableOpacity>
            
            {/* Show blocked users if any */}
            {isLoadingBlockedUsers ? (
              <View className='mt-2 px-4'>
                <TextPrimary className='text-center text-[#FFFFFF99] text-[14px] font-int-regular'>
                  Loading blocked users...
                </TextPrimary>
              </View>
            ) : blockedUsers && blockedUsers.length > 0 ? (
              <View className='mt-2'>
                {blockedUsers.map((user) => (
                  <View
                    key={user.id}
                    className='flex-row items-center justify-between py-3 px-4 bg-dark-blue-3 mx-4 rounded-xl mb-2'
                  >
                    <View className='flex-row items-center flex-1'>
                      <View className='w-8 h-8 rounded-full mr-3 items-center justify-center'>
                        {user.profile_photo ? (
                          <Image 
                            source={{ uri: user.profile_photo }} 
                            className='w-8 h-8 rounded-full'
                            resizeMode='cover'
                          />
                        ) : (
                          <TextPrimary className='text-white text-sm font-int-regular'>
                            {user.nickname?.charAt(0).toUpperCase() || 'U'}
                          </TextPrimary>
                        )}
                      </View>
                      <View className='flex-1'>
                        <TextPrimary className='text-[16px] font-int-regular text-white'>
                          {user.nickname || 'Unknown User'}
                        </TextPrimary>
                        {user.username && (
                          <TextPrimary className='text-[13px] font-inter font-normal text-[#FFFFFF99]'>
                            @{user.username}
                          </TextPrimary>
                        )}
                      </View>
                    </View>
                    <TouchableOpacity
                      onPress={() => handleRemoveUser(user)}
                      disabled={unblockUserMutation.isPending}
                      className='p-2'
                    >
                      <XIcon width={16} height={16} color="#FFFFFF" />
                    </TouchableOpacity>
                  </View>
                ))}
              </View>
            ) : (
              <View className='mt-2 px-4'>
                <TextPrimary className='text-center text-[#FFFFFF99] text-[14px] font-int-regular'>
                  No blocked users
                </TextPrimary>
                <TextPrimary className='text-center text-[#FFFFFF99] text-[12px] font-int-regular mt-1'>
                  Debug: {JSON.stringify({ blockedUsersLength: blockedUsers?.length, settingId })}
                </TextPrimary>
              </View>
            )}
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  )
}

export default PrivacySettingDetail
