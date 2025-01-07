import React from 'react';
import {
  Modal,
  Text,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View,
} from 'react-native';
import NpticeBadIcon from 'assets/svgs/notice-bad.svg';
import NpticeOkIcon from 'assets/svgs/notice-ok.svg';

const NoticeModal = ({
  isOpen,
  setIsOpen,
  title,
  btnText,
  handleBtnClick,
  type,
}: {
  isOpen: boolean;
  setIsOpen: (value: boolean) => void;
  title: string;
  btnText?: string;
  handleBtnClick?: () => void;
  type: 'bad' | 'ok';
}) => {
  return (
    <Modal
      visible={isOpen}
      animationType="none"
      transparent={true}
      onRequestClose={() => setIsOpen(false)}>
      <TouchableWithoutFeedback onPress={() => setIsOpen(false)}>
        <View className="flex-1 justify-center items-center bg-black-1">
          {type === 'bad' && (
            <TouchableWithoutFeedback>
              <View className="bg-blue-1 rounded-lg w-[358px] h-auto border border-blue-2 px-4 py-[25px] items-center">
                <NpticeBadIcon />
                <Text className="font-inter text-xl font-normal text-lm-primary max-w-[200px] text-center mt-3">
                  {title}
                </Text>
                <View className="w-full mt-8">
                  <TouchableOpacity
                    className="bg-red-1 rounded-lg justify-center items-center h-[49px]"
                    onPress={handleBtnClick}>
                    <Text className="font-inter text-sm font-semibold text-lm-primary">
                      {btnText}
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    className="rounded-lg justify-center items-center h-[49px] mt-2"
                    onPress={() => setIsOpen(false)}>
                    <Text className="font-inter text-sm font-normal text-lm-primary">
                      Cancel
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            </TouchableWithoutFeedback>
          )}
          {type === 'ok' && (
            <TouchableWithoutFeedback>
              <View className="bg-blue-1 rounded-lg w-[358px] h-auto border border-blue-2 px-4 py-[25px] items-center">
                <NpticeOkIcon />
                <Text className="font-inter text-xl font-normal text-lm-primary max-w-[200px] text-center mt-3">
                  {title}
                </Text>
                <TouchableOpacity
                  className="bg-red-1 rounded-lg justify-center items-center h-[49px] w-full mt-[26px]"
                  onPress={() => setIsOpen(false)}>
                  <Text className="font-inter text-sm font-semibold text-lm-primary">
                    OK
                  </Text>
                </TouchableOpacity>
              </View>
            </TouchableWithoutFeedback>
          )}
        </View>
      </TouchableWithoutFeedback>
    </Modal>
  );
};

export default NoticeModal;
