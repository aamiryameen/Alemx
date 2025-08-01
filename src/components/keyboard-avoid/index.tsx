import React, { useCallback } from 'react';
import { ScrollView, ScrollViewProps, View, Platform } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { AvoidSoftInput } from 'react-native-avoid-softinput';

function KeyboardAvoid({ children, ...rest }: ScrollViewProps) {
  const onFocusEffect = useCallback(() => {
    if (Platform.OS === 'ios') {
      AvoidSoftInput.setEnabled(true);
      AvoidSoftInput.setShouldMimicIOSBehavior(true);
      AvoidSoftInput.setHideAnimationDuration(250);
      AvoidSoftInput.setShowAnimationDuration(250);
    } else {
      AvoidSoftInput.setEnabled(true);
      AvoidSoftInput.setHideAnimationDuration(0);
      AvoidSoftInput.setShowAnimationDuration(0);
    }

    return () => {
      AvoidSoftInput.setEnabled(false);
    };
  }, []);

  useFocusEffect(onFocusEffect);

  return (
    <View className='relative flex-1 items-center justify-center self-stretch'>
      <ScrollView
        bounces={false}
        overScrollMode='always'
        className='self-stretch'
        showsVerticalScrollIndicator={false}
        contentInsetAdjustmentBehavior={
          Platform.OS === 'ios' ? 'never' : 'automatic'
        }
        contentContainerStyle={{
          alignSelf: 'stretch',
          flexGrow: 1,
          paddingBottom: Platform.OS === 'ios' ? 20 : 0
        }}
        keyboardShouldPersistTaps='handled'
        {...rest}>
        {children}
      </ScrollView>
    </View>
  );
}

export default KeyboardAvoid;
