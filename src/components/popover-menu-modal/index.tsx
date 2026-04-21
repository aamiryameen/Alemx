import React, { FC, ReactNode } from 'react';
import { Modal, View, Text, TouchableOpacity } from 'react-native';

export type PopoverMenuItem = {
  icon: ReactNode;
  text: string;
  textColor?: string;
  onPress?: () => void;
};

type Props = {
  visible: boolean;
  onClose: () => void;
  items: PopoverMenuItem[];
  minWidth?: number;
  anchor?: { top?: number; right?: number; bottom?: number; left?: number };
};

const PopoverMenuModal: FC<Props> = ({ visible, onClose, items, minWidth = 240, anchor }) => {
  return (
    <Modal
      visible={visible}
      transparent={true}
      animationType="fade"
      onRequestClose={onClose}
    >
      <View className="flex-1">
        {/* Overlay to close on outside tap */}
        <TouchableOpacity
          activeOpacity={1}
          onPress={onClose}
          className="flex-1"
        />

        {/* Anchored container */}
        <View
          pointerEvents="box-none"
          style={{ position: 'absolute', ...anchor }}
        >
          <TouchableOpacity
            activeOpacity={1}
            onPress={() => {}}
            className="rounded-2xl backdrop-blur-[60px] bg-[#2F3142E5] opacity-100 py-2"
            style={{ minWidth }}
          >
            {items.map((btn, index) => (
              <View key={btn.text}>
                <TouchableOpacity
                  className="flex-row items-center py-3 px-3 rounded-lg active:bg-blue-2"
                  onPress={() => {
                    onClose();
                    btn.onPress?.();
                  }}
                >
                  {btn.icon}
                  <Text className="text-base font-normal text-lm-primary ml-3" style={{ color: btn.textColor || undefined }}>
                    {btn.text}
                  </Text>
                </TouchableOpacity>
                {index < items.length - 1 && (
                  <View className="h-px bg-gray-600" />
                )}
              </View>
            ))}
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
};

export default PopoverMenuModal;


