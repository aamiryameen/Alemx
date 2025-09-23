import React, { useState } from 'react'
import { View, FlatList, TouchableOpacity, TextInput, Alert } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native'
import type { MyProfileStackScreenProps, MyProfileStackParamList } from 'types/navigation'

import ScreenHeader from 'components/screen-header'
import TextPrimary from 'components/typography/text-primary'
import SearchIcon from 'assets/svgs/search.svg'
import useSearchUsers from 'services/user/use-search-users'
import type { SearchedUserType } from 'types/services/user'

interface AddPeopleRouteParams {
  settingId: string
  settingTitle: string
  onUsersSelected: (userIds: string[]) => void
}

type AddPeopleRouteProp = RouteProp<
  MyProfileStackParamList,
  'addPeople'
>

const AddPeople = () => {
  const navigation = useNavigation<MyProfileStackScreenProps<'addPeople'>['navigation']>()
  const route = useRoute<AddPeopleRouteProp>()
  const { settingId, settingTitle, onUsersSelected } = route.params

  const [searchTerm, setSearchTerm] = useState('')
  const [selectedUsers, setSelectedUsers] = useState<string[]>([])

  // Use React Query with axios client
  const { 
    data: searchData, 
    isLoading, 
    error, 
    fetchNextPage, 
    hasNextPage, 
    isFetchingNextPage 
  } = useSearchUsers(searchTerm)
  
  // Extract users from infinite query data structure
  const users = searchData?.pages?.flatMap(page => page.data?.users || []) || []
  
  // Debug logging
  console.log('AddPeople - searchTerm:', searchTerm)
  console.log('AddPeople - searchData:', searchData)
  console.log('AddPeople - users:', users)
  console.log('AddPeople - isLoading:', isLoading)
  console.log('AddPeople - error:', error)
  console.log('AddPeople - hasNextPage:', hasNextPage)

  const handleUserSelect = (userId: string) => {
    setSelectedUsers(prev => {
      if (prev.includes(userId)) {
        return prev.filter(id => id !== userId)
      } else {
        return [...prev, userId]
      }
    })
  }

  const handleAddUsers = () => {
    if (selectedUsers.length === 0) {
      Alert.alert('No Selection', 'Please select at least one user to add.')
      return
    }
    
    onUsersSelected(selectedUsers)
    navigation.goBack()
  }

  const handleLoadMore = () => {
    if (hasNextPage && !isFetchingNextPage) {
      fetchNextPage()
    }
  }

  const renderRadioButton = (isSelected: boolean) => (
    <View className={`w-5 h-5 rounded-full border-2 ${
      isSelected ? 'border-red bg-red-500' : 'border-gray-400'
    }`}>
      {isSelected && (
        <View className='w-2 h-2 rounded-full bg-red m-auto' />
      )}
    </View>
  )

  const renderUserItem = (user: SearchedUserType) => {
    const isSelected = selectedUsers.includes(user.id)
    
    return (
      <TouchableOpacity
        key={user.id}
        className='flex-row items-center justify-between py-4 px-4 mx-4 rounded-xl mb-2'
        onPress={() => handleUserSelect(user.id)}
        activeOpacity={0.7}
      >
        <View className='flex-row items-center flex-1'>
          <View className='w-10 h-10 bg-gray-500 rounded-full mr-3 items-center justify-center'>
            <TextPrimary className='text-white text-sm font-int-regular'>
              {user.nickname?.charAt(0).toUpperCase() || 'U'}
            </TextPrimary>
          </View>
          <View className='flex-1'>
            <TextPrimary className='text-[16px] font-int-regular text-white mb-1'>
              {user.nickname || 'Unknown User'}
            </TextPrimary>
            {user.username && (
              <TextPrimary className='text-[13px] font-inter font-normal text-[#FFFFFF99]'>
                @{user.username}
              </TextPrimary>
            )}
          </View>
        </View>
        {renderRadioButton(isSelected)}
      </TouchableOpacity>
    )
  }

  return (
    <SafeAreaView className='flex-1' edges={['bottom', 'left', 'right']}>
      <ScreenHeader 
        title="Add people"
        textStyles='text-xl font-title-medium ml-20'
        backIcon={true}
        customHandle={() => navigation.goBack()}
      />
      
      {/* Search Bar */}
      <View className='px-4 py-4'>
        <View className='flex-row items-center bg-dark-blue-3 rounded-3xl px-4'>
          <SearchIcon width={20} height={20} color="#FFFFFF" />
          <TextInput
            className='flex-1 ml-3 text-white text-[16px] font-int-regular'
            placeholder="Search"
            placeholderTextColor="#FFFFFF99"
            value={searchTerm}
            onChangeText={setSearchTerm}
            autoCapitalize="none"
            autoCorrect={false}
          />
        </View>
      </View>

      <FlatList
        data={users}
        renderItem={({ item }) => renderUserItem(item)}
        keyExtractor={(item) => item.id}
        className='flex-1'
        showsVerticalScrollIndicator={false}
        onEndReached={handleLoadMore}
        onEndReachedThreshold={0.5}
        ListEmptyComponent={() => {
          if (isLoading) {
            return (
              <View className='px-4 py-8'>
                <TextPrimary className='text-center text-[#FFFFFF99] text-[16px] font-int-regular'>
                  Loading users...
                </TextPrimary>
              </View>
            )
          }

          if (error) {
            return (
              <View className='px-4 py-8'>
                <TextPrimary className='text-center text-red-500 text-[16px] font-int-regular'>
                  Error loading users. Please try again.
                </TextPrimary>
              </View>
            )
          }

          if (searchTerm.trim() && users.length === 0) {
            return (
              <View className='px-4 py-8'>
                <TextPrimary className='text-center text-[#FFFFFF99] text-[16px] font-int-regular'>
                  No users found for "{searchTerm}"
                </TextPrimary>
              </View>
            )
          }

          if (!searchTerm.trim() && users.length === 0) {
            return (
              <View className='px-4 py-8'>
                <TextPrimary className='text-center text-[#FFFFFF99] text-[16px] font-int-regular'>
                  Loading all users...
                </TextPrimary>
              </View>
            )
          }

          return null
        }}
        ListFooterComponent={() => {
          if (isFetchingNextPage) {
            return (
              <View className='px-4 py-4'>
                <TextPrimary className='text-center text-[#FFFFFF99] text-[14px] font-int-regular'>
                  Loading more users...
                </TextPrimary>
              </View>
            )
          }
          return null
        }}
        contentContainerStyle={{ paddingVertical: 8 }}
      />
      
      {/* Add Button */}
      {selectedUsers.length > 0 && (
        <View className='px-4 pb-4'>
          <TouchableOpacity
            className='bg-white py-4 rounded-xl'
            onPress={handleAddUsers}
            activeOpacity={0.8}
          >
            <View className='flex-row items-center justify-center gap-1'>
            <TextPrimary className='text-center text-dark-blue-3 text-[16px] font-int-regular'>
              Add 
            </TextPrimary>
            <View className='flex-row items-center justify-center w-6 h-6 rounded-full bg-dark-blue-3'>
            <TextPrimary>
            {selectedUsers.length}
            </TextPrimary>
            </View>
            </View>
          </TouchableOpacity>
        </View>
      )}
    </SafeAreaView>
  )
}

export default AddPeople
