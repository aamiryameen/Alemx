import React from 'react';
import { Pressable, PressableProps, View } from 'react-native';
import type { SvgProps } from 'react-native-svg';

import TextPrimary from 'components/typography/text-primary';
// import DotsIcon from 'assets/svgs/dots-horizontal.svg';


interface Props extends PressableProps {
  Icon: React.FC<SvgProps>;
  title: string;
  children?: React.ReactNode;
}

function HomeWidget({ className, Icon, title, children, ...rest }: Props) {
  return (
    <Pressable
      className={`
        bg-secondary-bg flex-1 overflow-hidden rounded-[20px] -z-0
        ${className}
      `}
      {...rest}
    >
      <View className='flex-1 px-3 my-5'>
        <View className='flex-row items-center mb-3'>
          <Icon width={12} height={12} />
          <TextPrimary className='flex-1 text-sm font-int-medium ml-2 top-[1px]'>
            {title}
          </TextPrimary>
          {/* <DotsIcon width={18} height={18} /> */}
        </View>
      {children}
      </View>
    </Pressable>
  );
}

export default HomeWidget;
