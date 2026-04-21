import { Text, TextInput, TouchableOpacity, View } from 'react-native';
import SearchIcon from 'assets/svgs/search.svg';

interface SearchReelsProps {
  value: string;
  handleChange: (value: string) => void;
  placeholder?: string;
}

function SearchReels({ value, handleChange, placeholder }: SearchReelsProps) {
  return (
    <View className='flex-row items-center'>
      <View
        className={`border border-blue-2 ${
          value && 'border-blue-15'
        } bg-blue-14 h-[44px] flex-row items-center flex-1 px-3 rounded-[28px]`}>
        <SearchIcon color={value ? 'white' : 'rgba(255, 255, 255, 0.4)'} />
        <TextInput
          value={value}
          onChangeText={handleChange}
          placeholder={
            placeholder ? placeholder : 'Search friends and groups...'
          }
          className='text-lm-primary ml-2 h-full flex-1'
          placeholderTextColor='rgba(255, 255, 255, 0.6)'
        />
      </View>
      {value && (
        <TouchableOpacity className='ml-4' onPress={() => handleChange('')}>
          <Text className='text-lm-primary font-sans font-normal text-sm'>
            Cancel
          </Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

export default SearchReels;
