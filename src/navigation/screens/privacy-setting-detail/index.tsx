import React, { useState } from 'react'
import { View, ScrollView, TouchableOpacity, Alert } from 'react-native'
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

type PrivacyOption = 'Everyone' | 'Only followers' | 'Only selected friends' | 'None'

interface PrivacySettingDetailRouteParams {
  settingId: string
  settingTitle: string
  currentValue: string
}

type PrivacySettingDetailRouteProp = RouteProp<
  MyProfileStackParamList,
  'privacySettingDetail'
>

const PrivacySettingDetail = () => {
  const navigation = useNavigation<MyProfileStackScreenProps<'privacySettingDetail'>['navigation']>()
  const route = useRoute<PrivacySettingDetailRouteProp>()
  const { settingId, settingTitle, currentValue } = route.params

  const [selectedOption, setSelectedOption] = useState<PrivacyOption>(currentValue as PrivacyOption)
  const [blockedUsers, setBlockedUsers] = useState<string[]>([])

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
    
   
  ]

  const handleOptionSelect = (option: PrivacyOption) => {
    setSelectedOption(option)
  }

  const handleSave = () => {
    // Here you would typically save the setting to your backend/state management
    console.log(`Saving ${settingId}: ${selectedOption}`)
    
    // Navigate back with the new value
    navigation.goBack()
  }

  const handleAddPeople = () => {
    navigation.navigate('addPeople', {
      settingId,
      settingTitle,
      onUsersSelected: (userIds: string[]) => {
        // Handle the selected users - you can save them to state or backend
        console.log('Selected users:', userIds)
        setBlockedUsers(prev => [...prev, ...userIds])
      }
    })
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
            {blockedUsers.length > 0 && (
              <View className='mt-2'>
                {blockedUsers.map((userId, index) => (
                  <View
                    key={index}
                    className='flex-row items-center justify-between py-3 px-4 bg-dark-blue-3 mx-4 rounded-xl mb-2'
                  >
                    <View className='flex-row items-center'>
                      <View className='w-8 h-8 bg-gray-500 rounded-full mr-3' />
                      <TextPrimary className='text-[16px] font-int-regular text-white'>
                        User {userId}
                      </TextPrimary>
                    </View>
                    <TouchableOpacity
                      onPress={() => setBlockedUsers(prev => prev.filter((_, i) => i !== index))}
                    >
                      <TextPrimary className='text-red-500 text-[14px] font-int-regular'>
                        Remove
                      </TextPrimary>
                    </TouchableOpacity>
                  </View>
                ))}
              </View>
            )}
          </View>
        </View>
      </ScrollView>
      
      {/* Save Button */}
      <View className='px-4 pb-4'>
        <TouchableOpacity
          className='bg-red-500 py-4 rounded-xl'
          onPress={handleSave}
          activeOpacity={0.8}
        >
          <TextPrimary className='text-center text-white text-[16px] font-int-regular'>
            Save
          </TextPrimary>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  )
}

export default PrivacySettingDetail
