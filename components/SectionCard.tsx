import React, { ReactNode } from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/lib/useTheme';

interface SectionCardProps {
  title?: string;
  children: ReactNode;
  onPress?: () => void;
  rightAction?: string;
  onRightPress?: () => void;
  style?: object;
}

export function SectionCard({ title, children, onPress, rightAction, onRightPress, style }: SectionCardProps) {
  const theme = useTheme();

  const content = (
    <View style={[styles.card, { backgroundColor: theme.surfaceElevated, borderColor: theme.borderLight }, style]}>
      {title && (
        <View style={styles.header}>
          <Text style={[styles.title, { color: theme.text }]}>{title}</Text>
          {rightAction && (
            <Pressable onPress={onRightPress} hitSlop={8}>
              <Text style={[styles.action, { color: theme.tint }]}>{rightAction}</Text>
            </Pressable>
          )}
        </View>
      )}
      {children}
    </View>
  );

  if (onPress) {
    return <Pressable onPress={onPress}>{content}</Pressable>;
  }
  return content;
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  title: {
    fontSize: 15,
    fontFamily: 'Outfit_600SemiBold',
  },
  action: {
    fontSize: 13,
    fontFamily: 'Outfit_500Medium',
  },
});
