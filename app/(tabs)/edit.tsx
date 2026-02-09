import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import { useTheme } from '@/lib/useTheme';
import { useApp } from '@/lib/AppContext';
import { HeaderBar } from '@/components/HeaderBar';
import { SectionCard } from '@/components/SectionCard';
import { ProfileDrawer } from '@/components/ProfileDrawer';

function Slider({ label, value, min, max, unit, onChange, color }: {
  label: string; value: number; min: number; max: number; unit: string;
  onChange: (v: number) => void; color?: string;
}) {
  const theme = useTheme();
  const fillColor = color || theme.tint;
  const progress = (value - min) / (max - min);

  const step = (direction: 'up' | 'down') => {
    const step = (max - min) / 50;
    const newVal = direction === 'up' ? Math.min(value + step, max) : Math.max(value - step, min);
    onChange(Math.round(newVal * 10) / 10);
    if (Platform.OS !== 'web') Haptics.selectionAsync();
  };

  return (
    <View style={styles.sliderContainer}>
      <View style={styles.sliderHeader}>
        <Text style={[styles.sliderLabel, { color: theme.textSecondary }]}>{label}</Text>
        <Text style={[styles.sliderValue, { color: theme.text }]}>
          {value.toFixed(1)}{unit}
        </Text>
      </View>
      <View style={styles.sliderRow}>
        <Pressable onPress={() => step('down')} style={[styles.stepBtn, { backgroundColor: theme.surfaceHighlight }]}>
          <Ionicons name="remove" size={18} color={theme.textSecondary} />
        </Pressable>
        <View style={[styles.sliderTrack, { backgroundColor: theme.surfaceHighlight }]}>
          <View style={[styles.sliderFill, { width: `${progress * 100}%`, backgroundColor: fillColor }]} />
          <View style={[styles.sliderThumb, {
            left: `${progress * 100}%`,
            backgroundColor: fillColor,
            borderColor: theme.surface,
          }]} />
        </View>
        <Pressable onPress={() => step('up')} style={[styles.stepBtn, { backgroundColor: theme.surfaceHighlight }]}>
          <Ionicons name="add" size={18} color={theme.textSecondary} />
        </Pressable>
      </View>
    </View>
  );
}

