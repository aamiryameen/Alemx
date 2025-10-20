import React, { useEffect, useState } from 'react';
import {  Text, TouchableOpacity } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import UserChatSvg from '../../../../assets/svgs/user-mesaage.svg';
import PaidMessageIcon from  'assets/svgs/paidMsgIcon.svg';

import SDK from 'lib/mirrorfly-sdk';
import type { RootStackScreenProps } from 'types/navigation';
import ComingSoonModal from 'components/chat/ComingSoonModal';

interface Props {
  userId: string;
  isPaidMessageAllowed: boolean;
  isGeneralMessageAllowed: boolean;
  messageBtnText: string;
  onShowComingSoonAlert?: (featureName: string) => void; 
}

function PublicProfileChatButton({ userId, isPaidMessageAllowed, isGeneralMessageAllowed, messageBtnText,  onShowComingSoonAlert  }: Props) {
  const navigation =
    useNavigation<RootStackScreenProps<'PublicProfile'>['navigation']>();
    const [showComingSoonModal, setShowComingSoonModal] = useState(false);
    const [modalMessage, setModalMessage] = useState('');

  function handlePress() {
    if (messageBtnText === 'Message') {
      const userJidData = SDK.getJid(userId);
      const userJid = userJidData?.userJid || '';
  
      navigation.navigate('BottomTabs', {
        screen: 'ChatsStack',
        params: {
          screen: 'Messages',
          params: {
            userId,
            chatUser: userJid,
            messageBtnText: messageBtnText
          }
        }
      });
    }else {    // Set appropriate message and show modal
      if (messageBtnText === 'Priority Message') {
        setModalMessage('Priority Message is coming soon!');
      } else if (messageBtnText === 'Paid Message') {
        setModalMessage('Paid Message is coming soon!');
      }
      setShowComingSoonModal(true);
    }
   
  }

  return (
    <>
      <TouchableOpacity
        onPress={handlePress}
        className={`rounded-xl justify-center flex-row gap-2 items-center ${
          messageBtnText === 'Message' 
            ? 'bg-red-11 pl-7 pr-6 py-3 pb-3'
            : messageBtnText === 'Priority Message'
            ? 'bg-red-11 pl-2 pr-3 py-1 pb-4'
            : 'bg-red-11 pl-2 pr-3 py-1 pb-4'
        }`}>
         {isPaidMessageAllowed && <PaidMessageIcon /> }
         {isGeneralMessageAllowed && <UserChatSvg /> }
        <Text className='font-int-regular text-[13px] font-normal text-lm-primary'>
          {messageBtnText}
        </Text>
      </TouchableOpacity>
      <ComingSoonModal
        visible={showComingSoonModal}
        onClose={() => setShowComingSoonModal(false)}
        message={modalMessage}
      />
    </>
  );
}

export default PublicProfileChatButton;
