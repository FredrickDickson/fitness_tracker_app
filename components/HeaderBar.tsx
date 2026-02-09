import React from 'react';
import { View, Text, Pressable, StyleSheet, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '@/lib/useTheme';

interface HeaderBarProps {
  title: string;
  rightIcon?: keyof typeof Ionicons.glyphMap;
  rightLabel?: string;
  onLeftPress?: () => void;
  onRightPress?: () => void;
}

export function HeaderBar({ title, rightIcon, rightLabel, onLeftPress, onRightPress }: HeaderBarProps) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const topPad = Platform.OS === 'web' ? 67 : insets.top;

  return (
    <View style={[styles.container, { paddingTop: topPad, backgroundColor: theme.background }]}>
      <View style={styles.row}>
        <Pressable onPress={onLeftPress} style={styles.iconBtn} hitSlop={8}>
          <Ionicons name="person-circle-outline" size={28} color={theme.text} />
        </Pressable>
        <Text style={[styles.title, { color: theme.text }]} numberOfLines={1}>{title}</Text>
        {rightIcon || rightLabel ? (
          <Pressable onPress={onRightPress} style={styles.rightBtn} hitSlop={8}>
            {rightIcon && <Ionicons name={rightIcon} size={18} color={theme.tint} />}
            {rightLabel && <Text style={[styles.rightLabel, { color: theme.tint }]}>{rightLabel}</Text>}
          </Pressable>
        ) : <View style={{ width: 40 }} />}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingBottom: 8,
    paddingHorizontal: 16,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    height: 44,
  },
  iconBtn: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: 17,
    fontFamily: 'Outfit_600SemiBold',
    flex: 1,
    textAlign: 'center',
  },
  rightBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  rightLabel: {
    fontSize: 13,
    fontFamily: 'Outfit_600SemiBold',
  },
});
