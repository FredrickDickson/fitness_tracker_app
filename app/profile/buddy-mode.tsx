import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable, Switch, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import { useTheme } from '@/lib/useTheme';
import { SectionCard } from '@/components/SectionCard';

interface BuddyRequest {
  id: string;
  name: string;
  initial: string;
  gym: string;
  goal: string;
  level: string;
  matchScore: number;
}

const BUDDY_REQUESTS: BuddyRequest[] = [
  { id: '1', name: 'Chris P.', initial: 'C', gym: 'Iron Temple', goal: 'Fat Loss', level: 'Intermediate', matchScore: 92 },
  { id: '2', name: 'Taylor W.', initial: 'T', gym: 'Iron Temple', goal: 'Muscle Gain', level: 'Advanced', matchScore: 87 },
  { id: '3', name: 'Morgan L.', initial: 'M', gym: 'FlexZone', goal: 'Recomp', level: 'Intermediate', matchScore: 78 },
];

const ACTIVE_BUDDIES = [
  { id: '1', name: 'Alex M.', initial: 'A', streak: 12, lastWorkout: '2 hours ago', online: true },
  { id: '2', name: 'Sarah K.', initial: 'S', streak: 5, lastWorkout: 'Yesterday', online: false },
];

export default function BuddyModeScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const [buddyEnabled, setBuddyEnabled] = useState(true);
  const [matchPreference, setMatchPreference] = useState<'same-gym' | 'same-goal' | 'any'>('same-gym');
  const topPad = Platform.OS === 'web' ? 67 : insets.top;

  const handleAccept = (id: string) => {
    if (Platform.OS !== 'web') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  };

  const handleDecline = (id: string) => {
    if (Platform.OS !== 'web') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <View style={[styles.header, { paddingTop: topPad }]}>
        <Pressable onPress={() => router.back()} hitSlop={8}>
          <Ionicons name="chevron-back" size={24} color={theme.text} />
        </Pressable>
        <Text style={[styles.headerTitle, { color: theme.text }]}>Buddy Mode</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        <View style={[styles.toggleCard, { backgroundColor: theme.surfaceElevated, borderColor: theme.borderLight }]}>
          <LinearGradient
            colors={[theme.tintDim, 'transparent']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.toggleGradient}
          >
            <View style={styles.toggleRow}>
              <View style={[styles.toggleIcon, { backgroundColor: theme.tintDim }]}>
                <Ionicons name="people" size={24} color={theme.tint} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[styles.toggleTitle, { color: theme.text }]}>Buddy Mode</Text>
                <Text style={[styles.toggleSub, { color: theme.textSecondary }]}>
                  Find workout partners at your gym
                </Text>
              </View>
              <Switch
                value={buddyEnabled}
                onValueChange={setBuddyEnabled}
                trackColor={{ false: theme.surfaceHighlight, true: theme.tintDim }}
                thumbColor={buddyEnabled ? theme.tint : theme.textTertiary}
              />
            </View>
          </LinearGradient>
        </View>

        {buddyEnabled && (
          <>
            <SectionCard title="Match Preference">
              <View style={styles.prefRow}>
                {([
                  { key: 'same-gym' as const, label: 'Same Gym', icon: 'location-outline' as const },
                  { key: 'same-goal' as const, label: 'Same Goal', icon: 'flag-outline' as const },
                  { key: 'any' as const, label: 'Any', icon: 'globe-outline' as const },
                ]).map((pref) => (
                  <Pressable
                    key={pref.key}
                    onPress={() => { setMatchPreference(pref.key); if (Platform.OS !== 'web') Haptics.selectionAsync(); }}
                    style={[
                      styles.prefItem,
                      matchPreference === pref.key
                        ? { backgroundColor: theme.tintDim, borderColor: theme.tint }
                        : { backgroundColor: theme.surfaceHighlight, borderColor: 'transparent' },
                    ]}
                  >
                    <Ionicons name={pref.icon} size={18} color={matchPreference === pref.key ? theme.tint : theme.textSecondary} />
                    <Text style={[styles.prefLabel, { color: matchPreference === pref.key ? theme.tint : theme.textSecondary }]}>
                      {pref.label}
                    </Text>
                  </Pressable>
                ))}
              </View>
            </SectionCard>

            <SectionCard title="Active Buddies">
              {ACTIVE_BUDDIES.length === 0 ? (
                <View style={styles.emptyState}>
                  <Ionicons name="people-outline" size={32} color={theme.textTertiary} />
                  <Text style={[styles.emptyText, { color: theme.textTertiary }]}>No active buddies yet</Text>
                </View>
              ) : (
                ACTIVE_BUDDIES.map((buddy, i) => (
                  <View
                    key={buddy.id}
                    style={[
                      styles.buddyRow,
                      i < ACTIVE_BUDDIES.length - 1 && { borderBottomWidth: 0.5, borderBottomColor: theme.borderLight },
                    ]}
                  >
                    <View style={styles.buddyAvatarWrap}>
                      <View style={[styles.buddyAvatar, { backgroundColor: theme.tintDim }]}>
                        <Text style={[styles.buddyInitial, { color: theme.tint }]}>{buddy.initial}</Text>
                      </View>
                      {buddy.online && <View style={[styles.onlineDot, { backgroundColor: theme.success }]} />}
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={[styles.buddyName, { color: theme.text }]}>{buddy.name}</Text>
                      <Text style={[styles.buddyMeta, { color: theme.textSecondary }]}>Last workout: {buddy.lastWorkout}</Text>
                    </View>
                    <View style={[styles.streakBadge, { backgroundColor: theme.accentDim }]}>
                      <Ionicons name="flame" size={12} color={theme.accent} />
                      <Text style={[styles.streakText, { color: theme.accent }]}>{buddy.streak}</Text>
                    </View>
                  </View>
                ))
              )}
            </SectionCard>

            <SectionCard title="Buddy Requests">
              {BUDDY_REQUESTS.map((req, i) => (
                <View
                  key={req.id}
                  style={[
                    styles.requestCard,
                    { backgroundColor: theme.surfaceHighlight },
                    i < BUDDY_REQUESTS.length - 1 && { marginBottom: 10 },
                  ]}
                >
                  <View style={styles.requestTop}>
                    <View style={[styles.requestAvatar, { backgroundColor: theme.tintDim }]}>
                      <Text style={[styles.requestInitial, { color: theme.tint }]}>{req.initial}</Text>
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={[styles.requestName, { color: theme.text }]}>{req.name}</Text>
                      <Text style={[styles.requestGym, { color: theme.textSecondary }]}>{req.gym}</Text>
                    </View>
                    <View style={[styles.matchBadge, { backgroundColor: req.matchScore >= 85 ? theme.tintDim : theme.surfaceElevated }]}>
                      <Text style={[styles.matchText, { color: req.matchScore >= 85 ? theme.tint : theme.textSecondary }]}>
                        {req.matchScore}%
                      </Text>
                    </View>
                  </View>
                  <View style={styles.requestTags}>
                    <View style={[styles.tag, { backgroundColor: theme.surfaceElevated }]}>
                      <Text style={[styles.tagText, { color: theme.textSecondary }]}>{req.goal}</Text>
                    </View>
                    <View style={[styles.tag, { backgroundColor: theme.surfaceElevated }]}>
                      <Text style={[styles.tagText, { color: theme.textSecondary }]}>{req.level}</Text>
                    </View>
                  </View>
                  <View style={styles.requestActions}>
                    <Pressable
                      onPress={() => handleDecline(req.id)}
                      style={[styles.declineBtn, { borderColor: theme.border }]}
                    >
                      <Ionicons name="close" size={18} color={theme.textSecondary} />
                    </Pressable>
                    <Pressable
                      onPress={() => handleAccept(req.id)}
                      style={[styles.acceptBtn, { backgroundColor: theme.tint }]}
                    >
                      <Ionicons name="checkmark" size={18} color="#000" />
                      <Text style={styles.acceptText}>Accept</Text>
                    </Pressable>
                  </View>
                </View>
              ))}
            </SectionCard>
          </>
        )}

        <View style={{ height: 40 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 16, paddingBottom: 12,
  },
  headerTitle: { fontSize: 17, fontFamily: 'Outfit_600SemiBold' },
  scroll: { paddingHorizontal: 16, gap: 16 },
  toggleCard: { borderRadius: 16, overflow: 'hidden', borderWidth: 1 },
  toggleGradient: { padding: 16 },
  toggleRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  toggleIcon: { width: 48, height: 48, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  toggleTitle: { fontSize: 17, fontFamily: 'Outfit_700Bold' },
  toggleSub: { fontSize: 13, fontFamily: 'Outfit_400Regular', marginTop: 1 },
  prefRow: { flexDirection: 'row', gap: 8 },
  prefItem: {
    flex: 1, alignItems: 'center', paddingVertical: 12, borderRadius: 12,
    gap: 4, borderWidth: 1.5,
  },
  prefLabel: { fontSize: 12, fontFamily: 'Outfit_600SemiBold' },
  emptyState: { alignItems: 'center', paddingVertical: 24, gap: 8 },
  emptyText: { fontSize: 14, fontFamily: 'Outfit_400Regular' },
  buddyRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12, gap: 12 },
  buddyAvatarWrap: { position: 'relative' },
  buddyAvatar: { width: 46, height: 46, borderRadius: 23, alignItems: 'center', justifyContent: 'center' },
  buddyInitial: { fontSize: 18, fontFamily: 'Outfit_700Bold' },
  onlineDot: { position: 'absolute', bottom: 0, right: 0, width: 12, height: 12, borderRadius: 6, borderWidth: 2, borderColor: '#1C1C22' },
  buddyName: { fontSize: 15, fontFamily: 'Outfit_600SemiBold' },
  buddyMeta: { fontSize: 12, fontFamily: 'Outfit_400Regular', marginTop: 1 },
  streakBadge: { flexDirection: 'row', alignItems: 'center', gap: 3, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 10 },
  streakText: { fontSize: 13, fontFamily: 'Outfit_700Bold' },
  requestCard: { borderRadius: 14, padding: 14, gap: 10 },
  requestTop: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  requestAvatar: { width: 42, height: 42, borderRadius: 21, alignItems: 'center', justifyContent: 'center' },
  requestInitial: { fontSize: 17, fontFamily: 'Outfit_700Bold' },
  requestName: { fontSize: 15, fontFamily: 'Outfit_600SemiBold' },
  requestGym: { fontSize: 12, fontFamily: 'Outfit_400Regular', marginTop: 1 },
  matchBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 10 },
  matchText: { fontSize: 14, fontFamily: 'Outfit_700Bold' },
  requestTags: { flexDirection: 'row', gap: 6 },
  tag: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 },
  tagText: { fontSize: 11, fontFamily: 'Outfit_500Medium' },
  requestActions: { flexDirection: 'row', gap: 8 },
  declineBtn: {
    width: 40, height: 40, borderRadius: 20, alignItems: 'center',
    justifyContent: 'center', borderWidth: 1,
  },
  acceptBtn: {
    flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    paddingVertical: 10, borderRadius: 12, gap: 4,
  },
  acceptText: { fontSize: 14, fontFamily: 'Outfit_700Bold', color: '#000' },
});
