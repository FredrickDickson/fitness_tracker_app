import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useTheme } from '@/lib/useTheme';

interface MetricCardProps {
  label: string;
  value: string;
  unit?: string;
  delta?: string;
  deltaPositive?: boolean;
}

export function MetricCard({ label, value, unit, delta, deltaPositive }: MetricCardProps) {
  const theme = useTheme();

  return (
    <View style={[styles.card, { backgroundColor: theme.surfaceElevated, borderColor: theme.border }]}>
      <Text style={[styles.label, { color: theme.textSecondary }]}>{label}</Text>
      <View style={styles.valueRow}>
        <Text style={[styles.value, { color: theme.text }]}>{value}</Text>
        {unit && <Text style={[styles.unit, { color: theme.textTertiary }]}>{unit}</Text>}
      </View>
      {delta && (
        <Text style={[styles.delta, { color: deltaPositive ? theme.success : theme.accent }]}>
          {delta}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 14,
    borderWidth: 1,
    minWidth: 90,
  },
  label: {
    fontSize: 11,
    fontFamily: 'Outfit_400Regular',
    marginBottom: 4,
    textTransform: 'uppercase' as const,
    letterSpacing: 0.5,
  },
  valueRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 2,
  },
  value: {
    fontSize: 22,
    fontFamily: 'Outfit_700Bold',
  },
  unit: {
    fontSize: 12,
    fontFamily: 'Outfit_400Regular',
  },
  delta: {
    fontSize: 11,
    fontFamily: 'Outfit_500Medium',
    marginTop: 2,
  },
});
