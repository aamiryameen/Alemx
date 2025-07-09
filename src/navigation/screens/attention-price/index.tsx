// import { useState } from 'react';

// import { Text, TouchableOpacity, View } from 'react-native';
// import { SafeAreaView } from 'react-native-safe-area-context';

// import { useNavigation } from '@react-navigation/native';

// import ScreenHeader from 'components/screen-header';
// import ToggleSwitch from 'components/toggle-switch';
// import TogglePrice from 'components/toggle-price';

// import ChatsIcon from 'assets/svgs/chats.svg';

// function AttentionPriceScreen() {
//   const [isAllow, setIsAllow] = useState(false);
//   const [price, setPrice] = useState(0);
//   const navigate = useNavigation();

//   function toggleAllowComments() {
//     setIsAllow(!isAllow);
//   }

//   function handleChangePrice(newValue: string) {
//     const numericValue = parseFloat(newValue.replace(/[^0-9.]/g, ''));
//     if (!isNaN(numericValue)) {
//       setPrice(numericValue);
//     } else {
//       setPrice(0);
//     }
//   }

//   function handlePlusOrMinus(operation: '+' | '-') {
//     setPrice(
//       operation === '+'
//         ? price + 5
//         : operation === '-' && price > 0
//         ? price - 5
//         : price
//     );
//   }

//   return (
//     <SafeAreaView className='flex-1' edges={['bottom']}>
//       <ScreenHeader title='Attention price' />
//       <View className='flex-1 px-4'>
//         <Text className='text-gray-11 font-inter font-light text-base text-center mx-[33px] mt-2'>
//           Set how much AlemX users need to pay for your attention
//         </Text>
//         <View className='mt-6 flex-row justify-between items-center p-4 border-b border-gray-2'>
//           <View className='flex-row items-center'>
//             <ChatsIcon />
//             <Text className='text-lm-primary font-inter font-normal text-base ml-2'>
//               Messages
//             </Text>
//           </View>
//           <View className='flex-row items-center'>
//             <TogglePrice
//               value={price}
//               handleChange={handleChangePrice}
//               handlePlusOrMinus={handlePlusOrMinus}
//               isVisibleBg={false}
//             />
//             <View className='ml-6'>
//               <ToggleSwitch value={isAllow} onToggle={toggleAllowComments} />
//             </View>
//           </View>
//         </View>
//         <Text className='font-inter font-thin text-xs text-gray-5 mt-4 mx-5'>
//           Set a fee for receiving messages from unknown users
//         </Text>
//       </View>
//       <TouchableOpacity className='bg-red-1 rounded-lg justify-center items-center h-[49px] mx-4 mt-12'>
//         <Text className='font-inter text-sm font-semibold text-lm-primary'>
//           UPDATE
//         </Text>
//       </TouchableOpacity>
//       <TouchableOpacity
//         className='rounded-lg justify-center items-center h-[49px] mx-4 mt-2'
//         onPress={() => navigate.goBack()}>
//         <Text className='font-inter text-sm font-semibold text-lm-primary'>
//           Cancel
//         </Text>
//       </TouchableOpacity>
//     </SafeAreaView>
//   );
// }

// export default AttentionPriceScreen;
import React, { useEffect, useState } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import ScreenHeader from 'components/screen-header';
import MessagesIcon from 'assets/svgs/stepper/messages.svg';
import ReplyIcon from 'assets/svgs/stepper/reply.svg';
import AudioCallIcon from 'assets/svgs/stepper/audio-call.svg';
import VideoCallIcon from 'assets/svgs/stepper/video-call.svg';
import { View } from 'react-native';
import MonetizationItem from 'components/stepper/components/monetization-item';
import { getSettigsMessage, updateSettingsMessage } from 'services/user';
import { useFocusEffect } from '@react-navigation/native';

const MONETIZATION_OPTIONS = [
  {
    id: 'messages',
    label: 'Messages',
    description: 'Get paid when you open messages',
    Icon: MessagesIcon
  },
  {
    id: 'reply',
    label: 'Reply',
    description: 'Get paid for each reply',
    Icon: ReplyIcon
  },
  {
    id: 'audioCall',
    label: 'Audio call',
    description: 'Get paid for each audio call',
    Icon: AudioCallIcon
  },
  {
    id: 'videoCall',
    label: 'Video call',
    description: 'Get paid for each video calls',
    Icon: VideoCallIcon
  }
];

const AttentionPriceScreen = () => {
  const [monetizationState, setMonetizationState] = useState({
    messages: { enabled: false, price: '' },
    reply: { enabled: false, price: '' },
    audioCall: { enabled: false, price: '' },
    videoCall: { enabled: false, price: '' }
  });
  const fetchSettings = async () => {
    const { data } = await getSettigsMessage();
    setMonetizationState(prev => ({
      ...prev,
      messages: {
        enabled: data.message_price > 0,
        price: data.message_price
          ? Math.floor(data.message_price).toString()
          : ''
      },
      reply: {
        enabled: data.reply_price > 0,
        price: data.reply_price ? Math.floor(data.reply_price).toString() : ''
      }
      // audioCall: {
      //   enabled: data.audio_call_price > 0,
      //   price: Math.floor(data.audio_call_price).toString()
      // },
      // videoCall: {
      //   enabled: data.video_call_price > 0,
      //   price: Math.floor(data.video_call_price).toString()
      // }
    }));
  };
  useEffect(() => {
    fetchSettings();
    return () => {
      fetchSettings();
    };
  }, []);
  // useEffect(() => {
  //   if (
  //     monetizationState.messages.price !== '' &&
  //     monetizationState.messages.enabled
  //   ) {
  //     handleToggle('messages', monetizationState.messages.enabled);
  //   } else if (
  //     monetizationState.reply.price !== '' &&
  //     monetizationState.reply.enabled
  //   ) {
  //     handleToggle('reply', monetizationState.reply.enabled);
  //   }
  // }, [
  //   monetizationState.messages.price,
  //   monetizationState.reply.price,
  //   handleToggle,
  //   monetizationState.messages.enabled,
  //   monetizationState.reply.enabled
  // ]);

  const handleToggle = async (
    id: keyof typeof monetizationState,
    isEnabled: boolean
  ) => {
    if (!isEnabled) {
      monetizationState[id].price = '';
    }
    const data = {
      message_price: Number(monetizationState.messages.price) || null,
      reply_price: Number(monetizationState.reply.price) || null
    };
    try {
      const { data: res } = await updateSettingsMessage(data);
      setMonetizationState(prev => ({
        ...prev,
        messages: {
          enabled: res.message_price > 0,
          price: res.message_price
            ? Math.floor(res.message_price).toString()
            : ''
        },
        reply: {
          enabled: res.reply_price > 0,
          price: res.reply_price ? Math.floor(res.reply_price).toString() : ''
        }
      }));
      console.log('res_______________________________________', res);
    } catch (error) {
      console.log(
        'error_______________________________________',
        error.message
      );
    }
  };
  return (
    <SafeAreaView className='flex-1' edges={['bottom']}>
      <ScreenHeader title='Attention price' />
      <View className='flex-1 px-4'>
        {MONETIZATION_OPTIONS.map(option => (
          <MonetizationItem
            key={option.id}
            option={option}
            state={monetizationState}
            setState={setMonetizationState}
            toggle={handleToggle}
          />
        ))}
      </View>
    </SafeAreaView>
  );
};

export default AttentionPriceScreen;
