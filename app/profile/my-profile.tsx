import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable, TextInput, Platform, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import { useTheme } from '@/lib/useTheme';
import { useApp } from '@/lib/AppContext';
import { SectionCard } from '@/components/SectionCard';

function EditableRow({ label, value, unit, onSave }: {
  label: string; value: string; unit?: string; onSave: (v: string) => void;
}) {
  const theme = useTheme();
  const [editing, setEditing] = useState(false);
  const [localVal, setLocalVal] = useState(value);

  const handleSave = () => {
    onSave(localVal);
    setEditing(false);
    if (Platform.OS !== 'web') Haptics.selectionAsync();
  };

  return (
    <View style={[rowStyles.container, { borderBottomColor: theme.borderLight }]}>
      <Text style={[rowStyles.label, { color: theme.textSecondary }]}>{label}</Text>
      {editing ? (
        <View style={rowStyles.editRow}>
          <TextInput
            style={[rowStyles.input, { color: theme.text, backgroundColor: theme.surfaceHighlight, borderColor: theme.border }]}
            value={localVal}
            onChangeText={setLocalVal}
            keyboardType="default"
            autoFocus
          />
          <Pressable onPress={handleSave} hitSlop={8}>
            <Ionicons name="checkmark-circle" size={24} color={theme.tint} />
          </Pressable>
        </View>
      ) : (
        <Pressable onPress={() => setEditing(true)} style={rowStyles.valueRow}>
          <Text style={[rowStyles.value, { color: theme.text }]}>{value}{unit ? ` ${unit}` : ''}</Text>
          <Ionicons name="create-outline" size={16} color={theme.textTertiary} />
        </Pressable>
      )}
    </View>
  );
}

const rowStyles = StyleSheet.create({
  container: { paddingVertical: 14, borderBottomWidth: 0.5 },
  label: { fontSize: 12, fontFamily: 'Outfit_500Medium', textTransform: 'uppercase' as const, letterSpacing: 0.5, marginBottom: 4 },
  editRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  input: { flex: 1, paddingHorizontal: 12, paddingVertical: 10, borderRadius: 10, fontSize: 15, fontFamily: 'Outfit_500Medium', borderWidth: 1 },
  valueRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  value: { fontSize: 16, fontFamily: 'Outfit_600SemiBold' },
});

