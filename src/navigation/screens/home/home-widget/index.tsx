import React from 'react';
import { View, ViewProps } from 'react-native';
import type { SvgProps } from 'react-native-svg';

import TextSecondary from 'components/typography/text-secondary';
import DotsIcon from '../../../../../assets/svgs/dots-horizontal.svg';


interface Props extends ViewProps {
  Icon: React.FC<SvgProps>;
  title: string;
  children?: React.ReactNode;
}

function HomeWidget({ className, Icon, title, children }: Props) {
  return (
    <View
      className={`
        bg-dm-primary flex-1 p-4 h-[145px] overflow-hidden rounded-[20px] -z-0
        ${className}
      `}
    >
      <View className='flex-row items-center mb-3'>
        <Icon width={12} height={12} />
        <TextSecondary className='flex-1 text-sm font-sf-medium ml-2 top-[1px]'>
          {title}
        </TextSecondary>
        <DotsIcon width={18} height={18} />
      </View>
      {children}
    </View>
  );
}

export default HomeWidget;
