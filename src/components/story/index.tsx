import React, {
  useRef,
  useMemo,
  useState,
  useEffect,
} from 'react';
import { TouchableOpacity, View } from 'react-native';
import FastImage from 'react-native-fast-image';
import * as Progress from 'react-native-progress';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS } from 'lib/colors';
import Avatar from 'components/avatar';
import IconButton from 'components/icon-button';
import StyledFastImage from 'components/styled/fast-image';
import TextPrimary from 'components/typography/text-primary';
import { Story as StoryType } from 'lib/constants/stories';
import CloseIcon from 'assets/svgs/close.svg';

interface Props {
  stories: StoryType[];
  isActive: boolean;
  isScrolling: boolean;
  hasNextStory: boolean;
  hasPreviousStory: boolean;
  onClose: () => void;
  onStoryNext: () => void;
  onStoryPrevious: () => void;
}

function Story({
  stories,
  isActive,
  isScrolling,
  hasNextStory,
  hasPreviousStory,
  onClose,
  onStoryNext,
  onStoryPrevious,
}: Props) {
  const insets = useSafeAreaInsets();
  const [progress, setProgress] = useState(0);
  const [imagePress, setImagePress] = useState(false);
  const holdTimer = useRef<NodeJS.Timeout | null>(null);

  const currentStorySource = useMemo(() => {
    return stories.find((s) => s.id == stories[0]?.id!)?.source;
  }, []);

   function handleStartShouldSetResponder() {
    return true;
  }

  function handleResponderGrant() {
    setImagePress(true);
  }

  function handleResponderRelease() {
    setImagePress(false);
  }

  function handleResponderTerminate() {
    setImagePress(false);
  }

  function handlePressIn() {
    holdTimer.current = setTimeout(() => {
      setImagePress(true);
    }, 300);
  }

  function handlePressOut(isRightPress: boolean) {
    if (holdTimer.current) {
      clearTimeout(holdTimer.current);
    }
    if (imagePress) {
      setImagePress(false);
      return;
    }
    if (isRightPress) {
      hasNextStory ? onStoryNext() : onClose();
      setProgress(0);
    }
    if (!isRightPress) {
      if (hasPreviousStory) {
        onStoryPrevious();
      }
      setProgress(0);
    }
  }

  useEffect(() => {
    if (imagePress || isScrolling || !isActive || progress > 1) return;
  
    const interval = setInterval(() => {
      setProgress(p => Number((p + 0.02).toFixed(2)));
    }, 100);
    return () => clearInterval(interval);
  }, [progress, imagePress, isScrolling, isActive, isScrolling]);

  useEffect(() => {
    if (progress > 1){
      hasNextStory ? onStoryNext() : onClose();
      setProgress(0);
    }
  }, [progress]);

  useEffect(() => {
    if (!isActive && progress > 0 && !isScrolling) {
      setProgress(0)
    }
    if (!isActive && imagePress && !isScrolling) {
      setImagePress(false)
    }
  }, [isActive, progress, isScrolling, imagePress]);

  return (
    <>
      <View className='flex-1' style={{ paddingTop: insets.top }}>
        <View className='flex-row items-center px-5 pt-2'>
          <Avatar
            className='w-9 h-9'
            source={require('assets/images/logo-token.jpeg')}
          />
          <TextPrimary className='ml-2 flex-1'>
            Alemx
          </TextPrimary>
          <IconButton onPress={onClose} hitSlop={5}>
            <CloseIcon />
          </IconButton>
        </View>
        <View className='flex-row px-5 pt-5'>
          {stories.map((story) => (
            <View key={story.id} className='flex-1'>
              <Progress.Bar
                progress={progress}
                width={null}
                borderWidth={0}
                unfilledColor='#CCCCCC'
                color={COLORS.red}
                height={2}
              />
            </View>
          ))}
        </View>
        <View
          className='flex-1'
          onStartShouldSetResponder={handleStartShouldSetResponder}
          onResponderGrant={handleResponderGrant}
          onResponderRelease={handleResponderRelease}
          onResponderTerminate={handleResponderTerminate}
        >
          <StyledFastImage
            className='w-full h-full'
            source={currentStorySource}
            resizeMode={FastImage.resizeMode.contain}
          />
          {!isScrolling && (
            <>
              <TouchableOpacity
                className='absolute left-0 w-[30%] h-full'
                onPressIn={handlePressIn}
                onPressOut={() => handlePressOut(false)}
              />
              <TouchableOpacity
                className='absolute right-0 w-[30%] h-full'
                onPressIn={handlePressIn}
                onPressOut={() => handlePressOut(true)}
              />
            </>
          )}
        </View>
      </View>
    </>
  );
}

export default Story;
