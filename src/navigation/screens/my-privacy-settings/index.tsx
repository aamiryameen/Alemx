import React, { useState } from 'react'
import { View, Text, ScrollView, TouchableOpacity } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { useNavigation } from '@react-navigation/native'
import type { MyProfileStackScreenProps } from 'types/navigation'

import ScreenHeader from 'components/screen-header'
import TextPrimary from 'components/typography/text-primary'
import IconButton from 'components/icon-button'
import ArrowRightIcon from 'assets/svgs/arrow-right.svg'
import MoreIcon from 'assets/svgs/more.svg'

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

const MyPrivacySettings = () => {
  const navigation = useNavigation<MyProfileStackScreenProps<'myPrivacySettings'>['navigation']>()
  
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

  const handleSettingPress = (settingId: string) => {
    const setting = privacySections
      .flatMap(section => section.settings)
      .find(s => s.id === settingId)
    
    if (setting) {
      navigation.navigate('PrivacySettingDetail', {
        settingId: settingId,
        settingTitle: setting.title,
        currentValue: setting.subtitle
      })
    }
  }

  const handleAskToEdit = () => {
    // Implement ask to edit functionality
    console.log('Ask to edit pressed')
  }

  const privacySections: PrivacySection[] = [
    {
      title: 'PROFILE',
      settings: [
        {
          id: 'profileView',
          title: 'Who can view my profile',
          subtitle: privacySettings.profileView,
          onPress: () => handleSettingPress('profileView')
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

  return (
    <SafeAreaView className='flex-1 bg-[#182430]' edges={['bottom', 'left', 'right']}>
      <ScreenHeader 
        title="Privacy" 
        rightElement={
          <IconButton>
            <MoreIcon color='white' />
          </IconButton>
        }
      />
      
      <ScrollView className='flex-1' showsVerticalScrollIndicator={true}>
        <View className='px-4 py-2'>
          {privacySections.map((section, sectionIndex) => (
            <View key={sectionIndex} className='mb-6'>
              <TextPrimary className='text-[13px] font-inter font-normal text-gray-22 mb-3 uppercase tracking-wide'>
                {section.title}
              </TextPrimary>
              
              {section.settings.map((setting, settingIndex) => (
                <TouchableOpacity
                  key={setting.id}
                  className={`flex-row items-center justify-between py-4 px-4 bg-[#1E2A36] rounded-xl mb-2 ${
                    settingIndex === section.settings.length - 1 ? 'mb-0' : ''
                  }`}
                  onPress={setting.onPress}
                  activeOpacity={0.7}
                >
                  <View className='flex-1'>
                    <TextPrimary className='text-[15px] font-inter font-normal text-white mb-1'>
                      {setting.title}
                    </TextPrimary>
                    <TextPrimary className='text-[13px] font-inter font-normal text-gray-22'>
                      {setting.subtitle}
                    </TextPrimary>
                  </View>
                  <ArrowRightIcon width={20} height={20} color='#717171' />
                </TouchableOpacity>
              ))}
            </View>
          ))}
        </View>
      </ScrollView>

      {/* Bottom Navigation */}
      <View className='px-4 py-4 bg-[#182430] border-t border-gray-2'>
        <View className='flex-row items-center justify-between'>
          <View className='flex-row items-center space-x-4'>
            <IconButton>
              <View className='w-6 h-6 rounded-full bg-gray-2 items-center justify-center'>
                <TextPrimary className='text-white text-xs'>💬</TextPrimary>
              </View>
            </IconButton>
          </View>
          
          <TouchableOpacity
            className='bg-blue-500 px-6 py-3 rounded-full'
            onPress={handleAskToEdit}
            activeOpacity={0.8}
          >
            <TextPrimary className='text-white font-inter font-medium text-[15px]'>
              Ask to edit
            </TextPrimary>
          </TouchableOpacity>
          
          <View className='flex-row items-center space-x-3'>
            <IconButton>
              <View className='w-6 h-6 rounded-full bg-gray-2 items-center justify-center'>
                <TextPrimary className='text-white text-xs'>✏️</TextPrimary>
              </View>
            </IconButton>
            <IconButton>
              <View className='w-6 h-6 rounded-full bg-gray-2 items-center justify-center'>
                <TextPrimary className='text-white text-xs'>📏</TextPrimary>
              </View>
            </IconButton>
            <IconButton>
              <View className='w-6 h-6 rounded-full bg-gray-2 items-center justify-center'>
                <TextPrimary className='text-white text-xs'>📐</TextPrimary>
              </View>
            </IconButton>
          </View>
        </View>
      </View>
    </SafeAreaView>
  )
}

export default MyPrivacySettings