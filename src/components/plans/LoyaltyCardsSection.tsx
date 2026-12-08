import { useState } from 'react';
import { Modal, Pressable, TextInput, View } from 'react-native';
import { Ticket, Trash2, X } from 'lucide-react-native';

import { SimpleBarcode } from '@/components/plans/SimpleBarcode';
import { Button } from '@/components/ui/Button';
import { OrbitEmptyState } from '@/components/ui/OrbitEmptyState';
import { ThemedText } from '@/components/ui/ThemedText';
import { useLoyalty } from '@/context/LoyaltyContext';
import { useTheme } from '@/design/ThemeProvider';
import { useI18n } from '@/i18n';
import type { LoyaltyCard } from '@/types/loyalty';

export function LoyaltyCardsSection() {
  const { theme } = useTheme();
  const { t } = useI18n();
  const { cards, addCard, removeCard, ready } = useLoyalty();
  const [storeName, setStoreName] = useState('');
  const [code, setCode] = useState('');
  const [note, setNote] = useState('');
  const [active, setActive] = useState<LoyaltyCard | null>(null);

  const submit = () => {
    addCard({ storeName, code, note });
    setStoreName('');
    setCode('');
    setNote('');
  };

  return (
    <View style={{ gap: 12 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <Ticket size={16} color={theme.colors.inkSecondary} strokeWidth={1.8} />
        <ThemedText typo="title" style={{ fontSize: 18 }}>
          {t('loyalty.title')}
        </ThemedText>
      </View>
      <ThemedText typo="caption" color="secondary">
        {t('loyalty.subtitle')}
      </ThemedText>

      <View
        style={{
          backgroundColor: theme.colors.surface,
          borderRadius: 22,
          padding: 14,
          gap: 10,
          ...theme.shadow.card,
        }}
      >
        <TextInput
          value={storeName}
          onChangeText={setStoreName}
          placeholder={t('loyalty.storePlaceholder')}
          placeholderTextColor={theme.colors.inkTertiary}
          style={field(theme)}
        />
        <TextInput
          value={code}
          onChangeText={setCode}
          placeholder={t('loyalty.codePlaceholder')}
          placeholderTextColor={theme.colors.inkTertiary}
          autoCapitalize="characters"
          style={field(theme)}
        />
        <TextInput
          value={note}
          onChangeText={setNote}
          placeholder={t('loyalty.notePlaceholder')}
          placeholderTextColor={theme.colors.inkTertiary}
          style={field(theme)}
        />
        <Button
          label={t('loyalty.add')}
          onPress={submit}
          disabled={!storeName.trim() || !code.trim()}
        />
      </View>

      {!ready ? null : cards.length === 0 ? (
        <OrbitEmptyState title={t('loyalty.emptyTitle')} body={t('loyalty.empty')} />
      ) : (
        cards.map((card) => (
          <Pressable
            key={card.id}
            onPress={() => setActive(card)}
            style={{
              backgroundColor: theme.colors.surface,
              borderRadius: 20,
              padding: 14,
              gap: 6,
              ...theme.shadow.soft,
            }}
          >
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 8 }}>
              <View style={{ flex: 1, gap: 2 }}>
                <ThemedText typo="label">{card.storeName}</ThemedText>
                <ThemedText typo="caption" color="tertiary" numberOfLines={1}>
                  {card.code}
                </ThemedText>
                {card.note ? (
                  <ThemedText typo="caption" color="secondary">
                    {card.note}
                  </ThemedText>
                ) : null}
              </View>
              <Pressable
                onPress={() => removeCard(card.id)}
                hitSlop={8}
                accessibilityLabel={t('common.delete')}
              >
                <Trash2 size={16} color={theme.colors.inkTertiary} strokeWidth={1.8} />
              </Pressable>
            </View>
            <ThemedText typo="caption" color="link">
              {t('loyalty.showLarge')}
            </ThemedText>
          </Pressable>
        ))
      )}

      <Modal visible={!!active} animationType="slide" presentationStyle="pageSheet" onRequestClose={() => setActive(null)}>
        <View
          style={{
            flex: 1,
            backgroundColor: theme.colors.bg,
            padding: 24,
            paddingTop: 48,
            gap: 16,
          }}
        >
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <ThemedText typo="title">{active?.storeName}</ThemedText>
            <Pressable onPress={() => setActive(null)} hitSlop={10} accessibilityLabel={t('loyalty.close')}>
              <X size={22} color={theme.colors.ink} strokeWidth={1.8} />
            </Pressable>
          </View>
          <ThemedText typo="caption" color="secondary">
            {t('loyalty.scanHint')}
          </ThemedText>
          {active ? <SimpleBarcode value={active.code} height={120} /> : null}
          <Button label={t('loyalty.close')} variant="secondary" onPress={() => setActive(null)} />
        </View>
      </Modal>
    </View>
  );
}

function field(theme: ReturnType<typeof useTheme>['theme']) {
  return {
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 10,
    color: theme.colors.ink,
    fontFamily: theme.fonts.regular,
  } as const;
}
