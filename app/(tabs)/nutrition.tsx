import React, { useState, useMemo } from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useTheme } from '@/lib/useTheme';
import { useApp } from '@/lib/AppContext';
import { HeaderBar } from '@/components/HeaderBar';
import { SectionCard } from '@/components/SectionCard';
import { ProgressBar } from '@/components/ProgressBar';
import { ProfileDrawer } from '@/components/ProfileDrawer';

const DAILY_TARGETS = { calories: 2200, protein: 160, carbs: 250, fat: 70 };
const QUICK_ADDS = [
  { name: 'Water (500ml)', icon: 'water-outline' as const, cal: 0, p: 0, c: 0, f: 0 },
  { name: 'Protein Shake', icon: 'flask-outline' as const, cal: 220, p: 30, c: 12, f: 5 },
  { name: 'Black Coffee', icon: 'cafe-outline' as const, cal: 5, p: 0, c: 1, f: 0 },
  { name: 'Banana', icon: 'nutrition-outline' as const, cal: 105, p: 1, c: 27, f: 0 },
];

export default function NutritionScreen() {
  const theme = useTheme();
  const { todayMeals, addMeal } = useApp();
  const [showProfile, setShowProfile] = useState(false);

  const totals = useMemo(() => {
    return todayMeals.reduce((acc, m) => ({
      calories: acc.calories + m.calories,
      protein: acc.protein + m.protein,
      carbs: acc.carbs + m.carbs,
      fat: acc.fat + m.fat,
    }), { calories: 0, protein: 0, carbs: 0, fat: 0 });
  }, [todayMeals]);

  const mealsByCategory = useMemo(() => {
    const cats: Record<string, typeof todayMeals> = { breakfast: [], lunch: [], dinner: [], snack: [] };
    todayMeals.forEach(m => {
      if (cats[m.category]) cats[m.category].push(m);
    });
    return cats;
  }, [todayMeals]);

  const handleQuickAdd = (item: typeof QUICK_ADDS[0]) => {
    const id = Date.now().toString() + Math.random().toString(36).substr(2, 9);
    addMeal({
      id,
      date: new Date().toISOString().split('T')[0],
      category: 'snack',
      name: item.name,
      calories: item.cal,
      protein: item.p,
      carbs: item.c,
      fat: item.f,
    });
    if (Platform.OS !== 'web') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };

  const categoryLabels: Record<string, string> = { breakfast: 'Breakfast', lunch: 'Lunch', dinner: 'Dinner', snack: 'Snacks' };
  const categoryIcons: Record<string, keyof typeof Ionicons.glyphMap> = {
    breakfast: 'sunny-outline', lunch: 'restaurant-outline', dinner: 'moon-outline', snack: 'leaf-outline'
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <HeaderBar
        title="Nutrition"
        rightIcon="camera-outline"
        rightLabel="Scan"
        onLeftPress={() => setShowProfile(true)}
      />
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scroll}
        contentInsetAdjustmentBehavior="automatic"
      >
        <SectionCard title="Daily Summary">
          <View style={styles.calorieRow}>
            <View style={[styles.calCircle, { borderColor: theme.tint }]}>
              <Text style={[styles.calValue, { color: theme.text }]}>{totals.calories}</Text>
              <Text style={[styles.calUnit, { color: theme.textSecondary }]}>kcal</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.calRemaining, { color: theme.textSecondary }]}>
                {Math.max(DAILY_TARGETS.calories - totals.calories, 0)} remaining
              </Text>
              <Text style={[styles.calTarget, { color: theme.textTertiary }]}>
                of {DAILY_TARGETS.calories} kcal target
              </Text>
            </View>
          </View>
          <View style={styles.macroGrid}>
            <ProgressBar label="Protein" current={totals.protein} target={DAILY_TARGETS.protein} unit="g" color={theme.accent} />
            <ProgressBar label="Carbs" current={totals.carbs} target={DAILY_TARGETS.carbs} unit="g" color={theme.tint} />
            <ProgressBar label="Fat" current={totals.fat} target={DAILY_TARGETS.fat} unit="g" color={theme.warning} />
          </View>
        </SectionCard>

        {Object.entries(mealsByCategory).map(([cat, meals]) => (
          <SectionCard key={cat} title={categoryLabels[cat]}>
            {meals.length === 0 ? (
              <View style={styles.emptyMeal}>
                <Ionicons name={categoryIcons[cat]} size={20} color={theme.textTertiary} />
                <Text style={[styles.emptyText, { color: theme.textTertiary }]}>No {cat} logged</Text>
              </View>
            ) : (
              meals.map((meal, i) => (
                <View key={meal.id} style={[styles.mealRow, i < meals.length - 1 && { borderBottomWidth: 0.5, borderBottomColor: theme.borderLight }]}>
                  <View style={[styles.mealIcon, { backgroundColor: theme.surfaceHighlight }]}>
                    <Ionicons name={categoryIcons[cat]} size={16} color={theme.tint} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.mealName, { color: theme.text }]}>{meal.name}</Text>
                    <Text style={[styles.mealMacros, { color: theme.textSecondary }]}>
                      P:{meal.protein}g · C:{meal.carbs}g · F:{meal.fat}g
                    </Text>
                  </View>
                  <Text style={[styles.mealCal, { color: theme.text }]}>{meal.calories}</Text>
                  <Text style={[styles.mealCalUnit, { color: theme.textTertiary }]}>kcal</Text>
                </View>
              ))
            )}
          </SectionCard>
        ))}

        <SectionCard title="Quick Add">
          <View style={styles.quickGrid}>
            {QUICK_ADDS.map((item, i) => (
              <Pressable
                key={i}
                style={({ pressed }) => [styles.quickItem, { backgroundColor: theme.surfaceHighlight }, pressed && { opacity: 0.7 }]}
                onPress={() => handleQuickAdd(item)}
              >
                <Ionicons name={item.icon} size={20} color={theme.tint} />
                <Text style={[styles.quickLabel, { color: theme.text }]} numberOfLines={1}>{item.name}</Text>
                {item.cal > 0 && (
                  <Text style={[styles.quickCal, { color: theme.textSecondary }]}>{item.cal} kcal</Text>
                )}
              </Pressable>
            ))}
          </View>
        </SectionCard>

        <SectionCard title="Impact">
          <View style={styles.impactRow}>
            <Ionicons name="trending-up" size={20} color={theme.warning} />
            <Text style={[styles.impactText, { color: theme.text }]}>
              If you eat like this today, target ETA shifts by +2 days
            </Text>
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
  calorieRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    marginBottom: 16,
  },
  calCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    borderWidth: 3,
    alignItems: 'center',
    justifyContent: 'center',
  },
  calValue: {
    fontSize: 22,
    fontFamily: 'Outfit_700Bold',
  },
  calUnit: {
    fontSize: 10,
    fontFamily: 'Outfit_400Regular',
  },
  calRemaining: {
    fontSize: 15,
    fontFamily: 'Outfit_600SemiBold',
  },
  calTarget: {
    fontSize: 12,
    fontFamily: 'Outfit_400Regular',
    marginTop: 2,
  },
  macroGrid: {
    gap: 12,
  },
  emptyMeal: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    gap: 8,
  },
  emptyText: {
    fontSize: 13,
    fontFamily: 'Outfit_400Regular',
  },
  mealRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    gap: 10,
  },
  mealIcon: {
    width: 34,
    height: 34,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  mealName: {
    fontSize: 14,
    fontFamily: 'Outfit_600SemiBold',
  },
  mealMacros: {
    fontSize: 11,
    fontFamily: 'Outfit_400Regular',
    marginTop: 1,
  },
  mealCal: {
    fontSize: 15,
    fontFamily: 'Outfit_700Bold',
  },
  mealCalUnit: {
    fontSize: 11,
    fontFamily: 'Outfit_400Regular',
  },
  quickGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  quickItem: {
    width: '48%',
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderRadius: 12,
    alignItems: 'center',
    gap: 4,
  },
  quickLabel: {
    fontSize: 12,
    fontFamily: 'Outfit_500Medium',
    textAlign: 'center',
  },
  quickCal: {
    fontSize: 10,
    fontFamily: 'Outfit_400Regular',
  },
  impactRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  impactText: {
    fontSize: 13,
    fontFamily: 'Outfit_500Medium',
    flex: 1,
  },
});
