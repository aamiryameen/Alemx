import React, { useEffect, useRef, useState } from 'react';
import { Text, Animated, ScrollView, TouchableOpacity } from 'react-native';
import TextSecondary from 'components/typography/text-secondary';
import UserAvatar from 'components/avatar/user';
import useCommentsUsers from 'services/posts/get-comments-users';
import LoadingModal from 'components/modals/loading';

interface DropdownUsersProps {
  st: string;
  valueSearch: string;
  onSelectUser: (value: string) => void;
}

const DropdownTagUsers = ({
  st,
  valueSearch,
  onSelectUser
}: DropdownUsersProps) => {
  const translateY = useRef(new Animated.Value(224)).current;
  const opacity = useRef(new Animated.Value(0)).current;
  const [isOpenDropdown, setIsOpenDropdown] = useState(false);
  const [searchTerm, setSearchTerm] = useState<string>('');

  const { data, refetch, isLoading } = useCommentsUsers(searchTerm);

  const toggleAnimation = () => {
    Animated.parallel([
      Animated.timing(translateY, {
        toValue: !isOpenDropdown ? 224 : 0,
        duration: 200,
        useNativeDriver: true
      }),
      Animated.timing(opacity, {
        toValue: !isOpenDropdown ? 0 : 1,
        duration: 200,
        useNativeDriver: true
      })
    ]).start();
  };

  useEffect(() => {
    toggleAnimation();
  }, [isOpenDropdown]);

  useEffect(() => {
    const match = valueSearch.match(/@(\w+)$/);
    if (match) {
      const extractedTerm = match[1]?.toLowerCase();

      if (extractedTerm) {
        setSearchTerm(extractedTerm);
        refetch();
        setIsOpenDropdown(true);
      } else {
        setIsOpenDropdown(false);
      }
    } else {
      setIsOpenDropdown(false);
    }
  }, [valueSearch, refetch]);

  return (
    <>
      {isLoading && <LoadingModal />}
      <Animated.View
        style={[
          {
            transform: [{ translateY }],
            opacity
          }
        ]}
        className={`absolute w-full ${st}`}>
        {isOpenDropdown && (
          <Animated.View
            style={[
              {
                opacity
              }
            ]}
            className='w-full overflow-hidden'>
            <ScrollView className='bg-blue-10 h-full max-h-[224px] px-4 rounded-lg border border-blue-2'>
              {data && data.length > 0 ? (
                data.map((item, index) => (
                  <TouchableOpacity
                    key={index}
                    className={`flex-row items-center py-2 ${
                      index !== data.length - 1 && 'border-b border-blue-2'
                    }`}
                    onPress={() => onSelectUser(item.nickname)}>
                    <UserAvatar
                      category={'GRAY'}
                      className='w-10 h-10'
                      source={{ uri: item.user_photo }}
                    />
                    <Text className='ml-2 font-inter text-sm font-light text-gray-17'>
                      {item.nickname}
                    </Text>
                  </TouchableOpacity>
                ))
              ) : (
                <TextSecondary className='text-center py-3'>
                  No results found
                </TextSecondary>
              )}
            </ScrollView>
          </Animated.View>
        )}
      </Animated.View>
    </>
  );
};

export default DropdownTagUsers;
