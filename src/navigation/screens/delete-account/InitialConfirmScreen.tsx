import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

interface InitialConfirmScreenProps {
  onContinue: () => void;
}

const InitialConfirmScreen: React.FC<InitialConfirmScreenProps> = ({ onContinue }) => {
  return (
    <SafeAreaView style={styles.safeArea} edges={['bottom', 'left', 'right']}>
      <View style={styles.container}>
        <View style={styles.content}>
          <Text style={styles.title}>
            Are you sure you want to delete your account?
          </Text>
    
          <Text style={styles.description}>
            Once you delete your account, it cannot be undone. All your data will be
            permanently erased from this app including your profile information,
            preferences, saved content, and any activity history.
          </Text>
    
          <Text style={styles.description}>
            We're sad to see you go, but we understand that sometimes it's
            necessary. Please take a moment to consider the consequences before
            proceeding.
          </Text>
        </View>
    
        <View style={styles.buttonContainer}>
          <TouchableOpacity
            onPress={onContinue}
            style={styles.button}
          >
            <Text style={styles.buttonText}>Yes, continue</Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#191B2A',
  },
  container: {
    flex: 1,
    paddingTop: 24,
    paddingHorizontal: 20,
  },
  content: {
    flex: 1,
  },
  title: {
    color: '#D1D5DB',
    textAlign: 'left',
    marginBottom: 24,
    fontSize: 20,
    fontWeight: '600',
  },
  description: {
    color: '#9CA3AF',
    lineHeight: 24,
    marginBottom: 16,
    fontSize: 16,
  },
  buttonContainer: {
    paddingBottom: 32,
  },
  button: {
    borderRadius: 8,
    padding: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#d5334d',
  },
  buttonText: {
    color: '#FFFFFF',
    fontFamily: 'serif',
  },
});

export default InitialConfirmScreen;
