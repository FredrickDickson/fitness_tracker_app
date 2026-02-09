import React from 'react';
import { View, Text, StyleSheet, Pressable, Modal, ScrollView, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { useTheme } from '@/lib/useTheme';
import { useApp } from '@/lib/AppContext';

interface ProfileDrawerProps {
  visible: boolean;
  onClose: () => void;
}

const menuItems = [
  { icon: 'person-outline' as const, label: 'My Profile', badge: null, route: '/profile/my-profile' },
  { icon: 'fitness-outline' as const, label: 'Gym Network', badge: null, route: '/profile/gym-network' },
  { icon: 'chatbubbles-outline' as const, label: 'Messages', badge: '3', route: '/profile/messages' },
  { icon: 'people-outline' as const, label: 'Buddy Mode', badge: null, route: '/profile/buddy-mode' },
  { icon: 'settings-outline' as const, label: 'Settings & Data', badge: null, route: '/profile/settings' },
];

export function ProfileDrawer({ visible, onClose }: ProfileDrawerProps) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { profile, snapshots, workouts } = useApp();
  const topPad = Platform.OS === 'web' ? 67 : insets.top;

  const handleNav = (route: string) => {
    onClose();
    setTimeout(() => {
      router.push(route as any);
      if (Platform.OS !== 'web') Haptics.selectionAsync();
    }, 300);
  };

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <View style={styles.overlay}>
        <Pressable style={styles.backdrop} onPress={onClose} />
        <View style={[styles.drawer, { backgroundColor: theme.surface, paddingTop: topPad + 16 }]}>
          <View style={styles.headerRow}>
            <View style={[styles.avatar, { backgroundColor: theme.tintDim }]}>
              <Ionicons name="person" size={28} color={theme.tint} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.name, { color: theme.text }]}>{profile?.name || 'Your Name'}</Text>
              <Text style={[styles.sub, { color: theme.textSecondary }]}>
                Member since {profile?.createdAt ? new Date(profile.createdAt).getFullYear() : new Date().getFullYear()}
              </Text>
            </View>
            <Pressable onPress={onClose} hitSlop={12}>
              <Ionicons name="close" size={24} color={theme.textSecondary} />
            </Pressable>
          </View>

          <View style={[styles.statsRow, { backgroundColor: theme.surfaceHighlight, borderColor: theme.border }]}>
            <View style={styles.stat}>
              <Text style={[styles.statVal, { color: theme.text }]}>{snapshots.length}</Text>
              <Text style={[styles.statLabel, { color: theme.textSecondary }]}>Snapshots</Text>
            </View>
            <View style={[styles.statDivider, { backgroundColor: theme.border }]} />
            <View style={styles.stat}>
              <Text style={[styles.statVal, { color: theme.text }]}>{workouts.filter(w => w.completed).length}</Text>
              <Text style={[styles.statLabel, { color: theme.textSecondary }]}>Workouts</Text>
            </View>
            <View style={[styles.statDivider, { backgroundColor: theme.border }]} />
            <View style={styles.stat}>
              <Text style={[styles.statVal, { color: theme.text }]}>85%</Text>
              <Text style={[styles.statLabel, { color: theme.textSecondary }]}>Compliance</Text>
            </View>
          </View>

          <ScrollView style={{ flex: 1 }} showsVerticalScrollIndicator={false}>
            {menuItems.map((item, i) => (
              <Pressable
                key={i}
                onPress={() => handleNav(item.route)}
                style={({ pressed }) => [styles.menuItem, pressed && { opacity: 0.6 }]}
              >
                <Ionicons name={item.icon} size={22} color={theme.textSecondary} />
                <Text style={[styles.menuLabel, { color: theme.text }]}>{item.label}</Text>
                {item.badge && (
                  <View style={[styles.badge, { backgroundColor: theme.accent }]}>
                    <Text style={styles.badgeText}>{item.badge}</Text>
                  </View>
                )}
                <Ionicons name="chevron-forward" size={18} color={theme.textTertiary} style={{ marginLeft: 'auto' }} />
              </Pressable>
            ))}
          </ScrollView>

          <View style={[styles.syncPill, { backgroundColor: theme.surfaceHighlight, marginBottom: Platform.OS === 'web' ? 34 : insets.bottom + 8 }]}>
            <View style={[styles.syncDot, { backgroundColor: theme.success }]} />
            <Text style={[styles.syncText, { color: theme.textSecondary }]}>Synced · 2m ago</Text>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, flexDirection: 'row' },
  backdrop: { flex: 0.15 },
  drawer: {
    flex: 0.85,
    paddingHorizontal: 20,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    marginBottom: 20,
  },
  avatar: {
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
  },
  name: {
    fontSize: 18,
    fontFamily: 'Outfit_700Bold',
  },
  sub: {
    fontSize: 12,
    fontFamily: 'Outfit_400Regular',
    marginTop: 2,
  },
  statsRow: {
    flexDirection: 'row',
    borderRadius: 14,
    padding: 14,
    marginBottom: 24,
    borderWidth: 1,
  },
  stat: { flex: 1, alignItems: 'center' },
  statVal: { fontSize: 18, fontFamily: 'Outfit_700Bold' },
  statLabel: { fontSize: 11, fontFamily: 'Outfit_400Regular', marginTop: 2 },
  statDivider: { width: 1, marginVertical: 4 },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    gap: 14,
  },
  menuLabel: {
    fontSize: 15,
    fontFamily: 'Outfit_500Medium',
  },
  badge: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 10,
  },
  badgeText: {
    color: '#fff',
    fontSize: 11,
    fontFamily: 'Outfit_600SemiBold',
  },
  syncPill: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'center',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    gap: 6,
  },
  syncDot: { width: 6, height: 6, borderRadius: 3 },
  syncText: { fontSize: 12, fontFamily: 'Outfit_400Regular' },
});
