import React from 'react';
import {
  GestureResponderEvent,
  StyleProp,
  Text,
  TouchableOpacity,
  View,
  ViewStyle,
} from 'react-native';

export interface PopupButtonsData {
  icon: React.JSX.Element;
  text: string;
  handleClick?: () => void;
  handleEventClick?: (e: GestureResponderEvent) => void;
}

const PopupButtons = ({
  isOpen,
  st,
  styles,
  data,
}: {
  isOpen: boolean;
  st: string;
  styles?: StyleProp<ViewStyle>;
  data: PopupButtonsData[];
}) => {
  return (
    isOpen && (
      <View
        style={styles ? styles : {}}
        className={`rounded-md bg-blue-1 border border-blue-2 absolute py-4 px-3 flex flex-col gap-0 ${
          isOpen ? 'flex' : 'hidden'
        } ${st} `}>
        {data?.map((item, index) => (
          <TouchableOpacity
            key={index}
            className="flex flex-row gap-2 items-center pt-0 pr-[23px] pb-1 max-h-8 bg-blue-3 rounded"
            onPress={
              item.handleEventClick ? item.handleEventClick : item.handleClick
            }>
            {item.icon}
            <Text className="text-[12px] leading-[12px] font-light color text-lm-primary">
              {item.text}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    )
  );
};

export default PopupButtons;
