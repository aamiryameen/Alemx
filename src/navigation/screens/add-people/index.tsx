import React, { useCallback, useEffect, useState, useMemo } from 'react'
import { View, FlatList, TouchableOpacity, TextInput, Alert } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { useNavigation, useRoute, RouteProp, useFocusEffect } from '@react-navigation/native'
import type { MyProfileStackScreenProps, MyProfileStackParamList } from 'types/navigation'

import ScreenHeader from 'components/screen-header'
import TextPrimary from 'components/typography/text-primary'
import SearchIcon from 'assets/svgs/search.svg'
import useSearchUsers from 'services/user/use-search-users'
import type { SearchedUserType } from 'types/services/user'
import XIcon from 'assets/svgs/close.svg'
import { useBlockUsers } from 'services/privacy/user-privacy-setting-block-user'
import { usePrivacySettings } from 'services/privacy/use-privacy-settings'
import { mapSettingIdToPrivacySection } from 'services/privacy/privacy-setting-block-user'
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
  const navigation = useNavigation<MyProfileStackScreenProps<'addPeople'>['navigation']>();
  const { data: privacyData, refetch: refetchPrivacyData } = usePrivacySettings();
  const route = useRoute<AddPeopleRouteProp>()
    // Refetch data when screen comes into focus
    useFocusEffect(
      useCallback(() => {
        refetchPrivacyData();
      }, [refetchPrivacyData])
    );

  const { settingId, onUsersSelected } = route.params;

  const [searchTerm, setSearchTerm] = useState('')
  const [selectedUsers, setSelectedUsers] = useState<string[]>([]);
  const [initialSelectedUsers, setInitialSelectedUsers] = useState<string[]>([]);

  useEffect(() => {
    if (!privacyData?.data?.blocked_users) return;
    const blockedUsersKey = mapSettingIdToPrivacySection(settingId) as keyof typeof privacyData.data.blocked_users;
    const blockedUsersIds = privacyData.data.blocked_users[blockedUsersKey] as string[] | undefined;
    if (Array.isArray(blockedUsersIds) && blockedUsersIds.length > 0) {
      setSelectedUsers(blockedUsersIds)
      setInitialSelectedUsers(blockedUsersIds)
    }
  }, [privacyData?.data.blocked_users, settingId]);


  // Use React Query with axios client
  const { 
    data: searchData, 
    isLoading, 
    error, 
    fetchNextPage, 
    hasNextPage, 
    isFetchingNextPage 
  } = useSearchUsers(searchTerm)
  
  // Block users mutation
  const blockUsersMutation = useBlockUsers()
  
  // Extract users from infinite query data structure
  const users = searchData?.pages?.flatMap(page => page.data?.users || []) || []
  
  // Check if there are changes from initial state
  const hasChanges = useMemo(() => {
    if (selectedUsers.length !== initialSelectedUsers.length) return true;
    return !selectedUsers.every(userId => initialSelectedUsers.includes(userId));
  }, [selectedUsers, initialSelectedUsers])

  const handleUserSelect = (userId: string) => {
    setSelectedUsers(prev => {
      if (prev.includes(userId)) {
        return prev.filter(id => id !== userId)
      } else {
        return [...prev, userId]
      }
    })
  }
  const handleClear = () => {
    setSearchTerm('')
  }

  const handleCancel = () => {
    // You can add navigation logic here to go back or close the search screen
    setSearchTerm('')
  }
  const handleAddUsers = async () => {
    if (selectedUsers.length === 0) {
      Alert.alert('No Selection', 'Please select at least one user to add.')
      return
    }
    
    try {
      // Block all selected users using the new API
      await blockUsersMutation.mutateAsync({
        userIds: selectedUsers,
        privacySection: settingId
      })
      
      refetchPrivacyData();
      // Call the callback with selected user IDs
      onUsersSelected(selectedUsers)
      
      // Show success message
      Alert.alert('Success', `${selectedUsers.length} user(s) blocked successfully.`)
      
      // Navigate back
      navigation.goBack()
    } catch (error) {
      console.error('Error blocking users:', error)
      Alert.alert('Error', 'Failed to block users. Please try again.')
    }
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
    const isInitialSelected = initialSelectedUsers.includes(user.id)
    
    return (
      <TouchableOpacity
        key={user.id}
        disabled={isInitialSelected}
        style={{ opacity: isInitialSelected ? 0.5 : 1 }}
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
       <View className='flex-row items-center px-4'>
       <View className={`flex-1 flex-row items-center bg-zinc-700 rounded-3xl px-3 ${
          searchTerm.length > 0 ? 'border-2 border-blue-15' : 'border-0'
        }`}>
           <SearchIcon width={20} height={20} color="#999999" />
           <TextInput
             className='flex-1 ml-3 text-white text-[16px] font-int-regular'
             placeholder="Search"
             placeholderTextColor="#999999"
             value={searchTerm}
             onChangeText={setSearchTerm}
             autoCapitalize="none"
             autoCorrect={false}
           />
           {searchTerm.length > 0 && (
             <TouchableOpacity onPress={handleClear} className='p-1'>
               <XIcon width={16} height={16} color="#FFFFFF" />
             </TouchableOpacity>
           )}
         </View>
         {searchTerm.length > 0 && (
      <TouchableOpacity onPress={handleCancel} className='ml-2'>
      <TextPrimary className='text-white text-[16px] font-int-regular'>
        Cancel
      </TextPrimary>
      </TouchableOpacity>
         )}
        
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
        contentContainerStyle={{ paddingVertical: 8 }}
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
          
          // Show search results counter when searching and results found
          if (searchTerm.trim() && users.length > 0) {
            return (
              <View className='px-4 py-2'>
                <TextPrimary className='text-center text-[#FFFFFF99] text-[14px] font-int-regular'>
                  {users.length} {users.length === 1 ? 'friend' : 'friends'} found
                </TextPrimary>
              </View>
            )
          }
          
          return null
        }}
      />
      {/* Add Button */}
      {selectedUsers.length > 0 && (
        <View className='px-4 pb-4'>
           <TouchableOpacity
             className={`py-4 rounded-xl ${blockUsersMutation.isPending || !hasChanges ? 'bg-gray-400' : 'bg-white'}`}
             onPress={handleAddUsers}
             activeOpacity={0.8}
             disabled={blockUsersMutation.isPending || !hasChanges}
           >
             <View className='flex-row items-center justify-center gap-2'>
               <TextPrimary className={`text-[16px] font-int-regular ${blockUsersMutation.isPending || !hasChanges ? 'text-gray-600' : 'text-dark-blue-3'}`}>
                 {blockUsersMutation.isPending ? 'Blocking...' : 'Add'}
               </TextPrimary>
               {!blockUsersMutation.isPending && (
                 <View className='w-6 h-6 rounded-full bg-dark-blue-3 items-center justify-center'>
                   <TextPrimary className='text-white text-[14px] font-int-regular'>
                     {selectedUsers.length}
                   </TextPrimary>
                 </View>
               )}
             </View>
           </TouchableOpacity>
        </View>
      )}
    </SafeAreaView>
  )
}

export default AddPeople
