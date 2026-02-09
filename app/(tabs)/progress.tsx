import React, { useState, useMemo } from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '@/lib/useTheme';
import { useApp } from '@/lib/AppContext';
import { HeaderBar } from '@/components/HeaderBar';
import { SectionCard } from '@/components/SectionCard';
import { MetricCard } from '@/components/MetricCard';
import { ProfileDrawer } from '@/components/ProfileDrawer';

function MiniChart({ data, color, height = 60 }: { data: number[]; color: string; height?: number }) {
  const theme = useTheme();
  if (data.length === 0) return null;

  const min = Math.min(...data);
  const max = Math.max(...data);
  const range = max - min || 1;

  return (
    <View style={[chartStyles.container, { height }]}>
      {data.map((val, i) => {
        const h = ((val - min) / range) * (height - 10) + 10;
        return (
          <View
            key={i}
            style={[
              chartStyles.bar,
              {
                height: h,
                backgroundColor: i === 0 ? color : `${color}88`,
                borderRadius: 3,
              },
            ]}
          />
        );
      })}
    </View>
  );
}

const chartStyles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 4,
    paddingTop: 4,
  },
  bar: {
    flex: 1,
    minWidth: 6,
  },
});

export default function ProgressScreen() {
  const theme = useTheme();
  const { snapshots, target, workouts, todayMeals } = useApp();
  const [showProfile, setShowProfile] = useState(false);

  const weightData = useMemo(() => snapshots.map(s => s.weight).reverse(), [snapshots]);
  const bfData = useMemo(() => snapshots.map(s => s.bodyFat).reverse(), [snapshots]);
  const waistData = useMemo(() => snapshots.map(s => s.waist).reverse(), [snapshots]);

  const current = snapshots[0];
  const oldest = snapshots[snapshots.length - 1];
  const completedWorkouts = workouts.filter(w => w.completed).length;

  const loggingDays = 5;

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <HeaderBar
        title="Progress"
        rightIcon="add-circle-outline"
        rightLabel="Check-in"
        onLeftPress={() => setShowProfile(true)}
      />
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scroll}
        contentInsetAdjustmentBehavior="automatic"
      >
        <SectionCard>
          <LinearGradient
            colors={[theme.tintDim, 'transparent']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.projectionGradient}
          >
            <Ionicons name="analytics-outline" size={24} color={theme.tint} />
            <Text style={[styles.projectionTitle, { color: theme.text }]}>Projection</Text>
            <Text style={[styles.projectionValue, { color: theme.tint }]}>
              At current trend: target by{' '}
              {new Date(Date.now() + target.timelineWeeks * 7 * 86400000).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}
            </Text>
          </LinearGradient>
        </SectionCard>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.metricsRow}>
          <MetricCard
            label="Weight"
            value={current?.weight.toString() || '--'}
            unit="kg"
            delta={current && oldest ? `${(current.weight - oldest.weight).toFixed(1)} kg` : undefined}
            deltaPositive={current && oldest ? current.weight < oldest.weight : undefined}
          />
          <MetricCard
            label="Body Fat"
            value={current?.bodyFat.toString() || '--'}
            unit="%"
            delta={current && oldest ? `${(current.bodyFat - oldest.bodyFat).toFixed(1)}%` : undefined}
            deltaPositive={current && oldest ? current.bodyFat < oldest.bodyFat : undefined}
          />
          <MetricCard
            label="Waist"
            value={current?.waist.toString() || '--'}
            unit="cm"
            delta={current && oldest ? `${(current.waist - oldest.waist).toFixed(0)} cm` : undefined}
            deltaPositive={current && oldest ? current.waist < oldest.waist : undefined}
          />
        </ScrollView>

        <SectionCard title="Weight Trend">
          <MiniChart data={weightData} color={theme.tint} height={70} />
          <View style={styles.chartLabels}>
            {snapshots.slice().reverse().map((s, i) => (
              <Text key={i} style={[styles.chartLabel, { color: theme.textTertiary }]}>
                {new Date(s.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
              </Text>
            ))}
          </View>
        </SectionCard>

        <SectionCard title="Body Fat Trend">
          <MiniChart data={bfData} color={theme.accent} height={70} />
          <View style={styles.chartLabels}>
            {snapshots.slice().reverse().map((s, i) => (
              <Text key={i} style={[styles.chartLabel, { color: theme.textTertiary }]}>
                {new Date(s.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
              </Text>
            ))}
          </View>
        </SectionCard>

        <SectionCard title="Waist Trend">
          <MiniChart data={waistData} color={theme.warning} height={70} />
          <View style={styles.chartLabels}>
            {snapshots.slice().reverse().map((s, i) => (
              <Text key={i} style={[styles.chartLabel, { color: theme.textTertiary }]}>
                {new Date(s.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
              </Text>
            ))}
          </View>
        </SectionCard>

        <SectionCard title="Snapshot Gallery">
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.galleryRow}>
            {snapshots.map((snap, i) => (
              <View key={snap.id} style={[styles.galleryItem, { backgroundColor: theme.surfaceHighlight }]}>
                <Ionicons name="body-outline" size={28} color={theme.textTertiary} />
                <Text style={[styles.galleryDate, { color: theme.textSecondary }]}>
                  {new Date(snap.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                </Text>
                <Text style={[styles.galleryWeight, { color: theme.text }]}>{snap.weight}kg</Text>
              </View>
            ))}
            <Pressable style={[styles.galleryAdd, { borderColor: theme.border }]}>
              <Ionicons name="add" size={24} color={theme.tint} />
            </Pressable>
          </ScrollView>
        </SectionCard>

        <SectionCard title="Compliance">
          <View style={styles.complianceRow}>
            <View style={[styles.complianceItem, { backgroundColor: theme.surfaceHighlight }]}>
              <Ionicons name="barbell-outline" size={20} color={theme.tint} />
              <Text style={[styles.complianceValue, { color: theme.text }]}>{completedWorkouts}/4</Text>
              <Text style={[styles.complianceLabel, { color: theme.textSecondary }]}>Workouts/wk</Text>
            </View>
            <View style={[styles.complianceItem, { backgroundColor: theme.surfaceHighlight }]}>
              <Ionicons name="flame-outline" size={20} color={theme.accent} />
              <Text style={[styles.complianceValue, { color: theme.text }]}>{loggingDays}</Text>
              <Text style={[styles.complianceLabel, { color: theme.textSecondary }]}>Day streak</Text>
            </View>
            <View style={[styles.complianceItem, { backgroundColor: theme.surfaceHighlight }]}>
              <Ionicons name="restaurant-outline" size={20} color={theme.warning} />
              <Text style={[styles.complianceValue, { color: theme.text }]}>{todayMeals.length}</Text>
              <Text style={[styles.complianceLabel, { color: theme.textSecondary }]}>Meals today</Text>
            </View>
          </View>
        </SectionCard>

        <View style={{ height: 100 }} />
      </ScrollView>
      <ProfileDrawer visible={showProfile} onClose={() => setShowProfile(false)} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: { paddingHorizontal: 16, gap: 14 },
  projectionGradient: {
    marginHorizontal: -16,
    marginVertical: -16,
    padding: 20,
    borderRadius: 14,
    gap: 8,
  },
  projectionTitle: {
    fontSize: 18,
    fontFamily: 'Outfit_700Bold',
  },
  projectionValue: {
    fontSize: 14,
    fontFamily: 'Outfit_500Medium',
  },
  metricsRow: {
    gap: 10,
    paddingVertical: 2,
  },
  chartLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 6,
  },
  chartLabel: {
    fontSize: 10,
    fontFamily: 'Outfit_400Regular',
  },
  galleryRow: {
    gap: 10,
  },
  galleryItem: {
    width: 80,
    height: 100,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  galleryDate: {
    fontSize: 10,
    fontFamily: 'Outfit_400Regular',
  },
  galleryWeight: {
    fontSize: 12,
    fontFamily: 'Outfit_600SemiBold',
  },
  galleryAdd: {
    width: 80,
    height: 100,
    borderRadius: 12,
    borderWidth: 1.5,
    borderStyle: 'dashed' as const,
    alignItems: 'center',
    justifyContent: 'center',
  },
  complianceRow: {
    flexDirection: 'row',
    gap: 10,
  },
  complianceItem: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 14,
    borderRadius: 12,
    gap: 4,
  },
  complianceValue: {
    fontSize: 20,
    fontFamily: 'Outfit_700Bold',
  },
  complianceLabel: {
    fontSize: 11,
    fontFamily: 'Outfit_400Regular',
    textAlign: 'center',
  },
});
