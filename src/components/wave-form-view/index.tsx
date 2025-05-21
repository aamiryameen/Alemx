import React from 'react';
import { View } from 'react-native';

export default function WaveformView({
  waveformData
}: {
  waveformData: string;
}) {
  const peaks = JSON.parse(waveformData).peaks;

  return (
    <View className='h-full w-full items-center justify-center'>
      {/* <Waveform
        mode='static'
        waveform={peaks}
        candleSpace={2}
        candleWidth={2}
        candleHeightScale={10}
        waveColor='#4D4F61'
        containerStyle={{ maxHeight: 40, height: 40, width: '90%' }}
      /> */}
    </View>
  );
}
