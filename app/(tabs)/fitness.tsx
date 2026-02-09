import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import { useTheme } from '@/lib/useTheme';
import { useApp } from '@/lib/AppContext';
import { HeaderBar } from '@/components/HeaderBar';
import { SectionCard } from '@/components/SectionCard';
import { ProgressBar } from '@/components/ProgressBar';
import { ProfileDrawer } from '@/components/ProfileDrawer';

function ExerciseRow({ exercise, theme }: { exercise: any; theme: any }) {
  return (
    <View style={[exStyles.row, { borderBottomColor: theme.borderLight }]}>
      <View style={[exStyles.icon, { backgroundColor: theme.tintDim }]}>
        <Ionicons name="barbell-outline" size={16} color={theme.tint} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={[exStyles.name, { color: theme.text }]}>{exercise.name}</Text>
        <Text style={[exStyles.detail, { color: theme.textSecondary }]}>
          {exercise.sets}x{exercise.reps} · {exercise.weight > 0 ? `${exercise.weight}kg` : exercise.equipment}
        </Text>
      </View>
      <Text style={[exStyles.equipment, { color: theme.textTertiary }]}>{exercise.equipment}</Text>
    </View>
  );
}

const exStyles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', paddingVertical: 10, gap: 12, borderBottomWidth: 0.5 },
  icon: { width: 36, height: 36, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  name: { fontSize: 14, fontFamily: 'Outfit_600SemiBold' },
  detail: { fontSize: 12, fontFamily: 'Outfit_400Regular', marginTop: 1 },
  equipment: { fontSize: 11, fontFamily: 'Outfit_400Regular' },
});

