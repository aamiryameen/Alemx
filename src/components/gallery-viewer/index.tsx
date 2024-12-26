import {MediaFile} from 'navigation/screens/add-post';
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

const GalleryViewer = ({media, st}: {media: MediaFile[]; st: string}) => {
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
              className="w-1/3 h-[112px] p-1 relative">
              <Image
                source={{uri: item.uri}}
                className="w-full h-full object-cover rounded"
              />
              <View className="absolute w-6 h-6 rounded-full top-2 right-2 border border-lm-primary"></View>
            </TouchableOpacity>
          ))}
        </View>
      )}
    </View>
  );
};

export default GalleryViewer;
