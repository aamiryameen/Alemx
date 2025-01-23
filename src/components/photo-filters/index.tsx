import React from 'react';
import { Dimensions, View } from 'react-native';
import {
  Canvas,
  Image as SkiaImage,
  useImage,
  ColorMatrix,
} from '@shopify/react-native-skia';
import LoadingModal from 'components/modals/loading';
import { MediaFile } from 'navigation/screens/add-post';

interface ImageWithFiltersProps {
  photo: MediaFile | null;
  brightness: number;
  contrast: number;
  saturation: number;
  sharpness: number;
  rotation: number;
  colorHue: number;
  height: number;
  minHeight?: number;
}

const ImageWithFilters: React.FC<ImageWithFiltersProps> = ({
  photo,
  brightness,
  contrast,
  saturation,
  sharpness,
  rotation,
  colorHue,
  height,
  minHeight,
}) => {
  const { width } = Dimensions.get('window');
  const image = useImage(photo?.uri || '');
  const finalHeight = minHeight ? Math.max(height, minHeight) : height;

  const applyColorFilters = () => {
    const brightnessMatrix = [
      brightness,
      0,
      0,
      0,
      0,
      0,
      brightness,
      0,
      0,
      0,
      0,
      0,
      brightness,
      0,
      0,
      0,
      0,
      0,
      1,
      0,
    ];

    const contrastMatrix = [
      contrast,
      0,
      0,
      0,
      -(0.5 * contrast) + 0.5,
      0,
      contrast,
      0,
      0,
      -(0.5 * contrast) + 0.5,
      0,
      0,
      contrast,
      0,
      -(0.5 * contrast) + 0.5,
      0,
      0,
      0,
      1,
      0,
    ];

    const saturationMatrix = [
      0.213 + 0.787 * saturation,
      0.715 - 0.715 * saturation,
      0.072 - 0.072 * saturation,
      0,
      0,
      0.213 - 0.213 * saturation,
      0.715 + 0.285 * saturation,
      0.072 - 0.072 * saturation,
      0,
      0,
      0.213 - 0.213 * saturation,
      0.715 - 0.715 * saturation,
      0.072 + 0.928 * saturation,
      0,
      0,
      0,
      0,
      0,
      1,
      0,
    ];

    const hueRotationMatrix = applyHueRotation(colorHue);

    const combinedMatrix = multiplyMatrices(
      multiplyMatrices(brightnessMatrix, contrastMatrix),
      multiplyMatrices(saturationMatrix, hueRotationMatrix),
    );

    return combinedMatrix;
  };

  const applyHueRotation = (hueDegrees: number): number[] => {
    const hue = (hueDegrees * Math.PI) / 180;
    const cosH = Math.cos(hue);
    const sinH = Math.sin(hue);

    return [
      0.213 + cosH * 0.787 - sinH * 0.213,
      0.715 - cosH * 0.715 - sinH * 0.715,
      0.072 - cosH * 0.072 + sinH * 0.928,
      0,
      0,
      0.213 - cosH * 0.213 + sinH * 0.143,
      0.715 + cosH * 0.285 + sinH * 0.14,
      0.072 - cosH * 0.072 - sinH * 0.283,
      0,
      0,
      0.213 - cosH * 0.213 - sinH * 0.787,
      0.715 - cosH * 0.715 + sinH * 0.715,
      0.072 + cosH * 0.928 + sinH * 0.072,
      0,
      0,
      0,
      0,
      0,
      1,
      0,
    ];
  };

  const multiplyMatrices = (a: number[], b: number[]): number[] => {
    const result = new Array(20).fill(0);
    for (let row = 0; row < 4; row++) {
      for (let col = 0; col < 5; col++) {
        result[row * 5 + col] =
          //@ts-ignore
          a[row * 5 + 0] * b[col + 0] +
          //@ts-ignore
          a[row * 5 + 1] * b[col + 5] +
          //@ts-ignore
          a[row * 5 + 2] * b[col + 10] +
          //@ts-ignore
          a[row * 5 + 3] * b[col + 15] +
          //@ts-ignore
          (col === 4 ? a[row * 5 + 4] : 0);
      }
    }
    return result;
  };

  return (
    <View className="justify-center items-center overflow-hidden rounded-3xl">
      {image && (
        <Canvas
          style={{ width: '100%', height: finalHeight, borderRadius: 24 }}>
          <SkiaImage
            image={image}
            fit="cover"
            rect={{
              x: 0,
              y: 0,
              width: width * 0.95,
              height: finalHeight,
            }}
            transform={[
              { translateX: (width * 0.95) / 2 },
              { translateY: finalHeight / 2 },
              { rotate: (rotation * Math.PI) / 180 },
              { translateX: -(width * 0.95) / 2 },
              { translateY: -finalHeight / 2 },
            ]}
          />
          <ColorMatrix matrix={applyColorFilters()} />
        </Canvas>
      )}
    </View>
  );
};

export default ImageWithFilters;
