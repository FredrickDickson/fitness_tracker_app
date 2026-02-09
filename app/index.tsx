import React, { useEffect } from 'react';
import { View, ActivityIndicator, StyleSheet } from 'react-native';
import { router } from 'expo-router';
import { useApp } from '@/lib/AppContext';
import { useTheme } from '@/lib/useTheme';

export default function IndexScreen() {
  const { onboardingComplete, isLoading } = useApp();
  const theme = useTheme();

  useEffect(() => {
    if (!isLoading) {
      if (onboardingComplete) {
        router.replace('/(tabs)/twin');
      } else {
        router.replace('/onboarding');
      }
    }
  }, [isLoading, onboardingComplete]);

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <ActivityIndicator size="large" color={theme.tint} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
