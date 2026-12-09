import { useState } from 'react';
import { Alert, Platform, Pressable, TextInput, View } from 'react-native';
import * as Clipboard from 'expo-clipboard';
import { Copy, Eye, EyeOff, Lock, Trash2 } from 'lucide-react-native';

import { Button } from '@/components/ui/Button';
import { OrbitEmptyState } from '@/components/ui/OrbitEmptyState';
import { ThemedText } from '@/components/ui/ThemedText';
import { useVault } from '@/context/VaultContext';
import { useTheme } from '@/design/ThemeProvider';
import { useI18n } from '@/i18n';
import type { VaultCategory } from '@/types/vault';

const CATEGORIES: VaultCategory[] = ['wifi', 'address', 'account', 'other'];

export function VaultNotesSection() {
  const { theme } = useTheme();
  const { t } = useI18n();
  const { notes, addNote, removeNote, ready } = useVault();
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [category, setCategory] = useState<VaultCategory>('wifi');
  const [revealed, setRevealed] = useState<Record<string, boolean>>({});
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const submit = () => {
    addNote({ title, body, category });
    setTitle('');
    setBody('');
  };

  const copy = async (id: string, text: string) => {
    await Clipboard.setStringAsync(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId((cur) => (cur === id ? null : cur)), 1600);
  };

  return (
    <View style={{ gap: 12 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <Lock size={16} color={theme.colors.inkSecondary} strokeWidth={1.8} />
        <ThemedText typo="title" style={{ fontSize: 18 }}>
          {t('vault.title')}
        </ThemedText>
      </View>
      <ThemedText typo="caption" color="secondary">
        {t('vault.subtitle')}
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
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {CATEGORIES.map((c) => {
            const on = category === c;
            return (
              <Pressable
                key={c}
                onPress={() => setCategory(c)}
                style={{
                  paddingHorizontal: 12,
                  paddingVertical: 7,
                  borderRadius: 999,
                  backgroundColor: on ? theme.colors.primarySoft : theme.colors.surfaceMuted,
                  borderWidth: 1,
                  borderColor: on ? theme.colors.primaryDeep : theme.colors.border,
                }}
              >
                <ThemedText typo="caption" color={on ? 'ink' : 'secondary'}>
                  {t(`vault.category.${c}`)}
                </ThemedText>
              </Pressable>
            );
          })}
        </View>
        <TextInput
          value={title}
          onChangeText={setTitle}
          placeholder={t('vault.titlePlaceholder')}
          placeholderTextColor={theme.colors.inkTertiary}
          style={{
            borderWidth: 1,
            borderColor: theme.colors.border,
            borderRadius: 14,
            paddingHorizontal: 12,
            paddingVertical: 10,
            color: theme.colors.ink,
            fontFamily: theme.fonts.regular,
          }}
        />
        <TextInput
          value={body}
          onChangeText={setBody}
          placeholder={t('vault.bodyPlaceholder')}
          placeholderTextColor={theme.colors.inkTertiary}
          secureTextEntry
          style={{
            borderWidth: 1,
            borderColor: theme.colors.border,
            borderRadius: 14,
            paddingHorizontal: 12,
            paddingVertical: 10,
            color: theme.colors.ink,
            fontFamily: theme.fonts.regular,
          }}
        />
        <Button label={t('vault.add')} onPress={submit} disabled={!title.trim() || !body.trim()} />
      </View>

      {!ready ? (
        <ThemedText typo="caption" color="tertiary">
          …
        </ThemedText>
      ) : notes.length === 0 ? (
        <OrbitEmptyState title={t('vault.emptyTitle')} body={t('vault.empty')} />
      ) : (
        notes.map((note) => {
          const open = !!revealed[note.id];
          return (
            <View
              key={note.id}
              style={{
                backgroundColor: theme.colors.surface,
                borderRadius: 20,
                padding: 14,
                gap: 8,
                ...theme.shadow.soft,
              }}
            >
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 8 }}>
                <View style={{ flex: 1, gap: 2 }}>
                  <ThemedText typo="label">{note.title}</ThemedText>
                  <ThemedText typo="caption" color="tertiary">
                    {t(`vault.category.${note.category}`)}
                  </ThemedText>
                </View>
                <Pressable
                  onPress={() => {
                    if (Platform.OS === 'web') {
                      if (typeof window !== 'undefined' && window.confirm(t('vault.deleteBody'))) {
                        removeNote(note.id);
                      }
                      return;
                    }
                    Alert.alert(t('vault.deleteTitle'), t('vault.deleteBody'), [
                      { text: t('common.cancel'), style: 'cancel' },
                      {
                        text: t('common.delete'),
                        style: 'destructive',
                        onPress: () => removeNote(note.id),
                      },
                    ]);
                  }}
                  hitSlop={8}
                  accessibilityLabel={t('common.delete')}
                >
                  <Trash2 size={16} color={theme.colors.inkTertiary} strokeWidth={1.8} />
                </Pressable>
              </View>
              <ThemedText typo="body" style={{ fontSize: 14 }}>
                {open ? note.body : '••••••••••••'}
              </ThemedText>
              <View style={{ flexDirection: 'row', gap: 10 }}>
                <Pressable
                  onPress={() => setRevealed((s) => ({ ...s, [note.id]: !open }))}
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    gap: 6,
                    paddingVertical: 8,
                    paddingHorizontal: 12,
                    borderRadius: 999,
                    backgroundColor: theme.colors.surfaceMuted,
                  }}
                >
                  {open ? (
                    <EyeOff size={14} color={theme.colors.ink} strokeWidth={1.8} />
                  ) : (
                    <Eye size={14} color={theme.colors.ink} strokeWidth={1.8} />
                  )}
                  <ThemedText typo="caption">{open ? t('vault.hide') : t('vault.reveal')}</ThemedText>
                </Pressable>
                <Pressable
                  onPress={() => void copy(note.id, note.body)}
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    gap: 6,
                    paddingVertical: 8,
                    paddingHorizontal: 12,
                    borderRadius: 999,
                    backgroundColor: theme.colors.primarySoft,
                  }}
                >
                  <Copy size={14} color={theme.colors.primaryDeep} strokeWidth={1.8} />
                  <ThemedText typo="caption">
                    {copiedId === note.id ? t('vault.copied') : t('vault.copy')}
                  </ThemedText>
                </Pressable>
              </View>
            </View>
          );
        })
      )}
    </View>
  );
}
