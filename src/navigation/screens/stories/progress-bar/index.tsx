import React, { useEffect, useState } from 'react';
import * as Progress from 'react-native-progress';

import { COLORS } from 'lib/colors';
import { useNavigation } from '@react-navigation/native';
import { RootStackScreenProps } from 'types/navigation';

interface Props {
  // selected: boolean;
  // handleSetSelectedTile: () => void;
  id: number;
}

function StoryProgressBar({ id }: Props) {
  const navigation = useNavigation<RootStackScreenProps<'Stories'>['navigation']>()
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      if(progress >= 1) {
        navigation.goBack();
      } else {
        setProgress(p => p + 0.02);
      }
    }, 90);

    return () => clearInterval(interval);
  }, [progress]);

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
