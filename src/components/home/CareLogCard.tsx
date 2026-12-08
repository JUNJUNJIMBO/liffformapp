import { View } from 'react-native';
import { Droplets, Utensils } from 'lucide-react-native';

import { ProgressBar } from '@/components/ui/ProgressBar';
import { ThemedText } from '@/components/ui/ThemedText';
import { useCareLog } from '@/context/CareLogContext';
import { useTheme } from '@/design/ThemeProvider';
import { useI18n } from '@/i18n';

export function CareLogCard() {
  const { theme } = useTheme();
  const { t } = useI18n();
  const { ready, meals, water, mealGoal, waterGoal } = useCareLog();

  if (!ready) return null;

  return (
    <View
      style={{
        backgroundColor: theme.colors.surface,
        borderRadius: 22,
        padding: 16,
        gap: 14,
        borderWidth: 1,
        borderColor: theme.colors.border,
        ...theme.shadow.card,
      }}
    >
      <ThemedText typo="label">{t('care.title')}</ThemedText>
      <ThemedText typo="caption" color="secondary">
        {t('care.subtitle')}
      </ThemedText>

      <View style={{ gap: 10 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <Utensils size={15} color={theme.colors.primaryDeep} strokeWidth={1.8} />
          <ThemedText typo="body" style={{ flex: 1, fontSize: 14 }}>
            {t('care.meals', { current: meals, goal: mealGoal })}
          </ThemedText>
        </View>
        <ProgressBar value={meals} max={mealGoal} height={8} />
      </View>

      <View style={{ gap: 10 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <Droplets size={15} color={theme.colors.primaryDeep} strokeWidth={1.8} />
          <ThemedText typo="body" style={{ flex: 1, fontSize: 14 }}>
            {t('care.water', { current: water, goal: waterGoal })}
          </ThemedText>
        </View>
        <ProgressBar value={water} max={waterGoal} accent height={8} />
      </View>
    </View>
  );
}
