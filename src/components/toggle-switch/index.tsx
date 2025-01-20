import React, { useEffect, useRef } from 'react';
import { TouchableOpacity, Animated } from 'react-native';

const ToggleSwitch = ({
  value,
  onToggle,
  isLight,
}: {
  value: boolean;
  onToggle: () => void;
  isLight?: boolean;
}) => {
  const animatedValue = useRef(new Animated.Value(value ? 1 : 0)).current;

  useEffect(() => {
    Animated.timing(animatedValue, {
      toValue: value ? 1 : 0,
      duration: 200,
      useNativeDriver: false,
    }).start();
  }, [value]);

  const toggleSwitch = () => {
    onToggle();
  };

  return (
    <TouchableOpacity
      onPress={toggleSwitch}
      className={`w-8 h-5 rounded-full p-0.5 ${
        value ? 'bg-green-1' : isLight ? 'bg-blue-2' : 'bg-blue-3'
      }`}>
      <Animated.View
        style={{
          transform: [
            {
              translateX: animatedValue.interpolate({
                inputRange: [0, 1],
                outputRange: [0, 11.5],
              }),
            },
          ],
        }}
        className="w-4 h-4 rounded-full bg-dark-blue-2"
      />
    </TouchableOpacity>
  );
};

export default ToggleSwitch;
