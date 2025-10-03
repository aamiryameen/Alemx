import React, { useCallback } from 'react';
import { View, Text, ScrollView, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { WebView } from 'react-native-webview';
import type { MyProfileStackScreenProps } from 'types/navigation';

import ScreenHeader from 'components/screen-header';
import { usePrivacyPolicy } from 'services/privacy/use-privacy-policy';

const PrivacyPolicyScreen: React.FC = () => {
  const navigation = useNavigation<MyProfileStackScreenProps<'PrivacyPolicy'>['navigation']>();
  const { data: privacyPolicyData, isLoading, error } = usePrivacyPolicy();

  const handleBack = useCallback(() => {
    navigation.goBack();
  }, [navigation]);

  // Console logging for debugging
  console.log('🔍 Privacy Policy Screen - isLoading:', isLoading);
  console.log('🔍 Privacy Policy Screen - error:', error);
  console.log('🔍 Privacy Policy Screen - data:', privacyPolicyData);

  if (isLoading) {
    return (
      <SafeAreaView className="flex-1 bg-dark-blue" edges={['bottom', 'left', 'right']}>
        <ScreenHeader
          title="Privacy Policy"
          customHandle={handleBack}
          textContainerStyles="ml-20"
          textStyles="text-lg font-bold"
        />
        <View className="flex-1 justify-center items-center">
          <ActivityIndicator size="large" color="#EF3A58" />
          <Text className="text-white mt-4">Loading privacy policy...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (error) {
    return (
      <SafeAreaView className="flex-1 bg-dark-blue" edges={['bottom', 'left', 'right']}>
        <ScreenHeader
          title="Privacy Policy"
          customHandle={handleBack}
          textContainerStyles="ml-20"
          textStyles="text-lg font-bold"
        />
        <View className="flex-1 justify-center items-center px-4">
          <Text className="text-red-500 text-center text-lg font-semibold mb-2">
            Error Loading Privacy Policy
          </Text>
          <Text className="text-gray-300 text-center">
            Unable to load privacy policy content. Please try again later.
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  // Handle different response formats
  let htmlContent = '';
  let lastUpdated = '';

  if (privacyPolicyData) {
    console.log('📄 Processing privacy policy data...');
    
    // Check if data is directly in response or nested in data property
    if (typeof privacyPolicyData === 'string') {
      htmlContent = privacyPolicyData;
      console.log('📄 Direct string content found');
    } else if (privacyPolicyData.data) {
      if (typeof privacyPolicyData.data === 'string') {
        htmlContent = privacyPolicyData.data;
        console.log('📄 String content in data property');
      } else if (privacyPolicyData.data.content) {
        htmlContent = privacyPolicyData.data.content;
        lastUpdated = privacyPolicyData.data.last_updated || '';
        console.log('📄 Content in data.content property');
      } else {
        htmlContent = JSON.stringify(privacyPolicyData.data, null, 2);
        console.log('📄 Converting data to JSON string');
      }
    } else {
      htmlContent = JSON.stringify(privacyPolicyData, null, 2);
      console.log('📄 Converting entire response to JSON string');
    }
    
    console.log('📄 Final HTML content length:', htmlContent.length);
    console.log('📄 HTML content preview:', htmlContent.substring(0, 200) + '...');
  }

  // Create HTML with dark theme styling
  const styledHtml = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <style>
        body {
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
          background-color: #1A1D29;
          color: #FFFFFF;
          margin: 0;
          padding: 20px;
          line-height: 1.6;
        }
        h1, h2, h3, h4, h5, h6 {
          color: #FFFFFF;
          margin-top: 24px;
          margin-bottom: 12px;
        }
        h1 { font-size: 24px; font-weight: bold; }
        h2 { font-size: 20px; font-weight: bold; }
        h3 { font-size: 18px; font-weight: bold; }
        p {
          margin-bottom: 16px;
          color: #D1D5DB;
        }
        ul, ol {
          margin-bottom: 16px;
          padding-left: 20px;
        }
        li {
          margin-bottom: 8px;
          color: #D1D5DB;
        }
        strong, b {
          color: #FFFFFF;
          font-weight: bold;
        }
        a {
          color: #EF3A58;
          text-decoration: none;
        }
        a:hover {
          text-decoration: underline;
        }
        .last-updated {
          margin-top: 32px;
          padding-top: 20px;
          border-top: 1px solid #374151;
          color: #9CA3AF;
          font-size: 14px;
        }
        pre {
          background-color: #374151;
          padding: 16px;
          border-radius: 8px;
          overflow-x: auto;
          color: #D1D5DB;
        }
      </style>
    </head>
    <body>
      ${htmlContent || '<p>No content available</p>'}
      ${lastUpdated ? `<div class="last-updated">Last Updated: ${new Date(lastUpdated).toLocaleDateString()}</div>` : ''}
    </body>
    </html>
  `;

  return (
    <SafeAreaView className="flex-1 bg-dark-blue" edges={['bottom', 'left', 'right']}>
      <ScreenHeader
        title="Privacy Policy"
        customHandle={handleBack}
        textContainerStyles="ml-20"
        textStyles="text-lg font-bold"
      />

      <View className="flex-1">
        <WebView
          source={{ html: styledHtml }}
          style={{ flex: 1 }}
          showsVerticalScrollIndicator={true}
          showsHorizontalScrollIndicator={false}
          javaScriptEnabled={true}
          domStorageEnabled={true}
          startInLoadingState={true}
          renderLoading={() => (
            <View className="flex-1 justify-center items-center bg-dark-blue">
              <ActivityIndicator size="large" color="#EF3A58" />
              <Text className="text-white mt-4">Loading privacy policy...</Text>
            </View>
          )}
        />
      </View>
    </SafeAreaView>
  );
};

export default PrivacyPolicyScreen;
