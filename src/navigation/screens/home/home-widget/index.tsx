import React from 'react';
import { Pressable, PressableProps, View } from 'react-native';
import type { SvgProps } from 'react-native-svg';

import { COLORS } from 'lib/colors';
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
        bg-secondary-bg flex-1 overflow-hidden rounded-[20px] border border-brdr-primary-lm -z-0
        ${className}
      `}
      {...rest}
    >
      <View className='flex-1 p-5'>
        <View className='flex-row items-center justify-between mb-3'>
          <TextPrimary className='text-lg font-int-semibold uppercase mr-2 top-[1px]'>
            {title}
          </TextPrimary>
          <Icon width={30} height={30} stroke={COLORS.txtDmPrimary} />
          {/* <DotsIcon width={18} height={18} /> */}
        </View>
      {children}
      </View>
    </Pressable>
  );
}

export default HomeWidget;
