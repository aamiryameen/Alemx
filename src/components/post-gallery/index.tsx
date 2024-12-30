import React, { useState, useEffect } from 'react';
import {
  Dimensions,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {
  Canvas,
  Image as SkiaImage,
  useImage,
  ColorMatrix,
} from '@shopify/react-native-skia';
import Slider from '@react-native-community/slider';
import { MediaFile } from 'navigation/screens/add-post';
import BrightnessIcon from 'assets/svgs/brightness.svg';
import ContrastIcon from 'assets/svgs/contrast.svg';
import SaturationIcon from 'assets/svgs/saturation.svg';
import ColorIcon from 'assets/svgs/color.svg';
import SharpnessIcon from 'assets/svgs/sharpness.svg';
import AlignIcon from 'assets/svgs/align.svg';

const PostGallery = ({
  photo,
  onSave,
}: {
  photo: MediaFile | null;
  onSave: (updatedPhoto: MediaFile) => void;
}) => {
  const { width } = Dimensions.get('window');
  const [brightness, setBrightness] = useState(1);
  const [contrast, setContrast] = useState(1);
  const [saturation, setSaturation] = useState(1);
  const [sharpness, setSharpness] = useState(0);
  const [rotation, setRotation] = useState(0);
  const [colorHue, setColorHue] = useState(0);
  const [activeFilter, setActiveFilter] = useState<string | null>(null);
  const image = useImage(photo?.uri || '');

  useEffect(() => {
    if (photo) {
      setBrightness(photo.brightness ?? 1);
      setContrast(photo.contrast ?? 1);
      setSaturation(photo.saturation ?? 1);
      setSharpness(photo.sharpness ?? 0);
      setRotation(photo.rotation ?? 0);
      setColorHue(photo.colorHue ?? 0);
    }
  }, [photo]);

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
        //@ts-ignore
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

  const saveChanges = () => {
    if (photo) {
      const updatedPhoto = {
        ...photo,
        brightness,
        contrast,
        saturation,
        sharpness,
        rotation,
        colorHue,
      };
      onSave(updatedPhoto);
    }
  };

  const buttons = [
    {
      icon: (
        <BrightnessIcon
          color={
            activeFilter === 'Brightness' ? 'white' : 'rgba(255, 255, 255, 0.5)'
          }
        />
      ),
      title: 'Brightness',
    },
    {
      icon: (
        <ContrastIcon
          color={
            activeFilter === 'Contrast' ? 'white' : 'rgba(255, 255, 255, 0.5)'
          }
        />
      ),
      title: 'Contrast',
    },
    {
      icon: (
        <SaturationIcon
          color={
            activeFilter === 'Saturation' ? 'white' : 'rgba(255, 255, 255, 0.5)'
          }
        />
      ),
      title: 'Saturation',
    },
    {
      icon: (
        <ColorIcon
          color={
            activeFilter === 'Color' ? 'white' : 'rgba(255, 255, 255, 0.5)'
          }
        />
      ),
      title: 'Color',
    },
    {
      icon: (
        <AlignIcon
          color={
            activeFilter === 'Rotation' ? 'white' : 'rgba(255, 255, 255, 0.5)'
          }
        />
      ),
      title: 'Rotation',
    },
  ];

  return (
    <View className="flex-1 px-4">
      <ScrollView>
        <View className="justify-center items-center overflow-hidden rounded-3xl">
          {image ? (
            <Canvas style={{ width: '100%', height: 324, borderRadius: 24 }}>
              <SkiaImage
                image={image}
                fit="cover"
                rect={{
                  x: 0,
                  y: 0,
                  width: width * 0.95,
                  height: 324,
                }}
                transform={[
                  { translateX: (width * 0.95) / 2 },
                  { translateY: 324 / 2 },
                  { rotate: (rotation * Math.PI) / 180 },
                  { translateX: -(width * 0.95) / 2 },
                  { translateY: -324 / 2 },
                ]}
              />
              <ColorMatrix matrix={applyColorFilters()} />
            </Canvas>
          ) : (
            <Text>Image not loaded</Text>
          )}
        </View>
        <View className="flex flex-wrap flex-row mt-6" style={{ rowGap: 33 }}>
          {buttons.map((filter, index) => (
            <TouchableOpacity
              key={index}
              onPress={() =>
                setActiveFilter(
                  activeFilter === filter.title ? null : filter.title,
                )
              }
              className="w-1/4 p-1 relative flex flex-col items-center">
              {filter.icon}
              <Text
                className={`pt-2 font-inter text-xs font-normal ${
                  activeFilter === filter.title
                    ? 'text-lm-primary'
                    : 'text-gray-5'
                }`}>
                {filter.title}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
        {activeFilter && (
          <View className="mt-6">
            <Text className="font-inter text-sm font-normal text-gray-5 pl-3">
              {activeFilter}
            </Text>
            <Slider
              style={{ width: '100%', height: 40 }}
              minimumValue={activeFilter === 'Rotation' ? 0 : 0}
              maximumValue={
                activeFilter === 'Rotation'
                  ? 360
                  : activeFilter === 'Color'
                  ? 360
                  : 1
              }
              step={
                activeFilter === 'Rotation'
                  ? 1
                  : activeFilter === 'Color'
                  ? 1
                  : 0.1
              }
              value={
                activeFilter === 'Brightness'
                  ? brightness
                  : activeFilter === 'Contrast'
                  ? contrast
                  : activeFilter === 'Saturation'
                  ? saturation
                  : activeFilter === 'Sharpness'
                  ? sharpness
                  : activeFilter === 'Rotation'
                  ? rotation
                  : activeFilter === 'Color'
                  ? colorHue
                  : 0
              }
              onValueChange={value => {
                if (activeFilter === 'Brightness') setBrightness(value);
                if (activeFilter === 'Contrast') setContrast(value);
                if (activeFilter === 'Saturation') setSaturation(value);
                if (activeFilter === 'Sharpness') setSharpness(value);
                if (activeFilter === 'Rotation') setRotation(value);
                if (activeFilter === 'Color') setColorHue(value);
              }}
              minimumTrackTintColor="rgba(154, 35, 55, 1)"
              maximumTrackTintColor="rgba(154, 35, 55, 1)"
              thumbTintColor="rgba(193, 27, 23, 1)"
            />
          </View>
        )}
      </ScrollView>
      <TouchableOpacity
        onPress={saveChanges}
        className="bg-transparent border border-red-1 rounded-lg py-4 fixed bottom-0 mb-3">
        <Text className="text-lm-primary text-center font-inter text-sm font-semibold">
          DONE
        </Text>
      </TouchableOpacity>
    </View>
  );
};

export default PostGallery;
