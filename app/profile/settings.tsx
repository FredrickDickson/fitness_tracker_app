import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable, Switch, Alert, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { router } from 'expo-router';
import { useTheme } from '@/lib/useTheme';
import { useApp } from '@/lib/AppContext';
import { SectionCard } from '@/components/SectionCard';

interface SettingRowProps {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  sublabel?: string;
  value?: string;
  isSwitch?: boolean;
  switchValue?: boolean;
  onSwitchChange?: (v: boolean) => void;
  onPress?: () => void;
  danger?: boolean;
}

function SettingRow({ icon, label, sublabel, value, isSwitch, switchValue, onSwitchChange, onPress, danger }: SettingRowProps) {
  const theme = useTheme();
  const iconColor = danger ? theme.error : theme.textSecondary;
  const labelColor = danger ? theme.error : theme.text;

  return (
    <Pressable
      onPress={onPress}
      disabled={!!isSwitch}
      style={({ pressed }) => [styles.settingRow, pressed && !isSwitch && { opacity: 0.6 }]}
    >
      <View style={[styles.settingIcon, { backgroundColor: danger ? theme.accentDim : theme.surfaceHighlight }]}>
        <Ionicons name={icon} size={18} color={iconColor} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={[styles.settingLabel, { color: labelColor }]}>{label}</Text>
        {sublabel && <Text style={[styles.settingSub, { color: theme.textSecondary }]}>{sublabel}</Text>}
      </View>
      {isSwitch && onSwitchChange ? (
        <Switch
          value={switchValue}
          onValueChange={onSwitchChange}
          trackColor={{ false: theme.surfaceHighlight, true: theme.tintDim }}
          thumbColor={switchValue ? theme.tint : theme.textTertiary}
        />
      ) : value ? (
        <View style={styles.settingValueRow}>
          <Text style={[styles.settingValue, { color: theme.textSecondary }]}>{value}</Text>
          <Ionicons name="chevron-forward" size={16} color={theme.textTertiary} />
        </View>
      ) : !danger ? (
        <Ionicons name="chevron-forward" size={16} color={theme.textTertiary} />
      ) : null}
    </Pressable>
  );
}

