import React from 'react';
import { View, Text } from 'react-native';
import { PieChart } from 'react-native-gifted-charts';

interface PieChartProps {
  data: { title: string; percent: number }[];
}

function PieChartComponent({ data }: PieChartProps) {
  const pieData = data.map((item, index) => ({
    value: item.percent,
    color: ['#00AB6D', '#FFC700', '#C11B17'][index % 3],
    text: `${item.percent}%`
  }));

  return (
    <View className='items-center'>
      <PieChart
        data={pieData}
        showText
        textColor='black'
        textSize={11}
        radius={50}
        innerRadius={50}
        strokeWidth={2}
        strokeColor='#20233A'
      />
      <View className='flex-row items-center mt-2 flex-wrap'>
        {data.map((item, index) => (
          <View key={index} className='flex-row items-center mt-2'>
            <View
              className={`w-3 h-3 mr-1 rounded-full`}
              style={{
                backgroundColor: ['#00AB6D', '#FFC700', '#C11B17'][index % 3]
              }}
            />
            <Text className='font-inter font-normal text-[11px] text-lm-primary mr-2'>
              {item.title}
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
}

export default PieChartComponent;