export default function MyProfileScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { profile, setProfile, snapshots, workouts, currentSnapshot } = useApp();
  const topPad = Platform.OS === 'web' ? 67 : insets.top;

  const handleUpdate = (field: string, value: string) => {
    if (!profile) return;
    const updated = { ...profile, [field]: field === 'name' ? value : parseFloat(value) || profile[field as keyof typeof profile] };
    setProfile(updated as any);
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <View style={[styles.header, { paddingTop: topPad }]}>
        <Pressable onPress={() => router.back()} hitSlop={8}>
          <Ionicons name="chevron-back" size={24} color={theme.text} />
        </Pressable>
        <Text style={[styles.headerTitle, { color: theme.text }]}>My Profile</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        <View style={styles.avatarSection}>
          <LinearGradient
            colors={[theme.tintDim, theme.accentDim]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.avatarGradient}
          >
            <View style={[styles.avatarCircle, { borderColor: theme.tint }]}>
              <Ionicons name="person" size={48} color={theme.tint} />
            </View>
          </LinearGradient>
          <Text style={[styles.avatarName, { color: theme.text }]}>{profile?.name || 'User'}</Text>
          <Text style={[styles.avatarSub, { color: theme.textSecondary }]}>
            Member since {profile?.createdAt ? new Date(profile.createdAt).toLocaleDateString('en-US', { month: 'long', year: 'numeric' }) : 'recently'}
          </Text>
        </View>

        <View style={[styles.statsBar, { backgroundColor: theme.surfaceElevated, borderColor: theme.borderLight }]}>
          <View style={styles.statItem}>
            <Text style={[styles.statValue, { color: theme.tint }]}>{snapshots.length}</Text>
            <Text style={[styles.statLabel, { color: theme.textSecondary }]}>Snapshots</Text>
          </View>
          <View style={[styles.statDivider, { backgroundColor: theme.border }]} />
          <View style={styles.statItem}>
            <Text style={[styles.statValue, { color: theme.accent }]}>{workouts.filter(w => w.completed).length}</Text>
            <Text style={[styles.statLabel, { color: theme.textSecondary }]}>Workouts</Text>
          </View>
          <View style={[styles.statDivider, { backgroundColor: theme.border }]} />
          <View style={styles.statItem}>
            <Text style={[styles.statValue, { color: theme.warning }]}>{currentSnapshot?.qualityScore || 0}%</Text>
            <Text style={[styles.statLabel, { color: theme.textSecondary }]}>Quality</Text>
          </View>
        </View>

        <SectionCard title="Personal Info">
          <EditableRow label="Name" value={profile?.name || ''} onSave={(v) => handleUpdate('name', v)} />
          <EditableRow label="Weight" value={profile?.weight?.toString() || ''} unit={profile?.unitSystem === 'metric' ? 'kg' : 'lb'} onSave={(v) => handleUpdate('weight', v)} />
          <EditableRow label="Height" value={profile?.height?.toString() || ''} unit={profile?.unitSystem === 'metric' ? 'cm' : 'in'} onSave={(v) => handleUpdate('height', v)} />
          <EditableRow label="Body Fat" value={profile?.bodyFat?.toString() || ''} unit="%" onSave={(v) => handleUpdate('bodyFat', v)} />
        </SectionCard>

        <SectionCard title="Transformation Gallery">
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.galleryRow}>
            {snapshots.map((snap) => (
              <View key={snap.id} style={[styles.galleryItem, { backgroundColor: theme.surfaceHighlight }]}>
                <Ionicons name="body-outline" size={28} color={theme.textTertiary} />
                <Text style={[styles.galleryDate, { color: theme.textSecondary }]}>
                  {new Date(snap.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                </Text>
                <Text style={[styles.galleryWeight, { color: theme.text }]}>{snap.weight}kg</Text>
              </View>
            ))}
            {snapshots.length === 0 && (
              <View style={styles.emptyGallery}>
                <Ionicons name="images-outline" size={24} color={theme.textTertiary} />
                <Text style={[styles.emptyText, { color: theme.textTertiary }]}>No snapshots yet</Text>
              </View>
            )}
          </ScrollView>
        </SectionCard>

        <SectionCard title="Current Stats">
          {currentSnapshot && (
            <View style={styles.currentGrid}>
              {[
                { label: 'Weight', value: `${currentSnapshot.weight} kg` },
                { label: 'Body Fat', value: `${currentSnapshot.bodyFat}%` },
                { label: 'Lean Mass', value: `${currentSnapshot.leanMass.toFixed(1)} kg` },
                { label: 'Waist', value: `${currentSnapshot.waist} cm` },
                { label: 'Chest', value: `${currentSnapshot.chest} cm` },
                { label: 'Hips', value: `${currentSnapshot.hips} cm` },
              ].map((item, i) => (
                <View key={i} style={[styles.currentItem, { backgroundColor: theme.surfaceHighlight }]}>
                  <Text style={[styles.currentLabel, { color: theme.textSecondary }]}>{item.label}</Text>
                  <Text style={[styles.currentValue, { color: theme.text }]}>{item.value}</Text>
                </View>
              ))}
            </View>
          )}
        </SectionCard>

        <View style={{ height: 40 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingBottom: 12,
  },
  headerTitle: { fontSize: 17, fontFamily: 'Outfit_600SemiBold' },
  scroll: { paddingHorizontal: 16, gap: 16 },
  avatarSection: { alignItems: 'center', gap: 8, paddingVertical: 8 },
  avatarGradient: {
    width: 110,
    height: 110,
    borderRadius: 55,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarCircle: {
    width: 96,
    height: 96,
    borderRadius: 48,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarName: { fontSize: 22, fontFamily: 'Outfit_700Bold' },
  avatarSub: { fontSize: 13, fontFamily: 'Outfit_400Regular' },
  statsBar: {
    flexDirection: 'row',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
  },
  statItem: { flex: 1, alignItems: 'center', gap: 2 },
  statValue: { fontSize: 22, fontFamily: 'Outfit_700Bold' },
  statLabel: { fontSize: 11, fontFamily: 'Outfit_400Regular' },
  statDivider: { width: 1, marginVertical: 4 },
  galleryRow: { gap: 10 },
  galleryItem: {
    width: 80,
    height: 100,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  galleryDate: { fontSize: 10, fontFamily: 'Outfit_400Regular' },
  galleryWeight: { fontSize: 12, fontFamily: 'Outfit_600SemiBold' },
  emptyGallery: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingVertical: 20, gap: 6 },
  emptyText: { fontSize: 13, fontFamily: 'Outfit_400Regular' },
  currentGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  currentItem: {
    width: '48%',
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 12,
    gap: 2,
  },
  currentLabel: { fontSize: 11, fontFamily: 'Outfit_400Regular', textTransform: 'uppercase' as const, letterSpacing: 0.5 },
  currentValue: { fontSize: 17, fontFamily: 'Outfit_700Bold' },
});