export default function SettingsScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { profile } = useApp();
  const topPad = Platform.OS === 'web' ? 67 : insets.top;

  const [notifications, setNotifications] = useState(true);
  const [hapticFeedback, setHapticFeedback] = useState(true);
  const [healthSync, setHealthSync] = useState(true);
  const [darkMode, setDarkMode] = useState(true);
  const [locationAccess, setLocationAccess] = useState(true);
  const [showOnlineStatus, setShowOnlineStatus] = useState(true);

  const handleClearData = () => {
    Alert.alert(
      'Clear All Data',
      'This will remove all your snapshots, workouts, meals, and preferences. This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear',
          style: 'destructive',
          onPress: async () => {
            await AsyncStorage.clear();
            if (Platform.OS !== 'web') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
          },
        },
      ],
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <View style={[styles.header, { paddingTop: topPad }]}>
        <Pressable onPress={() => router.back()} hitSlop={8}>
          <Ionicons name="chevron-back" size={24} color={theme.text} />
        </Pressable>
        <Text style={[styles.headerTitle, { color: theme.text }]}>Settings & Data</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        <SectionCard title="Data Sources">
          <SettingRow
            icon="heart-outline"
            label="Apple Health"
            sublabel="Weight, body fat, lean mass, activity"
            isSwitch
            switchValue={healthSync}
            onSwitchChange={setHealthSync}
          />
          <View style={[styles.divider, { backgroundColor: theme.borderLight }]} />
          <SettingRow
            icon="location-outline"
            label="Location Access"
            sublabel="For gym detection and check-in"
            isSwitch
            switchValue={locationAccess}
            onSwitchChange={setLocationAccess}
          />
        </SectionCard>

        <SectionCard title="Preferences">
          <SettingRow
            icon="moon-outline"
            label="Dark Mode"
            isSwitch
            switchValue={darkMode}
            onSwitchChange={setDarkMode}
          />
          <View style={[styles.divider, { backgroundColor: theme.borderLight }]} />
          <SettingRow
            icon="notifications-outline"
            label="Push Notifications"
            sublabel="Workout reminders, buddy requests"
            isSwitch
            switchValue={notifications}
            onSwitchChange={setNotifications}
          />
          <View style={[styles.divider, { backgroundColor: theme.borderLight }]} />
          <SettingRow
            icon="phone-portrait-outline"
            label="Haptic Feedback"
            isSwitch
            switchValue={hapticFeedback}
            onSwitchChange={setHapticFeedback}
          />
        </SectionCard>

        <SectionCard title="Units">
          <SettingRow
            icon="scale-outline"
            label="Weight Unit"
            value={profile?.unitSystem === 'metric' ? 'kg' : 'lb'}
            onPress={() => { if (Platform.OS !== 'web') Haptics.selectionAsync(); }}
          />
          <View style={[styles.divider, { backgroundColor: theme.borderLight }]} />
          <SettingRow
            icon="resize-outline"
            label="Measurement Unit"
            value={profile?.unitSystem === 'metric' ? 'cm' : 'in'}
            onPress={() => { if (Platform.OS !== 'web') Haptics.selectionAsync(); }}
          />
        </SectionCard>

        <SectionCard title="Privacy">
          <SettingRow
            icon="eye-outline"
            label="Show Online Status"
            sublabel="Let others see when you're at the gym"
            isSwitch
            switchValue={showOnlineStatus}
            onSwitchChange={setShowOnlineStatus}
          />
          <View style={[styles.divider, { backgroundColor: theme.borderLight }]} />
          <SettingRow
            icon="shield-outline"
            label="Privacy Policy"
            onPress={() => {}}
          />
          <View style={[styles.divider, { backgroundColor: theme.borderLight }]} />
          <SettingRow
            icon="document-text-outline"
            label="Terms of Service"
            onPress={() => {}}
          />
        </SectionCard>

        <SectionCard title="Storage">
          <View style={styles.storageInfo}>
            <View style={styles.storageRow}>
              <Text style={[styles.storageLabel, { color: theme.textSecondary }]}>Snapshots</Text>
              <Text style={[styles.storageValue, { color: theme.text }]}>3 saved</Text>
            </View>
            <View style={styles.storageRow}>
              <Text style={[styles.storageLabel, { color: theme.textSecondary }]}>Workouts</Text>
              <Text style={[styles.storageValue, { color: theme.text }]}>3 logged</Text>
            </View>
            <View style={styles.storageRow}>
              <Text style={[styles.storageLabel, { color: theme.textSecondary }]}>Meals</Text>
              <Text style={[styles.storageValue, { color: theme.text }]}>4 logged</Text>
            </View>
            <View style={styles.storageRow}>
              <Text style={[styles.storageLabel, { color: theme.textSecondary }]}>Photos</Text>
              <Text style={[styles.storageValue, { color: theme.text }]}>0 stored</Text>
            </View>
          </View>
        </SectionCard>

        <SectionCard title="Account">
          <SettingRow
            icon="download-outline"
            label="Export Data"
            sublabel="Download all your data as JSON"
            onPress={() => { if (Platform.OS !== 'web') Haptics.selectionAsync(); }}
          />
          <View style={[styles.divider, { backgroundColor: theme.borderLight }]} />
          <SettingRow
            icon="cloud-upload-outline"
            label="Sync Status"
            value="Synced"
            onPress={() => {}}
          />
        </SectionCard>

        <SectionCard>
          <SettingRow
            icon="trash-outline"
            label="Clear All Data"
            danger
            onPress={handleClearData}
          />
        </SectionCard>

        <View style={styles.versionInfo}>
          <Text style={[styles.versionText, { color: theme.textTertiary }]}>FITTER v1.0.0</Text>
          <Text style={[styles.versionText, { color: theme.textTertiary }]}>Build 2026.02</Text>
        </View>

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
  settingRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12, gap: 12 },
  settingIcon: { width: 36, height: 36, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  settingLabel: { fontSize: 15, fontFamily: 'Outfit_500Medium' },
  settingSub: { fontSize: 12, fontFamily: 'Outfit_400Regular', marginTop: 1 },
  settingValueRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  settingValue: { fontSize: 13, fontFamily: 'Outfit_500Medium' },
  divider: { height: 0.5 },
  storageInfo: { gap: 10 },
  storageRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  storageLabel: { fontSize: 14, fontFamily: 'Outfit_400Regular' },
  storageValue: { fontSize: 14, fontFamily: 'Outfit_600SemiBold' },
  versionInfo: { alignItems: 'center', paddingVertical: 16, gap: 2 },
  versionText: { fontSize: 12, fontFamily: 'Outfit_400Regular' },
});
