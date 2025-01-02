import { MediaFile } from 'navigation/screens/add-post';
import React from 'react';
import {
  View,
  Button,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
} from 'react-native';
import SuccessIcon from 'assets/svgs/success.svg';

const GalleryViewer = ({
  media,
  st,
  handle,
  activePhoto,
}: {
  media: MediaFile[];
  st: string;
  handle: (value: MediaFile) => void;
  activePhoto: MediaFile | null;
}) => {
  return (
    <View className={`mx-4 ${st}`}>
      <Text className="text-sm font-inter font-normal text-gray-5 mb-2">
        Media
      </Text>
      {media.length > 0 && (
        <View className="flex flex-wrap flex-row mt-2">
          {media.map((item, index) => (
            <TouchableOpacity
              key={index}
              className="w-1/3 h-[112px] p-1 relative"
              onPress={() => handle(item)}>
              <Image
                source={{ uri: item.uri }}
                className="w-full h-full object-cover rounded"
              />
              {activePhoto?.id === item?.id ? (
                <View className="absolute w-6 h-6 rounded-full top-2 right-2 border border-lm-primary">
                  <SuccessIcon />
                </View>
              ) : (
                <View className="absolute w-6 h-6 rounded-full top-2 right-2 border border-lm-primary"></View>
              )}
            </TouchableOpacity>
          ))}
        </View>
      )}
    </View>
  );
};

export default GalleryViewer;