export default function EditScreen() {
  const theme = useTheme();
  const { target, updateTarget, currentSnapshot } = useApp();
  const [showProfile, setShowProfile] = useState(false);
  const [localTarget, setLocalTarget] = useState(target);

  const handleSave = () => {
    updateTarget(localTarget);
    if (Platform.OS !== 'web') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <HeaderBar
        title="Target Editor"
        rightIcon="checkmark-circle-outline"
        rightLabel="Save"
        onLeftPress={() => setShowProfile(true)}
        onRightPress={handleSave}
      />
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scroll}
        contentInsetAdjustmentBehavior="automatic"
      >
        <View style={[styles.viewerContainer, { backgroundColor: theme.surfaceElevated, borderColor: theme.borderLight }]}>
          <LinearGradient
            colors={[theme.accentDim, theme.surfaceElevated, theme.tintDim]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.viewerGradient}
          >
            <View style={styles.viewerContent}>
              <View style={[styles.bodyOutline, { borderColor: theme.accent }]}>
                <Ionicons name="body-outline" size={80} color={theme.accent} />
              </View>
              <Text style={[styles.viewerLabel, { color: theme.textSecondary }]}>Target Preview</Text>
            </View>
          </LinearGradient>
        </View>

        <SectionCard title="Global Sliders">
          <View style={styles.slidersGroup}>
            <Slider
              label="Body Fat"
              value={localTarget.bodyFat}
              min={5}
              max={35}
              unit="%"
              color={theme.accent}
              onChange={(v) => setLocalTarget(prev => ({ ...prev, bodyFat: v }))}
            />
            <Slider
              label="Muscle Mass"
              value={localTarget.muscleMass}
              min={40}
              max={100}
              unit="kg"
              color={theme.tint}
              onChange={(v) => setLocalTarget(prev => ({ ...prev, muscleMass: v }))}
            />
            <Slider
              label="BMI Target"
              value={localTarget.bmiTarget}
              min={18}
              max={30}
              unit=""
              color={theme.warning}
              onChange={(v) => setLocalTarget(prev => ({ ...prev, bmiTarget: v }))}
            />
          </View>
        </SectionCard>

        <SectionCard title="Target Summary">
          <View style={styles.summaryGrid}>
            <View style={styles.summaryItem}>
              <Text style={[styles.summaryLabel, { color: theme.textSecondary }]}>Est. Weight</Text>
              <Text style={[styles.summaryValue, { color: theme.text }]}>{localTarget.targetWeight} kg</Text>
            </View>
            <View style={styles.summaryItem}>
              <Text style={[styles.summaryLabel, { color: theme.textSecondary }]}>Waist Target</Text>
              <Text style={[styles.summaryValue, { color: theme.text }]}>{localTarget.waistTarget} cm</Text>
            </View>
            <View style={styles.summaryItem}>
              <Text style={[styles.summaryLabel, { color: theme.textSecondary }]}>Timeline</Text>
              <Text style={[styles.summaryValue, { color: theme.text }]}>{localTarget.timelineWeeks} wks</Text>
            </View>
            <View style={styles.summaryItem}>
              <Text style={[styles.summaryLabel, { color: theme.textSecondary }]}>Delta</Text>
              <Text style={[styles.summaryValue, { color: theme.tint }]}>
                {currentSnapshot ? `${(currentSnapshot.bodyFat - localTarget.bodyFat).toFixed(1)}% BF` : '--'}
              </Text>
            </View>
          </View>
        </SectionCard>

        <Pressable
          style={[styles.fineTuneBtn, { borderColor: theme.border }]}
          onPress={() => { if (Platform.OS !== 'web') Haptics.selectionAsync(); }}
        >
          <Ionicons name="options-outline" size={20} color={theme.tint} />
          <Text style={[styles.fineTuneText, { color: theme.text }]}>Fine-tune body parts</Text>
          <Ionicons name="chevron-forward" size={18} color={theme.textTertiary} />
        </Pressable>

        <View style={styles.buttonRow}>
          <Pressable
            style={[styles.primaryBtn, { backgroundColor: theme.tint }]}
            onPress={handleSave}
          >
            <Ionicons name="checkmark" size={20} color="#000" />
            <Text style={styles.primaryBtnText}>Save Target</Text>
          </Pressable>
          <Pressable
            style={[styles.secondaryBtn, { borderColor: theme.border }]}
            onPress={() => setLocalTarget(target)}
          >
            <Text style={[styles.secondaryBtnText, { color: theme.textSecondary }]}>Reset</Text>
          </Pressable>
        </View>

        <View style={{ height: 100 }} />
      </ScrollView>
      <ProfileDrawer visible={showProfile} onClose={() => setShowProfile(false)} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: { paddingHorizontal: 16, gap: 14 },
  viewerContainer: {
    borderRadius: 20,
    overflow: 'hidden',
    borderWidth: 1,
  },
  viewerGradient: {
    padding: 20,
    minHeight: 200,
  },
  viewerContent: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  bodyOutline: {
    width: 120,
    height: 160,
    borderRadius: 16,
    borderWidth: 1.5,
    borderStyle: 'dashed' as const,
    alignItems: 'center',
    justifyContent: 'center',
  },
  viewerLabel: {
    fontSize: 12,
    fontFamily: 'Outfit_500Medium',
  },
  slidersGroup: {
    gap: 20,
  },
  sliderContainer: {
    gap: 8,
  },
  sliderHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sliderLabel: {
    fontSize: 13,
    fontFamily: 'Outfit_500Medium',
  },
  sliderValue: {
    fontSize: 16,
    fontFamily: 'Outfit_700Bold',
  },
  sliderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  stepBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sliderTrack: {
    flex: 1,
    height: 6,
    borderRadius: 3,
    position: 'relative',
  },
  sliderFill: {
    height: '100%',
    borderRadius: 3,
  },
  sliderThumb: {
    position: 'absolute',
    top: -6,
    width: 18,
    height: 18,
    borderRadius: 9,
    marginLeft: -9,
    borderWidth: 2,
  },
  summaryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  summaryItem: {
    width: '46%',
    gap: 2,
  },
  summaryLabel: {
    fontSize: 11,
    fontFamily: 'Outfit_400Regular',
    textTransform: 'uppercase' as const,
    letterSpacing: 0.5,
  },
  summaryValue: {
    fontSize: 18,
    fontFamily: 'Outfit_700Bold',
  },
  fineTuneBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 14,
    borderWidth: 1,
    gap: 10,
  },
  fineTuneText: {
    fontSize: 14,
    fontFamily: 'Outfit_500Medium',
    flex: 1,
  },
  buttonRow: {
    flexDirection: 'row',
    gap: 10,
  },
  primaryBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 14,
    gap: 6,
  },
  primaryBtnText: {
    fontSize: 15,
    fontFamily: 'Outfit_600SemiBold',
    color: '#000',
  },
  secondaryBtn: {
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: 14,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryBtnText: {
    fontSize: 15,
    fontFamily: 'Outfit_500Medium',
  },
});
