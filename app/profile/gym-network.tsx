import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable, Platform, Switch } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import { useTheme } from '@/lib/useTheme';
import { useApp } from '@/lib/AppContext';
import { SectionCard } from '@/components/SectionCard';

const GYMS = [
  { id: '1', name: 'Iron Temple', address: '123 Fitness Ave', distance: '0.8 km', status: 'quiet' as const, members: 24, equipment: 42, verified: true },
  { id: '2', name: 'FlexZone', address: '456 Muscle St', distance: '2.1 km', status: 'busy' as const, members: 56, equipment: 38, verified: true },
  { id: '3', name: 'PowerHouse Gym', address: '789 Strength Blvd', distance: '3.4 km', status: 'quiet' as const, members: 12, equipment: 55, verified: false },
  { id: '4', name: 'CrossFit Central', address: '101 WOD Lane', distance: '5.2 km', status: 'busy' as const, members: 31, equipment: 28, verified: true },
];

const MEMBERS = [
  { id: '1', initial: 'A', status: 'online' },
  { id: '2', initial: 'M', status: 'online' },
  { id: '3', initial: 'J', status: 'offline' },
  { id: '4', initial: 'S', status: 'online' },
  { id: '5', initial: 'R', status: 'offline' },
  { id: '6', initial: 'K', status: 'online' },
  { id: '7', initial: 'D', status: 'offline' },
  { id: '8', initial: 'T', status: 'online' },
  { id: '9', initial: 'L', status: 'offline' },
];

