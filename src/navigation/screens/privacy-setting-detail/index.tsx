import React, { useState } from 'react'
import { View, ScrollView, TouchableOpacity } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import type { MyProfileStackScreenProps } from 'types/navigation'

import ScreenHeader from 'components/screen-header'
import TextPrimary from 'components/typography/text-primary'
import IconButton from 'components/icon-button'

import CheckIcon from 'assets/svgs/check.svg'

interface PrivacyOption {
  id: string
  title: string
  description?: string
}

const PrivacySettingDetail = ({ 
  navigation, 
  route 
}: MyProfileStackScreenProps<'PrivacySettingDetail'>) => {
  const { settingId, settingTitle, currentValue } = route.params
  
  const [selectedOption, setSelectedOption] = useState(currentValue)

  const privacyOptions: PrivacyOption[] = [
    {
      id: 'everyone',
      title: 'Everyone',
      description: 'All users can see this information'
    },
    {
      id: 'friends',
      title: 'Friends only',
      description: 'Only your friends can see this information'
    },
    {
      id: 'selected',
      title: 'Selected friends',
      description: 'Only selected friends can see this information'
    },
    {
      id: 'nobody',
      title: 'Nobody',
      description: 'No one can see this information'
    }
  ]

  const handleOptionSelect = (optionId: string) => {
    setSelectedOption(optionId)
  }

  const handleSave = () => {
    // Save the selected option
    console.log('Saving privacy setting:', settingId, selectedOption)
    // You can implement API call here to save the setting
    navigation.goBack()
  }

  return (
    <SafeAreaView className='flex-1 bg-[#182430]' edges={['bottom', 'left', 'right']}>
      <ScreenHeader title={settingTitle} />
      
      <ScrollView className='flex-1' showsVerticalScrollIndicator={true}>
        <View className='px-4 py-4'>
          <TextPrimary className='text-[15px] font-inter font-normal text-white mb-6'>
            Choose who can see this information
          </TextPrimary>
          
          {privacyOptions.map((option, index) => (
            <TouchableOpacity
              key={option.id}
              className={`flex-row items-center justify-between py-4 px-4 bg-[#1E2A36] rounded-xl mb-2 ${
                index === privacyOptions.length - 1 ? 'mb-0' : ''
              }`}
              onPress={() => handleOptionSelect(option.id)}
              activeOpacity={0.7}
            >
              <View className='flex-1'>
                <TextPrimary className='text-[15px] font-inter font-normal text-white mb-1'>
                  {option.title}
                </TextPrimary>
                {option.description && (
                  <TextPrimary className='text-[13px] font-inter font-normal text-gray-22'>
                    {option.description}
                  </TextPrimary>
                )}
              </View>
              
              {selectedOption === option.id && (
                <CheckIcon width={20} height={20} color='#4CAF50' />
              )}
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>

      {/* Save Button */}
      <View className='px-4 py-4 bg-[#182430] border-t border-gray-2'>
        <TouchableOpacity
          className='bg-blue-500 py-4 rounded-xl'
          onPress={handleSave}
          activeOpacity={0.8}
        >
          <TextPrimary className='text-white font-inter font-medium text-[16px] text-center'>
            Save Changes
          </TextPrimary>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  )
}

export default PrivacySettingDetail