export default function FitnessScreen() {
  const theme = useTheme();
  const { workouts, target, checkedInGym } = useApp();
  const [showProfile, setShowProfile] = useState(false);

  const nextWorkout = workouts.find(w => !w.completed);
  const completedCount = workouts.filter(w => w.completed).length;

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <HeaderBar
        title="Fitness"
        rightIcon={checkedInGym ? 'location' : 'scan-outline'}
        rightLabel={checkedInGym ? 'Check In' : 'Scan Gym'}
        onLeftPress={() => setShowProfile(true)}
      />
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scroll}
        contentInsetAdjustmentBehavior="automatic"
      >
        {checkedInGym && (
          <View style={[styles.gymPill, { backgroundColor: theme.tintDim, borderColor: theme.tint }]}>
            <View style={[styles.liveDot, { backgroundColor: theme.success }]} />
            <Text style={[styles.gymPillText, { color: theme.tint }]}>Checked in: {checkedInGym}</Text>
          </View>
        )}

        <SectionCard title="Target Timeline">
          <View style={styles.timelineRow}>
            <View style={{ flex: 1 }}>
              <Text style={[styles.timelineTitle, { color: theme.text }]}>Target in {target.timelineWeeks} weeks</Text>
              <Text style={[styles.timelineSub, { color: theme.textSecondary }]}>
                {target.bodyFat}% BF · {target.targetWeight}kg
              </Text>
            </View>
            <View style={[styles.weeksBadge, { backgroundColor: theme.tintDim }]}>
              <Text style={[styles.weeksBadgeText, { color: theme.tint }]}>{target.timelineWeeks}w</Text>
            </View>
          </View>
          <ProgressBar
            label="Weekly Compliance"
            current={completedCount}
            target={4}
            color={theme.tint}
          />
        </SectionCard>

        {nextWorkout && (
          <SectionCard>
            <LinearGradient
              colors={[theme.tintDim, 'transparent']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.workoutGradient}
            >
              <View style={styles.workoutHeader}>
                <View>
                  <Text style={[styles.nextLabel, { color: theme.tint }]}>NEXT WORKOUT</Text>
                  <Text style={[styles.workoutTitle, { color: theme.text }]}>{nextWorkout.title}</Text>
                </View>
                <View style={styles.workoutMeta}>
                  <View style={styles.metaItem}>
                    <Ionicons name="time-outline" size={14} color={theme.textSecondary} />
                    <Text style={[styles.metaText, { color: theme.textSecondary }]}>{nextWorkout.duration}m</Text>
                  </View>
                  <View style={styles.metaItem}>
                    <Ionicons name="flash-outline" size={14} color={theme.textSecondary} />
                    <Text style={[styles.metaText, { color: theme.textSecondary }]}>{nextWorkout.exercises.length} exercises</Text>
                  </View>
                </View>
              </View>
            </LinearGradient>

            {nextWorkout.exercises.slice(0, 4).map((ex, i) => (
              <ExerciseRow key={i} exercise={ex} theme={theme} />
            ))}
            {nextWorkout.exercises.length > 4 && (
              <Text style={[styles.moreText, { color: theme.textTertiary }]}>
                +{nextWorkout.exercises.length - 4} more
              </Text>
            )}

            <Pressable
              style={[styles.startBtn, { backgroundColor: theme.tint }]}
              onPress={() => { if (Platform.OS !== 'web') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium); }}
            >
              <Ionicons name="play" size={18} color="#000" />
              <Text style={styles.startBtnText}>Start Workout</Text>
            </Pressable>
          </SectionCard>
        )}

        <SectionCard title="Plan Controls">
          {[
            { icon: 'speedometer-outline' as const, label: 'Adjust Timeline', sub: 'Modify intensity & timeline' },
            { icon: 'scan-outline' as const, label: 'Scan Gym / Equipment', sub: 'Update available equipment' },
            { icon: 'options-outline' as const, label: 'Edit Plan Preferences', sub: 'Days/week, intensity, focus' },
          ].map((item, i) => (
            <Pressable
              key={i}
              style={({ pressed }) => [styles.controlRow, pressed && { opacity: 0.6 }, i < 2 && { borderBottomWidth: 0.5, borderBottomColor: theme.borderLight }]}
              onPress={() => { if (Platform.OS !== 'web') Haptics.selectionAsync(); }}
            >
              <View style={[styles.controlIcon, { backgroundColor: theme.surfaceHighlight }]}>
                <Ionicons name={item.icon} size={18} color={theme.tint} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[styles.controlLabel, { color: theme.text }]}>{item.label}</Text>
                <Text style={[styles.controlSub, { color: theme.textSecondary }]}>{item.sub}</Text>
              </View>
              <Ionicons name="chevron-forward" size={16} color={theme.textTertiary} />
            </Pressable>
          ))}
        </SectionCard>

        <SectionCard title="This Week">
          {workouts.map((w, i) => (
            <View key={i} style={[styles.weekRow, i < workouts.length - 1 && { borderBottomWidth: 0.5, borderBottomColor: theme.borderLight }]}>
              <View style={[styles.dayDot, { backgroundColor: w.completed ? theme.success : theme.surfaceHighlight }]}>
                {w.completed && <Ionicons name="checkmark" size={12} color="#fff" />}
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[styles.weekTitle, { color: theme.text }]}>{w.title}</Text>
                <Text style={[styles.weekSub, { color: theme.textSecondary }]}>
                  {new Date(w.date).toLocaleDateString('en-US', { weekday: 'short' })} · {w.duration}min
                </Text>
              </View>
              <Text style={[styles.weekStatus, { color: w.completed ? theme.success : theme.textTertiary }]}>
                {w.completed ? 'Done' : 'Upcoming'}
              </Text>
            </View>
          ))}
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
  gymPill: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'center',
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
    borderWidth: 1,
    gap: 6,
  },
  liveDot: { width: 6, height: 6, borderRadius: 3 },
  gymPillText: { fontSize: 13, fontFamily: 'Outfit_600SemiBold' },
  timelineRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  timelineTitle: {
    fontSize: 16,
    fontFamily: 'Outfit_600SemiBold',
  },
  timelineSub: {
    fontSize: 12,
    fontFamily: 'Outfit_400Regular',
    marginTop: 2,
  },
  weeksBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  weeksBadgeText: {
    fontSize: 15,
    fontFamily: 'Outfit_700Bold',
  },
  workoutGradient: {
    marginHorizontal: -16,
    marginTop: -16,
    padding: 16,
    marginBottom: 8,
    borderTopLeftRadius: 14,
    borderTopRightRadius: 14,
  },
  workoutHeader: {
    gap: 8,
  },
  nextLabel: {
    fontSize: 11,
    fontFamily: 'Outfit_700Bold',
    letterSpacing: 1,
  },
  workoutTitle: {
    fontSize: 20,
    fontFamily: 'Outfit_700Bold',
    marginTop: 2,
  },
  workoutMeta: {
    flexDirection: 'row',
    gap: 16,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  metaText: {
    fontSize: 12,
    fontFamily: 'Outfit_400Regular',
  },
  moreText: {
    fontSize: 12,
    fontFamily: 'Outfit_400Regular',
    textAlign: 'center',
    paddingVertical: 6,
  },
  startBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 14,
    marginTop: 10,
    gap: 6,
  },
  startBtnText: {
    fontSize: 15,
    fontFamily: 'Outfit_700Bold',
    color: '#000',
  },
  controlRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    gap: 12,
  },
  controlIcon: {
    width: 38,
    height: 38,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  controlLabel: {
    fontSize: 14,
    fontFamily: 'Outfit_600SemiBold',
  },
  controlSub: {
    fontSize: 12,
    fontFamily: 'Outfit_400Regular',
    marginTop: 1,
  },
  weekRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    gap: 12,
  },
  dayDot: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  weekTitle: {
    fontSize: 14,
    fontFamily: 'Outfit_600SemiBold',
  },
  weekSub: {
    fontSize: 12,
    fontFamily: 'Outfit_400Regular',
    marginTop: 1,
  },
  weekStatus: {
    fontSize: 12,
    fontFamily: 'Outfit_500Medium',
  },
});