export default function GymNetworkScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { checkedInGym, setCheckedInGym } = useApp();
  const [isVisible, setIsVisible] = useState(true);
  const [selectedGym, setSelectedGym] = useState<string | null>(null);
  const topPad = Platform.OS === 'web' ? 67 : insets.top;

  const statusColor = (s: string) => s === 'quiet' ? theme.success : s === 'busy' ? theme.accent : theme.textTertiary;

  const handleCheckIn = (gymName: string) => {
    setCheckedInGym(gymName);
    if (Platform.OS !== 'web') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <View style={[styles.header, { paddingTop: topPad }]}>
        <Pressable onPress={() => router.back()} hitSlop={8}>
          <Ionicons name="chevron-back" size={24} color={theme.text} />
        </Pressable>
        <Text style={[styles.headerTitle, { color: theme.text }]}>Gym Network</Text>
        <Pressable hitSlop={8}>
          <Ionicons name="map-outline" size={22} color={theme.tint} />
        </Pressable>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        <View style={[styles.visibilityCard, { backgroundColor: theme.surfaceElevated, borderColor: theme.borderLight }]}>
          <View style={styles.visibilityRow}>
            <View style={[styles.visibilityIcon, { backgroundColor: theme.tintDim }]}>
              <Ionicons name="eye-outline" size={20} color={theme.tint} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.visibilityTitle, { color: theme.text }]}>Visible to Network</Text>
              <Text style={[styles.visibilitySub, { color: theme.textSecondary }]}>Other members can see you at gyms</Text>
            </View>
            <Switch
              value={isVisible}
              onValueChange={setIsVisible}
              trackColor={{ false: theme.surfaceHighlight, true: theme.tintDim }}
              thumbColor={isVisible ? theme.tint : theme.textTertiary}
            />
          </View>
        </View>

        {checkedInGym && (
          <View style={[styles.checkedInBanner, { backgroundColor: theme.tintDim, borderColor: theme.tint }]}>
            <View style={[styles.livePulse, { backgroundColor: theme.success }]} />
            <View style={{ flex: 1 }}>
              <Text style={[styles.checkedInTitle, { color: theme.tint }]}>Currently Checked In</Text>
              <Text style={[styles.checkedInGym, { color: theme.text }]}>{checkedInGym}</Text>
            </View>
            <Pressable
              onPress={() => setCheckedInGym(null)}
              style={[styles.checkOutBtn, { borderColor: theme.tint }]}
            >
              <Text style={[styles.checkOutText, { color: theme.tint }]}>Check Out</Text>
            </Pressable>
          </View>
        )}

        <SectionCard title="Nearby Gyms">
          {GYMS.map((gym, i) => (
            <Pressable
              key={gym.id}
              onPress={() => setSelectedGym(selectedGym === gym.id ? null : gym.id)}
              style={({ pressed }) => [
                styles.gymRow,
                pressed && { opacity: 0.7 },
                i < GYMS.length - 1 && { borderBottomWidth: 0.5, borderBottomColor: theme.borderLight },
              ]}
            >
              <View style={[styles.gymIcon, { backgroundColor: theme.surfaceHighlight }]}>
                <Ionicons name="barbell-outline" size={18} color={theme.tint} />
              </View>
              <View style={{ flex: 1 }}>
                <View style={styles.gymNameRow}>
                  <Text style={[styles.gymName, { color: theme.text }]}>{gym.name}</Text>
                  {gym.verified && <Ionicons name="checkmark-circle" size={14} color={theme.tint} />}
                </View>
                <Text style={[styles.gymAddress, { color: theme.textSecondary }]}>{gym.address}</Text>
                <View style={styles.gymMeta}>
                  <View style={[styles.statusPill, { backgroundColor: `${statusColor(gym.status)}22` }]}>
                    <View style={[styles.statusDot, { backgroundColor: statusColor(gym.status) }]} />
                    <Text style={[styles.statusText, { color: statusColor(gym.status) }]}>
                      {gym.status.charAt(0).toUpperCase() + gym.status.slice(1)}
                    </Text>
                  </View>
                  <Text style={[styles.gymDistance, { color: theme.textTertiary }]}>{gym.distance}</Text>
                  <Text style={[styles.gymEquipment, { color: theme.textTertiary }]}>{gym.equipment} machines</Text>
                </View>
              </View>
              <Ionicons name={selectedGym === gym.id ? 'chevron-down' : 'chevron-forward'} size={16} color={theme.textTertiary} />
            </Pressable>
          ))}
        </SectionCard>

        {selectedGym && (
          <SectionCard title={`Members at ${GYMS.find(g => g.id === selectedGym)?.name}`}>
            <View style={styles.membersGrid}>
              {MEMBERS.map((member) => (
                <View key={member.id} style={[styles.memberItem, { backgroundColor: theme.surfaceHighlight }]}>
                  <View style={[styles.memberAvatar, { backgroundColor: theme.tintDim }]}>
                    <Text style={[styles.memberInitial, { color: theme.tint }]}>{member.initial}</Text>
                  </View>
                  <View style={[
                    styles.memberStatus,
                    { backgroundColor: member.status === 'online' ? theme.success : theme.textTertiary }
                  ]} />
                </View>
              ))}
            </View>
            <Pressable
              style={[styles.checkInBtn, { backgroundColor: theme.tint }]}
              onPress={() => handleCheckIn(GYMS.find(g => g.id === selectedGym)?.name || '')}
            >
              <Ionicons name="location" size={18} color="#000" />
              <Text style={styles.checkInText}>Check In Here</Text>
            </Pressable>
          </SectionCard>
        )}

        <SectionCard title="Gym Stats">
          <View style={styles.networkStatsRow}>
            <View style={[styles.networkStat, { backgroundColor: theme.surfaceHighlight }]}>
              <Ionicons name="location-outline" size={22} color={theme.tint} />
              <Text style={[styles.networkStatVal, { color: theme.text }]}>{GYMS.length}</Text>
              <Text style={[styles.networkStatLabel, { color: theme.textSecondary }]}>Gyms Found</Text>
            </View>
            <View style={[styles.networkStat, { backgroundColor: theme.surfaceHighlight }]}>
              <Ionicons name="people-outline" size={22} color={theme.accent} />
              <Text style={[styles.networkStatVal, { color: theme.text }]}>{GYMS.reduce((a, g) => a + g.members, 0)}</Text>
              <Text style={[styles.networkStatLabel, { color: theme.textSecondary }]}>Total Members</Text>
            </View>
            <View style={[styles.networkStat, { backgroundColor: theme.surfaceHighlight }]}>
              <Ionicons name="barbell-outline" size={22} color={theme.warning} />
              <Text style={[styles.networkStatVal, { color: theme.text }]}>{GYMS.reduce((a, g) => a + g.equipment, 0)}</Text>
              <Text style={[styles.networkStatLabel, { color: theme.textSecondary }]}>Equipment</Text>
            </View>
          </View>
        </SectionCard>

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
  visibilityCard: { borderRadius: 16, padding: 16, borderWidth: 1 },
  visibilityRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  visibilityIcon: { width: 42, height: 42, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  visibilityTitle: { fontSize: 15, fontFamily: 'Outfit_600SemiBold' },
  visibilitySub: { fontSize: 12, fontFamily: 'Outfit_400Regular', marginTop: 1 },
  checkedInBanner: { borderRadius: 14, padding: 14, borderWidth: 1, flexDirection: 'row', alignItems: 'center', gap: 10 },
  livePulse: { width: 8, height: 8, borderRadius: 4 },
  checkedInTitle: { fontSize: 11, fontFamily: 'Outfit_600SemiBold', textTransform: 'uppercase' as const, letterSpacing: 0.5 },
  checkedInGym: { fontSize: 16, fontFamily: 'Outfit_700Bold', marginTop: 1 },
  checkOutBtn: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8, borderWidth: 1 },
  checkOutText: { fontSize: 12, fontFamily: 'Outfit_600SemiBold' },
  gymRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 14, gap: 12 },
  gymIcon: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  gymNameRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  gymName: { fontSize: 15, fontFamily: 'Outfit_600SemiBold' },
  gymAddress: { fontSize: 12, fontFamily: 'Outfit_400Regular', marginTop: 1 },
  gymMeta: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 6 },
  statusPill: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8 },
  statusDot: { width: 5, height: 5, borderRadius: 2.5 },
  statusText: { fontSize: 11, fontFamily: 'Outfit_600SemiBold' },
  gymDistance: { fontSize: 11, fontFamily: 'Outfit_400Regular' },
  gymEquipment: { fontSize: 11, fontFamily: 'Outfit_400Regular' },
  membersGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 14 },
  memberItem: { position: 'relative', width: 50, height: 50, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  memberAvatar: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  memberInitial: { fontSize: 16, fontFamily: 'Outfit_700Bold' },
  memberStatus: { position: 'absolute', bottom: 2, right: 2, width: 10, height: 10, borderRadius: 5, borderWidth: 2, borderColor: '#1C1C22' },
  checkInBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 13, borderRadius: 12, gap: 6 },
  checkInText: { fontSize: 15, fontFamily: 'Outfit_700Bold', color: '#000' },
  networkStatsRow: { flexDirection: 'row', gap: 8 },
  networkStat: { flex: 1, alignItems: 'center', paddingVertical: 14, borderRadius: 12, gap: 4 },
  networkStatVal: { fontSize: 20, fontFamily: 'Outfit_700Bold' },
  networkStatLabel: { fontSize: 10, fontFamily: 'Outfit_400Regular', textAlign: 'center' },
});
