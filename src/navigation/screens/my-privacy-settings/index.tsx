import React, { useState, useEffect } from 'react'
import { View, Text, FlatList, TouchableOpacity, ActivityIndicator } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { useNavigation } from '@react-navigation/native'
import type { MyProfileStackScreenProps } from 'types/navigation'

import ScreenHeader from 'components/screen-header'
import TextPrimary from 'components/typography/text-primary'
import IconButton from 'components/icon-button'
import ArrowRightIcon from 'assets/svgs/arrow-right.svg'
import MoreIcon from 'assets/svgs/more.svg'
import { usePrivacySettings, useUpdateSinglePrivacySetting } from 'services/privacy/use-privacy-settings'
import { mapUIToAPIValue, mapAPIToUIValue } from 'services/privacy/update-privacy-settings'
import LoadingModal from 'components/modals/loading'

interface PrivacySetting {
  id: string
  title: string
  subtitle: string
  onPress: () => void
}

interface PrivacySection {
  title: string
  settings: PrivacySetting[]
}

type FlatListItem = 
  | { type: 'section'; title: string }
  | { type: 'setting'; setting: PrivacySetting; isFirst: boolean; isLast: boolean; sectionIndex: number }

const MyPrivacySettings = () => {
  const navigation = useNavigation<MyProfileStackScreenProps<'myPrivacySettings'>['navigation']>()
  
  // API hooks
  const { data: privacyData, isLoading, error } = usePrivacySettings()
  const { updateSetting, isLoading: isUpdating } = useUpdateSinglePrivacySetting()
  
  // Local state for privacy settings with default values
  const [privacySettings, setPrivacySettings] = useState({
    // Profile settings
    profileView: 'Everyone',
    onlineStatus: 'Everyone',
    lastSeen: 'Everyone',
    starsVisibility: 'Everyone',
    followersVisibility: 'Everyone',
    selectedFriends: 6,
    
    // Earnings settings
    balanceVisibility: 'Everyone',
    lastMonthProfit: 'Everyone',
    totalEarnings: 'Everyone',
    donations: 'Everyone',
    
    // Communication settings
    paidMessages: 'Everyone',
    freeMessages: 'Only Selected friends',
    paidAudioCalls: 'Everyone',
    freeAudioCalls: 'Only Selected friends',
    paidVideoCalls: 'Everyone',
    freeVideoCalls: 'Only Selected friends',
    
    // Posts settings
    postsView: 'Everyone',
    postsComments: 'Everyone',
    postsRepost: 'Everyone',
    postsShare: 'Everyone',
    
    // Stories settings
    storiesView: 'Everyone',
    storiesReply: 'Everyone',
    storiesRepost: 'Everyone',
    storiesShare: 'Everyone',
    
    // Reels settings
    reelsView: 'Everyone',
    reelsComments: 'Everyone',
    reelsRepost: 'Everyone'
  })

  // Update local state when API data is available
  useEffect(() => {
    if (privacyData?.data) {
      const apiData = privacyData.data
      setPrivacySettings({
        // Profile settings - map from boolean to UI values
        profileView: apiData.private_profile ? 'Nobody' : 'Everyone',
        onlineStatus: apiData.show_online ? 'Everyone' : 'Nobody',
        lastSeen: apiData.show_no_one_sees_when_you_were_last_online ? 'Nobody' : 'Everyone',
        starsVisibility: apiData.show_my_stars ? 'Everyone' : 'Nobody',
        followersVisibility: 'Everyone', // Default value
        selectedFriends: 6, // Default value
        
        // Earnings settings - map from boolean to UI values
        balanceVisibility: apiData.show_balance ? 'Everyone' : 'Nobody',
        lastMonthProfit: apiData.show_last_mounth_profit ? 'Everyone' : 'Nobody',
        totalEarnings: apiData.show_total_earned ? 'Everyone' : 'Nobody',
        donations: 'Everyone', // Default value
        
        // Communication settings - default values
        paidMessages: 'Everyone',
        freeMessages: 'Only Selected friends',
        paidAudioCalls: 'Everyone',
        freeAudioCalls: 'Only Selected friends',
        paidVideoCalls: 'Everyone',
        freeVideoCalls: 'Only Selected friends',
        
        // Posts settings - default values
        postsView: 'Everyone',
        postsComments: 'Everyone',
        postsRepost: 'Everyone',
        postsShare: 'Everyone',
        
        // Stories settings - default values
        storiesView: 'Everyone',
        storiesReply: 'Everyone',
        storiesRepost: 'Everyone',
        storiesShare: 'Everyone',
        
        // Reels settings - default values
        reelsView: 'Everyone',
        reelsComments: 'Everyone',
        reelsRepost: 'Everyone'
      })
    }
  }, [privacyData])

  const handleSettingPress = (settingId: string) => {
    const setting = privacySections
      .flatMap(section => section.settings)
      .find(s => s.id === settingId)
    
    if (setting) {
      navigation.navigate('privacySettingDetail', {
        settingId: settingId,
        settingTitle: setting.title,
        currentValue: setting.subtitle,
        onValueChange: (newValue: string) => {
          // Map setting ID to API field name and convert UI value to boolean
          const apiFieldMap: Record<string, { field: string; convertToBoolean: boolean }> = {
            'profile_visibility': { field: 'private_profile', convertToBoolean: true },
            'onlineStatus': { field: 'show_online', convertToBoolean: true },
            'lastSeen': { field: 'show_no_one_sees_when_you_were_last_online', convertToBoolean: true },
            'starsVisibility': { field: 'show_my_stars', convertToBoolean: true },
            'balanceVisibility': { field: 'show_balance', convertToBoolean: true },
            'lastMonthProfit': { field: 'show_last_mounth_profit', convertToBoolean: true },
            'totalEarnings': { field: 'show_total_earned', convertToBoolean: true },
            // For now, we'll handle these as placeholders since they don't have direct API endpoints
            'followersVisibility': { field: 'followers_visibility', convertToBoolean: false },
            'selectedFriends': { field: 'selected_friends', convertToBoolean: false },
            'donations': { field: 'donations', convertToBoolean: false },
            'paidMessages': { field: 'paid_messages', convertToBoolean: false },
            'freeMessages': { field: 'free_messages', convertToBoolean: false },
            'paidAudioCalls': { field: 'paid_audio_calls', convertToBoolean: false },
            'freeAudioCalls': { field: 'free_audio_calls', convertToBoolean: false },
            'paidVideoCalls': { field: 'paid_video_calls', convertToBoolean: false },
            'freeVideoCalls': { field: 'free_video_calls', convertToBoolean: false },
            'postsView': { field: 'posts_view', convertToBoolean: false },
            'postsComments': { field: 'posts_comments', convertToBoolean: false },
            'postsRepost': { field: 'posts_repost', convertToBoolean: false },
            'postsShare': { field: 'posts_share', convertToBoolean: false },
            'storiesView': { field: 'stories_view', convertToBoolean: false },
            'storiesReply': { field: 'stories_reply', convertToBoolean: false },
            'storiesRepost': { field: 'stories_repost', convertToBoolean: false },
            'storiesShare': { field: 'stories_share', convertToBoolean: false },
            'reelsView': { field: 'reels_view', convertToBoolean: false },
            'reelsComments': { field: 'reels_comments', convertToBoolean: false },
            'reelsRepost': { field: 'reels_repost', convertToBoolean: false }
          }

          const apiFieldConfig = apiFieldMap[settingId]
          if (apiFieldConfig) {
            let apiValue: any = newValue
            
            // Convert UI value to boolean for boolean fields
            if (apiFieldConfig.convertToBoolean) {
              // For boolean fields, only 'Everyone' is false, everything else is true
              apiValue = newValue === 'Everyone' ? false : true
            } else {
              // For string fields, use the mapping function
              apiValue = mapUIToAPIValue(newValue)
            }
            
            updateSetting(apiFieldConfig.field as any, apiValue)
          }
        }
      })
    }
  }

  const handleAskToEdit = () => {
    // Implement ask to edit functionality
    console.log('Ask to edit pressed')
  }

  // Render section header
  const renderSectionHeader = (title: string) => (
    <View className='bg-blue-18 px-4 py-2'>
      <TextPrimary className='text-[13px] font-inter font-normal text-gray-22 uppercase tracking-wide'>
        {title}
      </TextPrimary>
    </View>
  )

  // Render setting item with proper border styling
  const renderSettingItem = (item: { setting: PrivacySetting; isFirst: boolean; isLast: boolean }) => {
    const { setting, isFirst, isLast } = item
    
    return (
      <TouchableOpacity
        className={`flex-row items-center justify-between bg-dark-blue-3 py-4 px-4 mx-4 ${
          isFirst && isLast 
            ? 'rounded-xl' // Single item in section
            : isFirst 
            ? 'rounded-t-xl' // First item
            : isLast 
            ? 'rounded-b-xl' // Last item
            : '' // Middle item
        }`}
        onPress={setting.onPress}
        activeOpacity={0.7}
      >
        <View className='flex-1'>
          <TextPrimary className='text-[16px] font-int-regular font-normal text-white mb-1'>
            {setting.title}
          </TextPrimary>
          <TextPrimary className='text-[13px] font-inter font-normal text-[#FFFFFF99]'>
            {setting.subtitle}
          </TextPrimary>
        </View>
        <ArrowRightIcon width={20} height={20} color='#717171' />
      </TouchableOpacity>
    )
  }

  // Main render item function
  const renderItem = ({ item }: { item: FlatListItem }) => {
    if (item.type === 'section') {
      return renderSectionHeader(item.title)
    } else {
      return renderSettingItem(item)
    }
  }

  // Custom separator component that shows between sections only
  const renderSeparator = ({ leadingItem, trailingItem }: { leadingItem?: FlatListItem; trailingItem?: FlatListItem }) => { 
    // Show separator if we're at the end of a section (last setting) and there's no trailing item
    // This ensures the last section also gets a separator
    if (leadingItem?.type === 'setting' &&  !leadingItem?.isLast) {
      return <View className='h-[1px] bg-[#3a3c4a] mx-4' />
    }
    
  return null;
  }

  const privacySections: PrivacySection[] = [
    {
      title: 'PROFILE',
      settings: [
        {
          id: 'profile_visibility',
          title: 'Who can view my profile',
          subtitle: privacySettings.profileView,
          onPress: () => handleSettingPress('profile_visibility')
        },
        {
          id: 'onlineStatus',
          title: 'Who can see if I am online',
          subtitle: privacySettings.onlineStatus,
          onPress: () => handleSettingPress('onlineStatus')
        },
        {
          id: 'lastSeen',
          title: 'Who can see when I was online',
          subtitle: privacySettings.lastSeen,
          onPress: () => handleSettingPress('lastSeen')
        },
        {
          id: 'starsVisibility',
          title: 'Who can see my stars',
          subtitle: privacySettings.starsVisibility,
          onPress: () => handleSettingPress('starsVisibility')
        },
        {
          id: 'followersVisibility',
          title: 'Who can view my followers',
          subtitle: privacySettings.followersVisibility,
          onPress: () => handleSettingPress('followersVisibility')
        },
        {
          id: 'selectedFriends',
          title: 'Selected friends',
          subtitle: `${privacySettings.selectedFriends} people`,
          onPress: () => handleSettingPress('selectedFriends')
        }
      ]
    },
    {
      title: 'ALEMX EARNINGS',
      settings: [
        {
          id: 'balanceVisibility',
          title: 'Who can view my balance',
          subtitle: privacySettings.balanceVisibility,
          onPress: () => handleSettingPress('balanceVisibility')
        },
        {
          id: 'lastMonthProfit',
          title: 'Who can view my last month profit',
          subtitle: privacySettings.lastMonthProfit,
          onPress: () => handleSettingPress('lastMonthProfit')
        },
        {
          id: 'totalEarnings',
          title: 'Who can view my total earnings',
          subtitle: privacySettings.totalEarnings,
          onPress: () => handleSettingPress('totalEarnings')
        },
        {
          id: 'donations',
          title: 'Who can donate me',
          subtitle: privacySettings.donations,
          onPress: () => handleSettingPress('donations')
        }
      ]
    },
    {
      title: 'COMMUNICATION',
      settings: [
        {
          id: 'paidMessages',
          title: 'Who can send me paid messages',
          subtitle: privacySettings.paidMessages,
          onPress: () => handleSettingPress('paidMessages')
        },
        {
          id: 'freeMessages',
          title: 'Who can message me for free',
          subtitle: privacySettings.freeMessages,
          onPress: () => handleSettingPress('freeMessages')
        },
        {
          id: 'paidAudioCalls',
          title: 'Who can make paid audio calls',
          subtitle: privacySettings.paidAudioCalls,
          onPress: () => handleSettingPress('paidAudioCalls')
        },
        {
          id: 'freeAudioCalls',
          title: 'Who can make free audio calls',
          subtitle: privacySettings.freeAudioCalls,
          onPress: () => handleSettingPress('freeAudioCalls')
        },
        {
          id: 'paidVideoCalls',
          title: 'Who can make paid video calls',
          subtitle: privacySettings.paidVideoCalls,
          onPress: () => handleSettingPress('paidVideoCalls')
        },
        {
          id: 'freeVideoCalls',
          title: 'Who can make free video calls',
          subtitle: privacySettings.freeVideoCalls,
          onPress: () => handleSettingPress('freeVideoCalls')
        }
      ]
    },
    {
      title: 'POSTS',
      settings: [
        {
          id: 'postsView',
          title: 'Who can view my posts',
          subtitle: privacySettings.postsView,
          onPress: () => handleSettingPress('postsView')
        },
        {
          id: 'postsComments',
          title: 'Who can comment on my posts',
          subtitle: privacySettings.postsComments,
          onPress: () => handleSettingPress('postsComments')
        },
        {
          id: 'postsRepost',
          title: 'Who can repost my posts',
          subtitle: privacySettings.postsRepost,
          onPress: () => handleSettingPress('postsRepost')
        },
        {
          id: 'postsShare',
          title: 'Who can share my posts',
          subtitle: privacySettings.postsShare,
          onPress: () => handleSettingPress('postsShare')
        }
      ]
    },
    {
      title: 'STORIES',
      settings: [
        {
          id: 'storiesView',
          title: 'Who can view my stories',
          subtitle: privacySettings.storiesView,
          onPress: () => handleSettingPress('storiesView')
        },
        {
          id: 'storiesReply',
          title: 'Who can reply to my stories',
          subtitle: privacySettings.storiesReply,
          onPress: () => handleSettingPress('storiesReply')
        },
        {
          id: 'storiesRepost',
          title: 'Who can repost my stories',
          subtitle: privacySettings.storiesRepost,
          onPress: () => handleSettingPress('storiesRepost')
        },
        {
          id: 'storiesShare',
          title: 'Who can share my stories',
          subtitle: privacySettings.storiesShare,
          onPress: () => handleSettingPress('storiesShare')
        }
      ]
    },
    {
      title: 'REELS',
      settings: [
        {
          id: 'reelsView',
          title: 'Who can view my reels',
          subtitle: privacySettings.reelsView,
          onPress: () => handleSettingPress('reelsView')
        },
        {
          id: 'reelsComments',
          title: 'Who can comment on my reels',
          subtitle: privacySettings.reelsComments,
          onPress: () => handleSettingPress('reelsComments')
        },
        {
          id: 'reelsRepost',
          title: 'Who can repost my reels',
          subtitle: privacySettings.reelsRepost,
          onPress: () => handleSettingPress('reelsRepost')
        }
      ]
    }
  ]

  // Create FlatList data
  const createFlatListData = (): FlatListItem[] => {
    const data: FlatListItem[] = []
    
    privacySections.forEach((section, sectionIndex) => {
      // Add section header
      data.push({ type: 'section', title: section.title })
      
      // Add settings for this section
      section.settings.forEach((setting, settingIndex) => {
        data.push({
          type: 'setting',
          setting,
          isFirst: settingIndex === 0,
          isLast: settingIndex === section.settings.length - 1,
          sectionIndex
        })
      })
    })
    
    return data
  }

  const flatListData = createFlatListData()

  // Show loading state
  if (isLoading) {
    return (
      <SafeAreaView className='flex-1' edges={['bottom', 'left', 'right']}>
        <ScreenHeader 
          title="Privacy" 
          textStyles='text-xl font-int-bold ml-28'
        />
        <View className='flex-1 justify-center items-center'>
          <ActivityIndicator size="large" color="#FF6B35" />
          <Text className='font-inter text-base font-normal text-gray-300 mt-4'>
            Loading privacy settings...
          </Text>
        </View>
      </SafeAreaView>
    )
  }

  // Show error state
  if (error) {
    return (
      <SafeAreaView className='flex-1' edges={['bottom', 'left', 'right']}>
        <ScreenHeader 
          title="Privacy" 
          textStyles='text-xl font-int-bold ml-28'
        />
        <View className='flex-1 justify-center items-center px-6'>
          <Text className='font-inter text-lg font-semibold text-red-400 text-center mb-2'>
            Failed to load privacy settings
          </Text>
          <Text className='font-inter text-sm font-normal text-gray-300 text-center'>
            Please check your internet connection and try again.
          </Text>
        </View>
      </SafeAreaView>
    )
  }

  return (
    <SafeAreaView className='flex-1' edges={['bottom', 'left', 'right']}>
      {isUpdating && <LoadingModal />}
      <ScreenHeader 
        title="Privacy" 
        textStyles='text-xl font-int-bold ml-28'
      />
      <FlatList
        data={flatListData}
        renderItem={renderItem}
        keyExtractor={(item, index) => 
          item.type === 'section' ? `section-${item.title}` : `setting-${item.setting.id}`
        }
        showsVerticalScrollIndicator={true}
        contentContainerStyle={{ paddingBottom: 20 }}
        ItemSeparatorComponent={renderSeparator}
      />
    </SafeAreaView>
  )
}

export default MyPrivacySettings