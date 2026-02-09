import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useTheme } from '@/lib/useTheme';

interface ProgressBarProps {
  label: string;
  current: number;
  target: number;
  color?: string;
  unit?: string;
}

export function ProgressBar({ label, current, target, color, unit }: ProgressBarProps) {
  const theme = useTheme();
  const progress = Math.min(current / target, 1);
  const barColor = color || theme.tint;

  return (
    <View style={styles.container}>
      <View style={styles.labelRow}>
        <Text style={[styles.label, { color: theme.textSecondary }]}>{label}</Text>
        <Text style={[styles.values, { color: theme.text }]}>
          {current}{unit ? unit : ''} / {target}{unit ? unit : ''}
        </Text>
      </View>
      <View style={[styles.track, { backgroundColor: theme.surfaceHighlight }]}>
        <View style={[styles.fill, { width: `${progress * 100}%`, backgroundColor: barColor }]} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 6,
  },
  labelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  label: {
    fontSize: 13,
    fontFamily: 'Outfit_500Medium',
  },
  values: {
    fontSize: 12,
    fontFamily: 'Outfit_500Medium',
  },
  track: {
    height: 6,
    borderRadius: 3,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: 3,
  },
});
