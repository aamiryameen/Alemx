import { useState } from 'react';

import { Dimensions, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useNavigation } from '@react-navigation/native';
import { LineChart } from 'react-native-chart-kit';
import { PieChart } from 'react-native-gifted-charts';

import ScreenHeader from 'components/screen-header';

import MoneyIcon from 'assets/svgs/money.svg';
import EyeIcon from 'assets/svgs/light-eye.svg';
import ArrowIcon from 'assets/svgs/arrow-right.svg';
import ChatsIcon from 'assets/svgs/chats.svg';
import ChatIcon from 'assets/svgs/chat-story.svg';
import ReplyIcon from 'assets/svgs/share-p.svg';

export type ButtonsAttentionData =
  | 'Today'
  | 'Last week'
  | 'Last month'
  | 'Last year';

const buttons = ['Today', 'Last week', 'Last month', 'Last year'] as const;
const screenWidth = Dimensions.get('window').width;

function AttentionScreen() {
  const [activeTab, setActiveTab] = useState<'vies' | 'interactions'>('vies');
  const [activeBtn, setActiveBtn] = useState<ButtonsAttentionData>(buttons[0]);
  const pieData = [
    { value: 50, color: '#FFC700', key: 'A' },
    { value: 30, color: '#D24B48', key: 'B' },
    { value: 20, color: '#00AB6D', key: 'C' }
  ];
  const navigate = useNavigation();

  return (
    <SafeAreaView className='flex-1' edges={['bottom']}>
      <ScreenHeader title='Attention' />

      <View className='flex flex-row w-full px-4 mt-1'>
        <TouchableOpacity
          className={`flex-1 justify-center items-center border-b h-8 ${
            activeTab === 'vies' ? 'border-red-1' : 'border-transparent'
          }`}
          onPress={() => setActiveTab('vies')}>
          <Text
            className={`font-inter text-xs font-normal  ${
              activeTab === 'vies' ? 'opacity-100' : 'opacity-30'
            } text-white`}>
            Paid views
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          className={`flex-1 justify-center items-center border-b h-8 ${
            activeTab === 'interactions' ? 'border-red-1' : 'border-transparent'
          }`}
          onPress={() => setActiveTab('interactions')}>
          <Text
            className={`font-inter text-xs font-normal ${
              activeTab === 'interactions' ? 'opacity-100' : 'opacity-30'
            } text-white`}>
            Paid interactions
          </Text>
        </TouchableOpacity>
      </View>
      {activeTab === 'vies' && (
        <View>
          <View className='flex flex-row w-full px-4 mt-6'>
            <View className='flex-1 bg-dm-primary border border-gray-2 rounded-lg p-4'>
              <View className='justify-between flex-row'>
                <Text className='font-inter font-normal text-sm text-gray-5'>
                  Earned
                </Text>
                <MoneyIcon color='white' />
              </View>
              <Text className='font-inter font-semibold text-2xl text-lm-primary mt-4'>
                $1,534
              </Text>
            </View>
            <View className='flex-1 bg-dm-primary border border-gray-2 rounded-lg p-4 ml-2'>
              <View className='justify-between flex-row'>
                <Text className='font-inter font-normal text-sm text-gray-5'>
                  Paid content viewed
                </Text>
                <EyeIcon color='white' />
              </View>
              <Text className='font-inter font-semibold text-2xl text-lm-primary mt-4'>
                120
              </Text>
            </View>
          </View>
          <View className='flex-row mt-8 mx-4'>
            {buttons.map((item, index) => (
              <TouchableOpacity
                key={index}
                onPress={() => setActiveBtn(item)}
                className={`p-2 mr-2 ${
                  activeBtn === item ? 'bg-red-1' : 'bg-dm-primary'
                } rounded`}>
                <Text
                  className={`font-inter font-medium text-xs ${
                    activeBtn === item ? 'text-lm-primary' : 'text-gray-15'
                  }`}>
                  {item}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
          <View className='mx-4 mt-6'>
            <LineChart
              data={{
                labels: [
                  '07/10',
                  '08/10',
                  '09/10',
                  '10/10',
                  '11/10',
                  '12/10',
                  '13/10'
                ],
                datasets: [{ data: [120, 300, 150, 80, 90, 200, 250] }]
              }}
              width={screenWidth - 32}
              height={220}
              yAxisLabel='$'
              chartConfig={{
                backgroundColor: '#000',
                backgroundGradientFrom: '#191b2b',
                backgroundGradientTo: '#191b2b',
                color: () => '#4C8EF0',
                strokeWidth: 3,
                propsForBackgroundLines: {
                  stroke: 'transparent'
                },
                labelColor: () => '#ffffff99'
              }}
              withDots={false}
              bezier
              style={{ marginVertical: 8, borderRadius: 10 }}
            />
          </View>
          <View className='mx-4 mt-3'>
            <TouchableOpacity className='justify-between flex-row items-center py-6 border-b border-gray-2 px-4'>
              <Text className='text-gray-5 font-inter font-normal text-sm'>
                Advertisement intensity
              </Text>
              <ArrowIcon color='#5f5f6b' width={20} height={20} />
            </TouchableOpacity>
            <TouchableOpacity className='justify-between flex-row items-center py-6 border-b border-gray-2 px-4'>
              <Text className='text-gray-5 font-inter font-normal text-sm'>
                Paid attention settings
              </Text>
              <ArrowIcon color='#5f5f6b' width={20} height={20} />
            </TouchableOpacity>
          </View>
        </View>
      )}
      {activeTab === 'interactions' && (
        <View>
          <View className='items-center'>
            <View className='flex-row mt-8 mx-4'>
              {buttons.map((item, index) => (
                <TouchableOpacity
                  key={index}
                  onPress={() => setActiveBtn(item)}
                  className={`p-2 mr-2 ${
                    activeBtn === item ? 'bg-red-1' : 'bg-dm-primary'
                  } rounded`}>
                  <Text
                    className={`font-inter font-medium text-xs ${
                      activeBtn === item ? 'text-lm-primary' : 'text-gray-15'
                    }`}>
                    {item}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
          <View className='relative items-center justify-center mt-8'>
            <PieChart
              data={pieData}
              showText
              textColor='black'
              textSize={11}
              radius={150}
              innerRadius={50}
              strokeWidth={2}
              strokeColor='#20233A'
            />
            <View className='absolute w-[230px] h-[230px] items-center justify-center'>
              <View className='w-full h-full p-4 bg-dark-blue-2 rounded-full'>
                <View className='h-full w-full bg-dm-primary rounded-full justify-center items-center'>
                  <Text className='font-inter font-normal text-sm text-gray-5 max-w-[60px] text-center'>
                    Total earned
                  </Text>
                  <Text className='font-inter font-semibold text-2xl text-lm-primary mt-4'>
                    $10,534
                  </Text>
                </View>
              </View>
            </View>
          </View>
          <View className='flex flex-row w-full px-[31px] mt-6'>
            <View className='flex-1 bg-dm-primary border border-gray-2 rounded-lg py-3 items-center flex-col justify-between h-[102px]'>
              <ChatsIcon />
              <Text className='font-inter font-bold text-[19px] text-[#D24B48]'>
                $8.5k
              </Text>
              <Text className='font-inter font-normal text-sm text-gray-5'>
                Replies
              </Text>
            </View>
            <View className='flex-1 bg-dm-primary border border-gray-2 rounded-lg py-3 items-center flex-col justify-between h-[102px] ml-[10px]'>
              <ChatIcon width={22} height={22} />
              <Text className='font-inter font-bold text-[19px] text-[#FFC700]'>
                $534
              </Text>
              <Text className='font-inter font-normal text-sm text-gray-5'>
                Comments
              </Text>
            </View>
            <View className='flex-1 bg-dm-primary border border-gray-2 rounded-lg py-3 items-center flex-col justify-between h-[102px] ml-[10px]'>
              <ReplyIcon color='white' />
              <Text className='font-inter font-bold text-[19px] text-[#00AB6D]'>
                $1.5k
              </Text>
              <Text className='font-inter font-normal text-sm text-gray-5'>
                Shares
              </Text>
            </View>
          </View>
          <View className='mx-4 mt-3'>
            <TouchableOpacity
              className='justify-between flex-row items-center py-6 border-b border-gray-2 px-4'
              onPress={() => navigate.navigate('AttentionPrice')}>
              <Text className='text-gray-5 font-inter font-normal text-sm'>
                Set attention price
              </Text>
              <ArrowIcon color='#5f5f6b' width={20} height={20} />
            </TouchableOpacity>
            <TouchableOpacity
              className='justify-between flex-row items-center py-6 border-b border-gray-2 px-4'
              onPress={() => navigate.navigate('TransactionHistory')}>
              <Text className='text-gray-5 font-inter font-normal text-sm'>
                Transaction history
              </Text>
              <ArrowIcon color='#5f5f6b' width={20} height={20} />
            </TouchableOpacity>
          </View>
        </View>
      )}
    </SafeAreaView>
  );
}

export default AttentionScreen;
