import React, { useState, useCallback } from 'react';
import { View, Text, TouchableOpacity, FlatList } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import type { MyProfileStackScreenProps } from 'types/navigation';

import ScreenHeader from 'components/screen-header';

interface Language {
  id: string;
  name: string;
  nativeName: string;
  flag: string;
  code: string;
}

const languages: Language[] = [
  {
    id: 'en',
    name: 'English',
    nativeName: 'English',
    flag: '🇬🇧',
    code: 'en'
  },
  // {
  //   id: 'fr',
  //   name: 'Français',
  //   nativeName: 'Français',
  //   flag: '🇫🇷',
  //   code: 'fr'
  // },
  // {
  //   id: 'ar',
  //   name: 'العربية',
  //   nativeName: 'Arabic',
  //   flag: '🟢',
  //   code: 'ar'
  // },
  // {
  //   id: 'tr',
  //   name: 'Türkçe',
  //   nativeName: 'Turkish',
  //   flag: '🇹🇷',
  //   code: 'tr'
  // },
  // {
  //   id: 'az',
  //   name: 'Azərbaycan dili',
  //   nativeName: 'Azerbaijani',
  //   flag: '🇦🇿',
  //   code: 'az'
  // },
  // {
  //   id: 'fa',
  //   name: 'فارسی',
  //   nativeName: 'Persian',
  //   flag: '🇮🇷',
  //   code: 'fa'
  // }
];

const LanguageSettingsScreen: React.FC = () => {
  const navigation = useNavigation<MyProfileStackScreenProps<'LanguageSettings'>['navigation']>();
  const [selectedLanguage, setSelectedLanguage] = useState('en'); // Default to English

  const handleBack = useCallback(() => {
    navigation.goBack();
  }, [navigation]);

  const handleLanguageSelect = useCallback((languageId: string) => {
    setSelectedLanguage(languageId);
    // TODO: Implement language change logic here
    console.log('Selected language:', languageId);
  }, []);

  const renderLanguageItem = useCallback(({ item }: { item: Language }) => {
    const isSelected = selectedLanguage === item.id;
    
    return (
      <TouchableOpacity
        disabled
        onPress={() => handleLanguageSelect(item.id)}
        className="flex-row items-center py-4 px-5"
      >
        <View className="w-8 h-8 items-center justify-center mr-4">
          <Text className="text-2xl">{item.flag}</Text>
        </View>
        
        <View className="flex-1">
          <Text className="text-white text-base font-medium">
            {item.name}
          </Text>
        </View>
        
        <View className={`w-6 h-6 rounded-full border-2 ${
          isSelected 
            ? 'bg-red-500 border-red-500' 
            : 'border-gray-400'
        }`}>
          {isSelected && (
            <View className="w-full h-full rounded-full bg-red-500 items-center justify-center">
              <View className="w-2 h-2 rounded-full bg-white" />
            </View>
          )}
        </View>
      </TouchableOpacity>
    );
  }, [selectedLanguage, handleLanguageSelect]);

  return (
    <SafeAreaView className="flex-1 bg-dark-blue" edges={['bottom', 'left', 'right']}>
      <ScreenHeader
        title="Language"
        customHandle={handleBack}
        textContainerStyles="ml-20"
        textStyles="text-lg font-bold"
      />

      <View className="flex-1">
        <FlatList
          data={languages}
          keyExtractor={(item) => item.id}
          renderItem={renderLanguageItem}
          className="flex-1"
          showsVerticalScrollIndicator={false}
          ItemSeparatorComponent={() => (
            <View className="h-px bg-gray-700 mx-5" />
          )}
        />
      </View>
    </SafeAreaView>
  );
};

export default LanguageSettingsScreen;
