import React from 'react';
import { StatusBar, View } from 'react-native';
import FastImage from 'react-native-fast-image';

import Avatar from 'components/avatar';
import StoryProgressBar from './progress-bar';
import { STORIES } from 'lib/constants/stories';
import IconButton from 'components/icon-button';
import StyledFastImage from 'components/styled/fast-image';
import TextPrimary from 'components/typography/text-primary';
import type { RootStackScreenProps } from 'types/navigation';
import CloseIcon from '../../../../assets/svgs/close.svg';


function StoriesScreen({ navigation, route }: RootStackScreenProps<'Stories'>) {
  const id = route.params.id;
  const source = STORIES.find(story => story.id == id)?.source!;

  // const count = route.params.count;
  // const IMAGES = Array(count).fill({
  //   source: require('../../../../assets/images/story.png'),
  // });

  // const [selectedTile, setSelectedTile] = useState(0);

  // const handleSetSelectedTile = useCallback((index: number) => {
  //   setSelectedTile(index);
  // }, []);

  function handleClose() {
    navigation.goBack();
  }

  return (
    <>
      <StatusBar
        translucent
        backgroundColor='transparent'
      />
      <View className='flex-1 w-full h-full relative'>
        <StyledFastImage
          className='w-full h-full'
          source={source}
          resizeMode={FastImage.resizeMode.contain}
        />
        {/* <LinearGradient
          colors={['#1F2024', '#24252B',]}
          className='absolute top-0 right-0 left-0 h-[200px]'
        /> */}
        <View className='absolute top-12 left-5 right-5 z-50'>
          <View className='flex-row items-center'>
            <Avatar
              className='w-10 h-10'
              source={require('../../../../assets/images/logo-token.jpeg')}
            />
            <View className='ml-4 flex-1'>
              <TextPrimary>
                Alemx
              </TextPrimary>
            </View>
            <IconButton onPress={handleClose}>
              <CloseIcon />
            </IconButton>
          </View>
          <View className='mt-10'>
            <StoryProgressBar
              id={id}
              key={id}
            />
          </View>
          {/* <View className='flex-row space-x-2 mt-5'>
            {IMAGES.map((_, index) => (
              <View className='flex-1' key={index}>
                <StoryProgressBar
                  key={index}
                  selected={selectedTile === index}
                  handleSetSelectedTile={() => handleSetSelectedTile(index + 1)}
                />
              </View>
            ))}
          </View> */}
        </View>
      </View>
    </>
  );
}

export default StoriesScreen;
