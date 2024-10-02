const { mergeConfig } = require("@react-native/metro-config");
const { getDefaultConfig } = require("expo/metro-config");


const defaultConfig = getDefaultConfig(__dirname);
const { assetExts, sourceExts } = defaultConfig.resolver;

/**
 * Metro configuration
 * https://reactnative.dev/docs/metro
 *
 * @type {import('metro-config').MetroConfig}
 */
const config = {
  transformer: {
    babelTransformerPath: require.resolve("react-native-svg-transformer/expo"),
    assetPlugins: ["expo-asset/tools/hashAssetFiles"],
  },
  resolver: {
    assetExts: [
      "tflite",
      "png",
      "jpg",
      "jpeg",
      "webp",
      "html",
      "bin",
      "json",
    ],
    sourceExts: [
      ...sourceExts,
      "svg",
      "json",
      "webview"
    ]
  },
};

module.exports = mergeConfig(defaultConfig, config);
