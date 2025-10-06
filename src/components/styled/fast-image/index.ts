import { cssInterop } from 'nativewind';
import FastImage from 'react-native-fast-image';

const StyledFastImage = cssInterop(FastImage, {
    className: 'style', // maps Tailwind className to style prop
  });

export default StyledFastImage;
