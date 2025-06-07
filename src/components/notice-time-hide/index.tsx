import React, { useEffect, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import Modal from 'react-native-modal';
import { BlurView } from '@react-native-community/blur';

import SuccessIcon from 'assets/svgs/success-reels.svg';

interface NoticeModalProps {
  isOpen: boolean;
  setIsOpen: () => void;
  text: string;
}

const NoticeTimeHide = ({ isOpen, setIsOpen, text }: NoticeModalProps) => {
  const [showContent, setShowContent] = useState(false);

  return (
    <Modal
      isVisible={isOpen}
      onBackdropPress={() => setIsOpen()}
      onBackButtonPress={() => setIsOpen()}
      onModalShow={() => setShowContent(true)}
      onModalHide={() => setShowContent(false)}
      backdropOpacity={0}
      backdropTransitionOutTiming={0}
      animationIn='fadeIn'
      animationOut='fadeOut'>
      {showContent && (
        <View className='justify-center flex-row'>
          <View className='w-[140px] h-[140px] relative overflow-hidden rounded-[34px]'>
            <View className='w-full h-full bg-gray-2 border border-gray-2 rounded-[34px] flex-col items-center justify-center z-10'>
              <SuccessIcon width={32} height={32} />
              <Text className='font-inter font-medium text-base text-lm-primary mt-6 mx-3 text-center'>
                {text}
              </Text>
            </View>
            <BlurView
              style={{
                flex: 1,
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0
              }}
              blurType='chromeMaterialDark'
              blurAmount={24}
              reducedTransparencyFallbackColor='black'
            />
          </View>
        </View>
      )}
    </Modal>
  );
};

export default NoticeTimeHide;
