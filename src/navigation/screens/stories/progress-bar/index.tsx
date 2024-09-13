import React, { useEffect, useState } from 'react';
import * as Progress from 'react-native-progress';
import { useNavigation } from '@react-navigation/native';

import { COLORS } from 'lib/colors';
import type { RootStackScreenProps } from 'types/navigation';

interface Props {
  // selected: boolean;
  // handleSetSelectedTile: () => void;
  id: number;
  storyOnHold: boolean;
}

function StoryProgressBar({ id, storyOnHold }: Props) {
  const navigation = useNavigation<RootStackScreenProps<'Stories'>['navigation']>()
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (storyOnHold) return;

    const interval = setInterval(() => {
      if(progress >= 1) {
        navigation.goBack();
      } else {
        setProgress(p => p + 0.02);
      }
    }, 90);

    return () => clearInterval(interval);
  }, [progress, storyOnHold]);

  return (
    <Progress.Bar
      progress={progress}
      width={null}
      borderWidth={0}
      unfilledColor='#CCCCCC'
      color={COLORS.red}
      height={4}
    />
  );
}

export default StoryProgressBar;
