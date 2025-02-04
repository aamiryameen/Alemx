import UserAvatar from 'components/avatar/user';
import TextSecondary from 'components/typography/text-secondary';
import React, { useEffect, useRef, useState } from 'react';
import { Text, Animated, ScrollView, TouchableOpacity } from 'react-native';

interface DropdownUsersProps {
  st: string;
  valueSearch: string;
  onSelectUser: (value: string) => void;
}

interface UserDropDownData {
  avatar: string;
  nickname: string;
}

const DropdownUsers = ({
  st,
  valueSearch,
  onSelectUser,
}: DropdownUsersProps) => {
  const translateY = useRef(new Animated.Value(224)).current;
  const opacity = useRef(new Animated.Value(0)).current;
  const [isOpenDropdown, setIsOpenDropdown] = useState(false);
  const [filteredUsers, setFilteredUsers] = useState<UserDropDownData[]>([]);

  const toggleAnimation = () => {
    Animated.parallel([
      Animated.timing(translateY, {
        toValue: !isOpenDropdown ? 224 : 0,
        duration: 100,
        useNativeDriver: true,
      }),
      Animated.timing(opacity, {
        toValue: !isOpenDropdown ? 0 : 1,
        duration: 100,
        useNativeDriver: true,
      }),
    ]).start();
  };

  useEffect(() => {
    toggleAnimation();
  }, [isOpenDropdown]);

  const users: UserDropDownData[] = [
    {
      avatar:
        'https://cdn.britannica.com/95/94195-050-FCBF777E/Golden-Gate-Bridge-San-Francisco.jpg',
      nickname: 'janetDawson',
    },
    {
      avatar:
        'https://cdn.britannica.com/95/94195-050-FCBF777E/Golden-Gate-Bridge-San-Francisco.jpg',
      nickname: 'johndoe',
    },
    {
      avatar:
        'https://cdn.britannica.com/95/94195-050-FCBF777E/Golden-Gate-Bridge-San-Francisco.jpg',
      nickname: 'janesmith',
    },
    {
      avatar:
        'https://cdn.britannica.com/95/94195-050-FCBF777E/Golden-Gate-Bridge-San-Francisco.jpg',
      nickname: 'mikejohnson',
    },
    {
      avatar:
        'https://cdn.britannica.com/95/94195-050-FCBF777E/Golden-Gate-Bridge-San-Francisco.jpg',
      nickname: 'emilydavis',
    },
  ];

  useEffect(() => {
    const match = valueSearch.match(/@(\w*)$/);
    if (match) {
      const searchTerm = match[1]?.toLowerCase();
      setFilteredUsers(
        users.filter(user =>
          user.nickname.toLowerCase().includes(searchTerm as string),
        ),
      );
      setIsOpenDropdown(true);
    } else {
      setIsOpenDropdown(false);
    }
  }, [valueSearch]);

  return (
    <Animated.View
      style={[
        {
          transform: [{ translateY }],
          opacity,
        },
      ]}
      className={`absolute w-full ${st}`}>
      {isOpenDropdown && (
        <Animated.View
          style={[
            {
              opacity,
            },
          ]}
          className="w-full overflow-hidden">
          <ScrollView className="bg-blue-10 h-full max-h-[224px] px-4 rounded-lg border border-blue-2">
            {filteredUsers.length > 0 ? (
              filteredUsers.map((item, index) => (
                <TouchableOpacity
                  key={index}
                  className={`flex-row items-center py-2 ${
                    index !== filteredUsers.length - 1 &&
                    'border-b border-blue-2'
                  }`}
                  onPress={() => onSelectUser(item.nickname)}>
                  <UserAvatar
                    category={'GRAY'}
                    className="w-10 h-10"
                    source={{ uri: item.avatar }}
                  />
                  <Text className="ml-2 font-inter text-sm font-light text-gray-17">
                    {item.nickname}
                  </Text>
                </TouchableOpacity>
              ))
            ) : (
              <TextSecondary className="text-center py-3">
                No results found
              </TextSecondary>
            )}
          </ScrollView>
        </Animated.View>
      )}
    </Animated.View>
  );
};

export default DropdownUsers;
