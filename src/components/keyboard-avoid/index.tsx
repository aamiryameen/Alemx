import React, { useCallback } from 'react';
import { ScrollView, ScrollViewProps, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { AvoidSoftInput } from 'react-native-avoid-softinput';


function KeyboardAvoid({ children, ...rest }: ScrollViewProps) {
  const onFocusEffect = useCallback(() => {
    // AvoidSoftInput.setShouldMimicIOSBehavior(true);
    AvoidSoftInput.setEnabled(true);
    AvoidSoftInput.setHideAnimationDuration(0);
    AvoidSoftInput.setShowAnimationDuration(0);

    return () => {
      AvoidSoftInput.setEnabled(false);
      // AvoidSoftInput.setShouldMimicIOSBehavior(false);
    };
  }, []);

  useFocusEffect(onFocusEffect);

  return (
    <View
      className='relative flex-1 items-center justify-center self-stretch'
    >
      <ScrollView
        bounces={false}
        overScrollMode='always'
        className='self-stretch'
        showsVerticalScrollIndicator={false}
        contentInsetAdjustmentBehavior='automatic'
        contentContainerStyle={{ alignSelf: 'stretch', flexGrow: 1 }}
        {...rest}
      >
        {children}
      </ScrollView>
    </View>
  );
}

export default KeyboardAvoid;
