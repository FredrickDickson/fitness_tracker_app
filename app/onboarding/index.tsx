import React, { useState, useRef } from 'react';
import { View, Text, StyleSheet, Pressable, TextInput, ScrollView, Platform, KeyboardAvoidingView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import { useTheme } from '@/lib/useTheme';
import { useApp } from '@/lib/AppContext';

const STEPS = ['welcome', 'baseline', 'snapshot'] as const;

export default function OnboardingScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { setProfile, completeOnboarding } = useApp();
  const [step, setStep] = useState(0);
  const [name, setName] = useState('');
  const [unitSystem, setUnitSystem] = useState<'metric' | 'imperial'>('metric');
  const [weight, setWeight] = useState('');
  const [height, setHeight] = useState('');
  const [bodyFat, setBodyFat] = useState('');
  const topPad = Platform.OS === 'web' ? 67 : insets.top;

  const handleFinish = async () => {
    await setProfile({
      name: name || 'User',
      weight: parseFloat(weight) || 80,
      bodyFat: parseFloat(bodyFat) || 18,
      leanMass: (parseFloat(weight) || 80) * (1 - (parseFloat(bodyFat) || 18) / 100),
      height: parseFloat(height) || 175,
      unitSystem,
      createdAt: new Date().toISOString(),
    });
    await completeOnboarding();
    if (Platform.OS !== 'web') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    router.replace('/(tabs)/twin');
  };

  const next = () => {
    if (step < STEPS.length - 1) {
      setStep(step + 1);
      if (Platform.OS !== 'web') Haptics.selectionAsync();
    } else {
      handleFinish();
    }
  };

  const renderWelcome = () => (
    <View style={styles.stepContent}>
      <LinearGradient
        colors={[theme.tintDim, theme.surfaceElevated, theme.accentDim]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.heroGradient}
      >
        <View style={[styles.heroIcon, { borderColor: theme.tint }]}>
          <Ionicons name="body-outline" size={64} color={theme.tint} />
        </View>
      </LinearGradient>
      <Text style={[styles.heroTitle, { color: theme.text }]}>Build your Digital Twin</Text>
      <Text style={[styles.heroSub, { color: theme.textSecondary }]}>
        Your personalized fitness transformation starts here
      </Text>
      <View style={styles.bulletList}>
        {[
          { icon: 'camera-outline' as const, text: 'Capture your body from multiple angles' },
          { icon: 'create-outline' as const, text: 'Set your target physique with precision' },
          { icon: 'fitness-outline' as const, text: 'Get AI-powered plans to reach your goal' },
        ].map((item, i) => (
          <View key={i} style={styles.bulletRow}>
            <View style={[styles.bulletIcon, { backgroundColor: theme.tintDim }]}>
              <Ionicons name={item.icon} size={18} color={theme.tint} />
            </View>
            <Text style={[styles.bulletText, { color: theme.text }]}>{item.text}</Text>
          </View>
        ))}
      </View>
    </View>
  );

  const renderBaseline = () => (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
      <ScrollView style={{ flex: 1 }} showsVerticalScrollIndicator={false} contentContainerStyle={styles.stepContent}>
        <Text style={[styles.stepTitle, { color: theme.text }]}>Your Baseline</Text>
        <Text style={[styles.stepSub, { color: theme.textSecondary }]}>We need a few details to get started</Text>

        <View style={styles.unitToggle}>
          {(['metric', 'imperial'] as const).map(u => (
            <Pressable
              key={u}
              onPress={() => setUnitSystem(u)}
              style={[
                styles.unitBtn,
                unitSystem === u ? { backgroundColor: theme.tint } : { backgroundColor: theme.surfaceHighlight },
              ]}
            >
              <Text style={[styles.unitBtnText, { color: unitSystem === u ? '#000' : theme.textSecondary }]}>
                {u === 'metric' ? 'kg / cm' : 'lb / in'}
              </Text>
            </Pressable>
          ))}
        </View>

        <View style={styles.inputGroup}>
          <Text style={[styles.inputLabel, { color: theme.textSecondary }]}>Name</Text>
          <TextInput
            style={[styles.input, { backgroundColor: theme.surfaceHighlight, color: theme.text, borderColor: theme.border }]}
            value={name}
            onChangeText={setName}
            placeholder="Your name"
            placeholderTextColor={theme.textTertiary}
          />
        </View>

        <View style={styles.inputGroup}>
          <Text style={[styles.inputLabel, { color: theme.textSecondary }]}>
            Weight ({unitSystem === 'metric' ? 'kg' : 'lb'})
          </Text>
          <TextInput
            style={[styles.input, { backgroundColor: theme.surfaceHighlight, color: theme.text, borderColor: theme.border }]}
            value={weight}
            onChangeText={setWeight}
            placeholder={unitSystem === 'metric' ? '80' : '176'}
            placeholderTextColor={theme.textTertiary}
            keyboardType="decimal-pad"
          />
        </View>

        <View style={styles.inputGroup}>
          <Text style={[styles.inputLabel, { color: theme.textSecondary }]}>
            Height ({unitSystem === 'metric' ? 'cm' : 'in'})
          </Text>
          <TextInput
            style={[styles.input, { backgroundColor: theme.surfaceHighlight, color: theme.text, borderColor: theme.border }]}
            value={height}
            onChangeText={setHeight}
            placeholder={unitSystem === 'metric' ? '175' : '69'}
            placeholderTextColor={theme.textTertiary}
            keyboardType="decimal-pad"
          />
        </View>

        <View style={styles.inputGroup}>
          <Text style={[styles.inputLabel, { color: theme.textSecondary }]}>Body Fat % (optional)</Text>
          <TextInput
            style={[styles.input, { backgroundColor: theme.surfaceHighlight, color: theme.text, borderColor: theme.border }]}
            value={bodyFat}
            onChangeText={setBodyFat}
            placeholder="18"
            placeholderTextColor={theme.textTertiary}
            keyboardType="decimal-pad"
          />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );

  const renderSnapshot = () => (
    <View style={styles.stepContent}>
      <View style={[styles.snapshotGraphic, { backgroundColor: theme.surfaceHighlight }]}>
        <Ionicons name="camera-outline" size={48} color={theme.tint} />
      </View>
      <Text style={[styles.stepTitle, { color: theme.text }]}>First Snapshot</Text>
      <Text style={[styles.stepSub, { color: theme.textSecondary }]}>
        Take photos from multiple angles to create your digital twin. You can do this now or later from the Twin tab.
      </Text>
      <View style={styles.angleRow}>
        {['Front', 'Side', 'Back'].map((angle, i) => (
          <View key={i} style={[styles.angleItem, { backgroundColor: theme.surfaceHighlight, borderColor: theme.border }]}>
            <Ionicons name="body-outline" size={24} color={theme.textTertiary} />
            <Text style={[styles.angleLabel, { color: theme.textSecondary }]}>{angle}</Text>
            <View style={[styles.angleStatus, { backgroundColor: theme.surfaceElevated }]}>
              <Ionicons name="camera-outline" size={12} color={theme.textTertiary} />
            </View>
          </View>
        ))}
      </View>
    </View>
  );

  return (
    <View style={[styles.container, { backgroundColor: theme.background, paddingTop: topPad }]}>
      <View style={styles.progress}>
        {STEPS.map((_, i) => (
          <View
            key={i}
            style={[
              styles.progressDot,
              { backgroundColor: i <= step ? theme.tint : theme.surfaceHighlight },
            ]}
          />
        ))}
      </View>

      <View style={{ flex: 1 }}>
        {step === 0 && renderWelcome()}
        {step === 1 && renderBaseline()}
        {step === 2 && renderSnapshot()}
      </View>

      <View style={[styles.footer, { paddingBottom: Platform.OS === 'web' ? 34 : insets.bottom + 16 }]}>
        {step > 0 && (
          <Pressable onPress={() => setStep(step - 1)} style={[styles.backBtn, { borderColor: theme.border }]}>
            <Ionicons name="chevron-back" size={20} color={theme.text} />
          </Pressable>
        )}
        <Pressable style={[styles.nextBtn, { backgroundColor: theme.tint, flex: 1 }]} onPress={next}>
          <Text style={styles.nextBtnText}>
            {step === STEPS.length - 1 ? 'Get Started' : 'Continue'}
          </Text>
          <Ionicons name="arrow-forward" size={18} color="#000" />
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingHorizontal: 20 },
  progress: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 16,
  },
  progressDot: {
    width: 32,
    height: 4,
    borderRadius: 2,
  },
  stepContent: {
    flex: 1,
    justifyContent: 'center',
    gap: 16,
    paddingVertical: 20,
  },
  heroGradient: {
    height: 200,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroIcon: {
    width: 120,
    height: 120,
    borderRadius: 60,
    borderWidth: 2,
    borderStyle: 'dashed' as const,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroTitle: {
    fontSize: 28,
    fontFamily: 'Outfit_700Bold',
    textAlign: 'center',
  },
  heroSub: {
    fontSize: 15,
    fontFamily: 'Outfit_400Regular',
    textAlign: 'center',
    lineHeight: 22,
  },
  bulletList: { gap: 14, paddingTop: 8 },
  bulletRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  bulletIcon: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  bulletText: { fontSize: 14, fontFamily: 'Outfit_500Medium', flex: 1 },
  stepTitle: {
    fontSize: 24,
    fontFamily: 'Outfit_700Bold',
    textAlign: 'center',
  },
  stepSub: {
    fontSize: 14,
    fontFamily: 'Outfit_400Regular',
    textAlign: 'center',
    lineHeight: 20,
  },
  unitToggle: {
    flexDirection: 'row',
    gap: 8,
    justifyContent: 'center',
    marginVertical: 8,
  },
  unitBtn: {
    paddingHorizontal: 24,
    paddingVertical: 10,
    borderRadius: 12,
  },
  unitBtnText: {
    fontSize: 14,
    fontFamily: 'Outfit_600SemiBold',
  },
  inputGroup: { gap: 6 },
  inputLabel: {
    fontSize: 13,
    fontFamily: 'Outfit_500Medium',
  },
  input: {
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderRadius: 12,
    fontSize: 16,
    fontFamily: 'Outfit_500Medium',
    borderWidth: 1,
  },
  snapshotGraphic: {
    width: 120,
    height: 120,
    borderRadius: 60,
    alignSelf: 'center',
    alignItems: 'center',
    justifyContent: 'center',
  },
  angleRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 12,
    paddingTop: 8,
  },
  angleItem: {
    width: 90,
    height: 110,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    borderWidth: 1,
  },
  angleLabel: {
    fontSize: 12,
    fontFamily: 'Outfit_500Medium',
  },
  angleStatus: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  footer: {
    flexDirection: 'row',
    gap: 10,
    paddingTop: 16,
  },
  backBtn: {
    width: 48,
    height: 48,
    borderRadius: 14,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  nextBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 14,
    gap: 6,
  },
  nextBtnText: {
    fontSize: 16,
    fontFamily: 'Outfit_700Bold',
    color: '#000',
  },
});
