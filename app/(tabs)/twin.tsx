import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '@/lib/useTheme';
import { useApp } from '@/lib/AppContext';
import { HeaderBar } from '@/components/HeaderBar';
import { MetricCard } from '@/components/MetricCard';
import { SectionCard } from '@/components/SectionCard';
import { ProfileDrawer } from '@/components/ProfileDrawer';

export default function TwinScreen() {
  const theme = useTheme();
  const { currentSnapshot, snapshots, target } = useApp();
  const [showProfile, setShowProfile] = useState(false);
  const [viewMode, setViewMode] = useState<'current' | 'target' | 'split'>('current');
  const [snapshotIdx, setSnapshotIdx] = useState(0);

  const snap = snapshots[snapshotIdx] || currentSnapshot;
  const snapDate = snap ? new Date(snap.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : '';

  const deltaWeight = snap && snapshots.length > 1 ? (snap.weight - snapshots[snapshots.length - 1].weight).toFixed(1) : null;
  const deltaBF = snap && snapshots.length > 1 ? (snap.bodyFat - snapshots[snapshots.length - 1].bodyFat).toFixed(1) : null;

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <HeaderBar
        title="Twin"
        rightIcon="add-circle-outline"
        rightLabel="Capture"
        onLeftPress={() => setShowProfile(true)}
      />
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scroll}
        contentInsetAdjustmentBehavior="automatic"
      >
        <View style={[styles.snapshotSelector, { borderColor: theme.border }]}>
          <Pressable
            onPress={() => setSnapshotIdx(Math.min(snapshotIdx + 1, snapshots.length - 1))}
            hitSlop={8}
          >
            <Ionicons name="chevron-back" size={20} color={snapshotIdx < snapshots.length - 1 ? theme.text : theme.textTertiary} />
          </Pressable>
          <Text style={[styles.dateText, { color: theme.text }]}>{snapDate}</Text>
          <Pressable onPress={() => setSnapshotIdx(Math.max(snapshotIdx - 1, 0))} hitSlop={8}>
            <Ionicons name="chevron-forward" size={20} color={snapshotIdx > 0 ? theme.text : theme.textTertiary} />
          </Pressable>
        </View>

        <View style={[styles.viewerContainer, { backgroundColor: theme.surfaceElevated, borderColor: theme.borderLight }]}>
          <LinearGradient
            colors={[theme.tintDim, theme.surfaceElevated, theme.accentDim]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.viewerGradient}
          >
            <View style={styles.viewerContent}>
              <View style={[styles.bodyOutline, { borderColor: theme.tint }]}>
                <Ionicons name="body-outline" size={100} color={theme.tint} />
              </View>
              <View style={styles.viewerControls}>
                <Pressable style={[styles.controlBtn, { backgroundColor: theme.surfaceHighlight }]}>
                  <Ionicons name="sync-outline" size={16} color={theme.textSecondary} />
                </Pressable>
                <Pressable style={[styles.controlBtn, { backgroundColor: theme.surfaceHighlight }]}>
                  <Ionicons name="expand-outline" size={16} color={theme.textSecondary} />
                </Pressable>
                <Pressable style={[styles.controlBtn, { backgroundColor: theme.surfaceHighlight }]}>
                  <Ionicons name="refresh-outline" size={16} color={theme.textSecondary} />
                </Pressable>
              </View>
            </View>
          </LinearGradient>

          <View style={styles.modeRow}>
            {(['current', 'target', 'split'] as const).map(mode => (
              <Pressable
                key={mode}
                onPress={() => setViewMode(mode)}
                style={[
                  styles.modeChip,
                  viewMode === mode
                    ? { backgroundColor: theme.tint }
                    : { backgroundColor: theme.surfaceHighlight },
                ]}
              >
                <Text style={[
                  styles.modeText,
                  { color: viewMode === mode ? '#000' : theme.textSecondary },
                ]}>
                  {mode.charAt(0).toUpperCase() + mode.slice(1)}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.metricsRow}
        >
          <MetricCard
            label="Weight"
            value={snap?.weight.toString() || '--'}
            unit="kg"
            delta={deltaWeight ? `${Number(deltaWeight) < 0 ? '' : '+'}${deltaWeight}` : undefined}
            deltaPositive={deltaWeight ? Number(deltaWeight) < 0 : undefined}
          />
          <MetricCard
            label="Body Fat"
            value={snap?.bodyFat.toString() || '--'}
            unit="%"
            delta={deltaBF ? `${Number(deltaBF) < 0 ? '' : '+'}${deltaBF}` : undefined}
            deltaPositive={deltaBF ? Number(deltaBF) < 0 : undefined}
          />
          <MetricCard
            label="Lean Mass"
            value={snap?.leanMass.toFixed(1) || '--'}
            unit="kg"
          />
          <MetricCard
            label="Waist"
            value={snap?.waist.toString() || '--'}
            unit="cm"
          />
        </ScrollView>

        <SectionCard title="Today's Focus">
          <View style={styles.focusContent}>
            <Ionicons name="trending-down" size={20} color={theme.tint} />
            <Text style={[styles.focusText, { color: theme.text }]}>
              To reach target: -{((snap?.waist || 88) - target.waistTarget).toFixed(0)} cm waist, -{((snap?.bodyFat || 18) - target.bodyFat).toFixed(1)}% BF
            </Text>
          </View>
          <View style={[styles.focusMeta, { backgroundColor: theme.surfaceHighlight }]}>
            <Ionicons name="calendar-outline" size={14} color={theme.textSecondary} />
            <Text style={[styles.focusMetaText, { color: theme.textSecondary }]}>
              ~{target.timelineWeeks} weeks to target
            </Text>
          </View>
        </SectionCard>

        <SectionCard title="Quality Score">
          <View style={styles.qualityRow}>
            <View style={[styles.qualityCircle, { borderColor: theme.tint }]}>
              <Text style={[styles.qualityValue, { color: theme.tint }]}>{snap?.qualityScore || 0}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.qualityLabel, { color: theme.text }]}>
                {(snap?.qualityScore || 0) >= 80 ? 'Excellent Capture' : 'Good Capture'}
              </Text>
              <Text style={[styles.qualitySub, { color: theme.textSecondary }]}>
                {snap?.photos.length || 0}/3 angles captured
              </Text>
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
  snapshotSelector: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 20,
    paddingVertical: 8,
  },
  dateText: {
    fontSize: 15,
    fontFamily: 'Outfit_600SemiBold',
  },
  viewerContainer: {
    borderRadius: 20,
    overflow: 'hidden',
    borderWidth: 1,
  },
  viewerGradient: {
    padding: 20,
    minHeight: 280,
  },
  viewerContent: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bodyOutline: {
    width: 140,
    height: 200,
    borderRadius: 20,
    borderWidth: 1.5,
    borderStyle: 'dashed' as const,
    alignItems: 'center',
    justifyContent: 'center',
  },
  viewerControls: {
    position: 'absolute',
    right: 0,
    top: 0,
    gap: 8,
  },
  controlBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modeRow: {
    flexDirection: 'row',
    padding: 12,
    gap: 8,
    justifyContent: 'center',
  },
  modeChip: {
    paddingHorizontal: 18,
    paddingVertical: 7,
    borderRadius: 20,
  },
  modeText: {
    fontSize: 13,
    fontFamily: 'Outfit_600SemiBold',
  },
  metricsRow: {
    gap: 10,
    paddingVertical: 2,
  },
  focusContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 10,
  },
  focusText: {
    fontSize: 14,
    fontFamily: 'Outfit_500Medium',
    flex: 1,
  },
  focusMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
  },
  focusMetaText: {
    fontSize: 12,
    fontFamily: 'Outfit_400Regular',
  },
  qualityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  qualityCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    borderWidth: 3,
    alignItems: 'center',
    justifyContent: 'center',
  },
  qualityValue: {
    fontSize: 20,
    fontFamily: 'Outfit_700Bold',
  },
  qualityLabel: {
    fontSize: 15,
    fontFamily: 'Outfit_600SemiBold',
  },
  qualitySub: {
    fontSize: 12,
    fontFamily: 'Outfit_400Regular',
    marginTop: 2,
  },
});
