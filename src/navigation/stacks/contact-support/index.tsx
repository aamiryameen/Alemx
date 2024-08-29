import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import ScreenHeader from 'components/screen-header';
import GalleryScreen from 'navigation/screens/gallery';
import ContactFormScreen from 'navigation/screens/contact-form';
import type { ContactSupportStackParamList } from 'types/navigation';


const Stack = createNativeStackNavigator<ContactSupportStackParamList>();

function ContactSupportStack() {
  return (
    <Stack.Navigator initialRouteName='ContactForm'>
      <Stack.Screen
        name='ContactForm'
        component={ContactFormScreen}
        options={{
          header: () => <ScreenHeader title='Contact Support' />,
        }}
      />
      <Stack.Screen
        name='ImageGallery'
        component={GalleryScreen}
        options={{
          animation: 'fade',
          gestureEnabled: false,
          headerShown: false,
        }}
      />
    </Stack.Navigator>
  );
}

export default ContactSupportStack;
